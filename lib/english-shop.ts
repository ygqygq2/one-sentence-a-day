/** 积分兑换商店：商品定义与购买/消耗逻辑 */
import { LEVELS, ensureShop, type GameStats, type LevelStore } from "./english-levels";

export type ShopItemId = "hint" | "skip" | "double" | "king";
export type ShopItem = {
  id: ShopItemId;
  name: string;
  icon: string;
  desc: string;
  price: number;
  kind: "item" | "title";
  title?: string;
};

export const SHOP_ITEMS: ShopItem[] = [
  { id: "hint", name: "提示卡", icon: "💡", desc: "拼写关/句型关卡住时，点一下显示答案首字母", price: 10, kind: "item" },
  { id: "skip", name: "免答卡", icon: "🎫", desc: "闯关中跳过当前题，按答对计入过关但不加分", price: 25, kind: "item" },
  { id: "double", name: "双倍积分卡", icon: "⚡", desc: "使用后下一关或下一局小游戏得分翻倍", price: 40, kind: "item" },
  { id: "king", name: "称号 · 单词王者", icon: "👑", desc: "永久称号，佩戴后显示在积分徽章旁", price: 100, kind: "title", title: "单词王者" },
];

/** 成就称号：只能通过完成对应任务自动解锁，不支持积分兑换 */
/** 每解锁一个成就称号奖励的积分 */
export const ACHIEVEMENT_REWARD_POINTS = 50;
type AchieveMetrics = { stars: number; streak: number; listen3: boolean; fullUnits: number };
export type AchievementTitle = {
  name: string;
  icon: string;
  desc: string;
  condition: string;
  check: (m: AchieveMetrics) => boolean;
};

export const ACHIEVEMENT_TITLES: AchievementTitle[] = [
  { name: "初出茅庐", icon: "🌱", desc: "刚踏上单词闯关之路的新手称号", condition: "累计获得 1 颗星", check: (m) => m.stars >= 1 },
  { name: "闯关达人", icon: "🗡️", desc: "熟练穿梭于认词、听音、拼写关卡", condition: "累计获得 10 颗星", check: (m) => m.stars >= 10 },
  { name: "词汇高手", icon: "📚", desc: "词汇量已经远超同级小伙伴", condition: "累计获得 30 颗星", check: (m) => m.stars >= 30 },
  { name: "七日坚持", icon: "🗓️", desc: "连续七天打卡，习惯正在养成", condition: "连续打卡 7 天", check: (m) => m.streak >= 7 },
  { name: "听音小能手", icon: "🎧", desc: "闭着眼睛也能听音选词", condition: "听音关拿到 3 星", check: (m) => m.listen3 },
  { name: "满星战神", icon: "🏆", desc: "词表四关全满星的高手荣誉", condition: "任意 6 个单元四关全 3 星", check: (m) => m.fullUnits >= 6 },
];

function metricsOf(stats: GameStats, levels: LevelStore): AchieveMetrics {
  let stars = 0;
  let listen3 = false;
  let fullUnits = 0;
  Object.values(levels).forEach((mat) => {
    Object.values(mat).forEach((box) => {
      const recs = LEVELS.map((lv) => box[String(lv.id)]?.stars || 0);
      stars += recs.reduce((a, b) => a + b, 0);
      if ((box["1"]?.stars || 0) >= 3) listen3 = true;
      if (recs.length === LEVELS.length && recs.every((s) => s === 3)) fullUnits++;
    });
  });
  return { stars, streak: stats.bestStreak || 0, listen3, fullUnits };
}

/** 检查并解锁成就称号，返回新存档与本次新解锁的称号 */
export function syncAchievements(stats: GameStats, levels: LevelStore) {
  const m = metricsOf(stats, levels);
  const shop = ensureShop(stats);
  const unlocked: AchievementTitle[] = [];
  ACHIEVEMENT_TITLES.forEach((t) => {
    if (t.check(m) && !shop.titles.includes(t.name)) {
      shop.titles.push(t.name);
      unlocked.push(t);
    }
  });
  return {
    stats: unlocked.length
      ? { ...stats, shop, points: stats.points + unlocked.length * ACHIEVEMENT_REWARD_POINTS }
      : stats,
    unlocked,
  };
}

export function buyItem(stats: GameStats, id: ShopItemId) {
  const item = SHOP_ITEMS.find((x) => x.id === id);
  if (!item || stats.points < item.price) {
    return { stats, ok: false, msg: "积分不足，再去闯几关吧" };
  }
  const shop = ensureShop(stats);
  if (item.kind === "title") {
    if (!shop.titles.includes(item.title || item.name)) shop.titles.push(item.title || item.name);
    shop.activeTitle = item.title || item.name;
  } else {
    shop.items[id] = (shop.items[id] || 0) + 1;
  }
  return { stats: { ...stats, points: stats.points - item.price, shop }, ok: true, msg: "兑换成功" };
}

export function consumeItem(stats: GameStats, id: ShopItemId, n = 1): GameStats {
  const shop = ensureShop(stats);
  if ((shop.items[id] || 0) < n) return stats;
  shop.items[id] -= n;
  return { ...stats, shop };
}

/** 称号对应的图标：商店称号 → 成就称号 → 默认皇冠 */
export function titleIcon(title: string): string {
  if (!title) return "👑";
  const item = SHOP_ITEMS.find((x) => x.kind === "title" && (x.title || x.name) === title);
  if (item) return item.icon;
  const ach = ACHIEVEMENT_TITLES.find((t) => t.name === title);
  return ach?.icon || "👑";
}

export function equipTitle(stats: GameStats, title: string): GameStats {
  const shop = ensureShop(stats);
  if (!shop.titles.includes(title)) return stats;
  shop.activeTitle = title;
  return { ...stats, shop };
}
