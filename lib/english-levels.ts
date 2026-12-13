/** 英语闯关：关卡定义、出题、星级/积分与本地存档 */
import type { Unit } from "./english-materials";

export type LevelKind = "choiceZh" | "choiceEn" | "spell" | "pattern" | "rapid";
export type LevelInfo = {
  id: number;
  name: string;
  icon: string;
  desc: string;
  kind: LevelKind;
  seconds: number;
};

export const LEVELS: LevelInfo[] = [
  { id: 0, name: "认词关", icon: "👀", desc: "看英文，选中文", kind: "choiceZh", seconds: 20 },
  { id: 1, name: "听音关", icon: "🎧", desc: "听发音，选英文", kind: "choiceEn", seconds: 20 },
  { id: 2, name: "拼写关", icon: "⌨️", desc: "看中文，拼英文", kind: "spell", seconds: 25 },
  { id: 3, name: "句型关", icon: "✍️", desc: "补全句子关键词", kind: "pattern", seconds: 30 },
];

/** 没有句型词条的单元，第 4 关换成限时听音速答 */
export function levelInfo(u: Unit, id: number): LevelInfo {
  if (id !== 3) return LEVELS[id];
  return u.patterns.length
    ? LEVELS[3]
    : { id: 3, name: "速答关", icon: "⚡", desc: "10 秒听音选词", kind: "rapid", seconds: 10 };
}

export type Question = {
  key: string;
  prompt: string;
  sub?: string;
  answer: string;
  options: string[];
  speak?: string;
  hint?: string;
};

function shuffle<T>(list: T[]): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function sample<T>(list: T[], n: number) {
  return shuffle(list).slice(0, n);
}

function optionsFor(correct: string, pool: string[]): string[] {
  const others = shuffle(pool.filter((x) => x !== correct)).slice(0, 3);
  return shuffle([correct, ...others]);
}

/** 按关卡生成题目：答案 key 对应词表原始下标，便于回填过关记录 */
export function makeQuestions(u: Unit, id: number): Question[] {
  const lv = levelInfo(u, id);
  if (lv.kind === "pattern") {
    return sample(u.patterns, 6).map((s, n) => {
      const words = s.p.match(/[A-Za-z][A-Za-z'-]{3,}/g) || [];
      const answer = words.sort((a, b) => b.length - a.length)[0] || "";
      return {
        key: `s${u.patterns.indexOf(s)}`,
        prompt: answer ? s.p.replace(answer, "______") : s.p,
        sub: s.cn,
        answer,
        options: [],
        hint: `${answer.charAt(0)} · ${answer.length} 个字母`,
      };
    }).filter((q) => q.answer);
  }
  if (lv.kind === "spell") {
    return sample(u.vocab, 8).map((w) => ({
      key: `v${u.vocab.indexOf(w)}`,
      prompt: `${w.pos} ${w.zh}`,
      sub: "看中文，写出英文单词",
      answer: w.en,
      options: [],
      hint: `${w.en.charAt(0)} · ${w.en.length} 个字母`,
    }));
  }
  if (lv.kind === "rapid") {
    return sample(u.vocab, 8).map((w) => ({
      key: `v${u.vocab.indexOf(w)}`,
      prompt: "⚡ 听发音，快速选出单词",
      sub: "每题 10 秒",
      answer: w.en,
      options: optionsFor(w.en, u.vocab.map((x) => x.en)),
      speak: w.en,
    }));
  }
  const zhPool = u.vocab.map((w) => `${w.pos} ${w.zh}`);
  return sample(u.vocab, 8).map((w) => {
    const zh = `${w.pos} ${w.zh}`;
    const listening = lv.kind === "choiceEn";
    return {
      key: `v${u.vocab.indexOf(w)}`,
      prompt: listening ? "🎧 听发音，选出对应单词" : w.en,
      sub: listening ? "点下方「🔊 再听一遍」可重听" : w.ipa,
      answer: listening ? w.en : zh,
      options: listening
        ? optionsFor(w.en, u.vocab.map((x) => x.en))
        : optionsFor(zh, zhPool),
      speak: listening ? w.en : undefined,
    };
  });
}

export function starsOf(correct: number, total: number) {
  const r = total ? correct / total : 0;
  return r >= 0.9 ? 3 : r >= 0.7 ? 2 : r >= 0.4 ? 1 : 0;
}

export function pointsOf(correct: number, stars: number) {
  return stars * 10 + correct * 2;
}

/* ---------------- 本地存档 ---------------- */
export type LevelRec = { stars: number; best: number; last: string };
export type LevelStore = Record<string, Record<string, Record<string, LevelRec>>>;
export type ShopState = { items: Record<string, number>; titles: string[]; activeTitle: string };
export type GameStats = { points: number; days: string[]; bestStreak: number; last: string; shop?: ShopState };
export const EMPTY_SHOP: ShopState = { items: {}, titles: [], activeTitle: "" };
export const EMPTY_STATS: GameStats = { points: 0, days: [], bestStreak: 0, last: "", shop: EMPTY_SHOP };
/** 兼容旧存档：没有 shop 字段时补默认值 */
export const ensureShop = (stats: GameStats): ShopState => ({
  items: { ...(stats.shop?.items || {}) },
  titles: [...(stats.shop?.titles || [])],
  activeTitle: stats.shop?.activeTitle || "",
});

const LEVEL_KEY = "engwb_levels_v1";
const STATS_KEY = "engwb_stats_v1";

function load<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const loadLevels = () => load<LevelStore>(LEVEL_KEY, {});
export const loadStats = (): GameStats => {
  const s = load<GameStats>(STATS_KEY, EMPTY_STATS);
  return { ...s, shop: ensureShop(s) };
};
export const saveLevels = (v: LevelStore) => localStorage.setItem(LEVEL_KEY, JSON.stringify(v));
export const saveStats = (v: GameStats) => localStorage.setItem(STATS_KEY, JSON.stringify(v));

export function localDay(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function streakOf(days: string[], today: Date) {
  const set = new Set(days);
  const d = new Date(today);
  if (!set.has(localDay(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (set.has(localDay(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

/** 记录一关成绩，返回新的存档和本次获得的积分 */
export function applyLevelResult(
  levels: LevelStore,
  stats: GameStats,
  matId: string,
  uid: string,
  levelId: number,
  correct: number,
  total: number,
  now = new Date(),
) {
  const stars = starsOf(correct, total);
  const earned = pointsOf(correct, stars);
  const day = localDay(now);
  const old = levels[matId]?.[uid]?.[String(levelId)];
  const rec: LevelRec = {
    stars: Math.max(stars, old?.stars || 0),
    best: Math.max(correct, old?.best || 0),
    last: day,
  };
  const nextLevels: LevelStore = {
    ...levels,
    [matId]: {
      ...(levels[matId] || {}),
      [uid]: { ...(levels[matId]?.[uid] || {}), [String(levelId)]: rec },
    },
  };
  const days = stats.days.includes(day) ? stats.days : [...stats.days, day].slice(-365);
  const streak = streakOf(days, now);
  const nextStats: GameStats = {
    points: stats.points + earned,
    days,
    bestStreak: Math.max(stats.bestStreak, streak),
    last: day,
    shop: ensureShop(stats),
  };
  return { levels: nextLevels, stats: nextStats, stars, earned, streak };
}

/** 小游戏得分并入同一份积分/打卡数据 */
export function addGamePoints(stats: GameStats, points: number, now = new Date()): GameStats {
  const day = localDay(now);
  const days = stats.days.includes(day) ? stats.days : [...stats.days, day].slice(-365);
  return {
    points: stats.points + points,
    days,
    bestStreak: Math.max(stats.bestStreak, streakOf(days, now)),
    last: day,
    shop: ensureShop(stats),
  };
}

export function starsInUnit(levels: LevelStore, matId: string, uid: string) {
  const box = levels[matId]?.[uid] || {};
  return LEVELS.reduce((n, lv) => n + (box[String(lv.id)]?.stars || 0), 0);
}

export function clearedInUnit(levels: LevelStore, matId: string, uid: string) {
  const box = levels[matId]?.[uid] || {};
  return LEVELS.filter((lv) => (box[String(lv.id)]?.stars || 0) > 0).length;
}

export function isUnlocked(levels: LevelStore, matId: string, uid: string, id: number) {
  if (id === 0) return true;
  return (levels[matId]?.[uid]?.[String(id - 1)]?.stars || 0) > 0;
}
