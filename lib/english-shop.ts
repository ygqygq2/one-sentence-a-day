/** 积分兑换商店：商品定义与购买/消耗逻辑 */
import { ensureShop, type GameStats } from "./english-levels";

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

export function equipTitle(stats: GameStats, title: string): GameStats {
  const shop = ensureShop(stats);
  if (!shop.titles.includes(title)) return stats;
  shop.activeTitle = title;
  return { ...stats, shop };
}
