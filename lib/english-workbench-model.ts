/* 英语复习工作台：类型、常量与纯函数（从巨型页面抽离，便于复用与测试） */
import { MATERIALS, type Material, type Unit } from "@/lib/english-materials";
import type { GameKind } from "@/components/WordGames";
import type { StoreMap, WrongInfo, WrongMap } from "@/lib/study-sync";

/* ==================== 类型 ==================== */
export type TestMode = "write" | "choice" | "dictate" | "pwrite" | "pchoice" | "fill";
export type View =
  | { kind: "material"; matId: string }
  | { kind: "unit"; matId: string; uid: string }
  | { kind: "coach"; matId: string; uid: string }
  | { kind: "levels"; matId: string; uid: string }
  | { kind: "levelPlay"; matId: string; uid: string; level: number }
  | { kind: "games" }
  | { kind: "gamePlay"; matId: string; uid: string; game: GameKind }
  | { kind: "shop" }
  | { kind: "achievements" }
  | { kind: "battle" }
  | { kind: "battleRoom" }
  | { kind: "wrong"; matId: string }
  | { kind: "random" }
  | { kind: "stats" };
/* AI 对战（纯本地）：AI 每题是否答对，正确率随题号由低到高 */
export type AiBattle = { questions: import("@/lib/english-levels").Question[]; aiCorrect: boolean[] };
export type Opt = { txt: string; i: number };
export type Blank = { before: string; after: string; answer: string };
export type QuizQ = { prompt: string; answer: string; type: string };
export type NavGroup = { key: string; label: string; mats: Material[] };

/* =================常量与纯函数================= */
export const STORE_KEY = "engwb_progress_v1";
export const WRONG_KEY = "engwb_wrong_v1";
/* 自动朗读（AI 带练、听写、听音关等）默认重复次数 */
export const AUTO_SPEAK_TIMES = 3;
/* AI 对战结算：胜利加分、失败减分（平局不变） */
export const BATTLE_WIN_POINTS = 100;
export const BATTLE_LOSE_POINTS = 20;

export const TEST_META: Record<TestMode, { title: string; sub: string }> = {
  write: { title: "🔤 单词默写", sub: "看中文，写英文" },
  choice: { title: "📖 单词选择", sub: "看英文，四选一中文" },
  dictate: { title: "🔊 听写模式", sub: "听发音，写英文" },
  pwrite: { title: "🔗 短语默写", sub: "看中文，写英文短语" },
  pchoice: { title: "🔗 短语选择", sub: "看英文短语，四选一中文" },
  fill: { title: "✍️ 句型填空", sub: "看句型，填出空缺词" },
};

/* 学段分组（侧栏顺序即展示顺序） */
export const STAGE_GROUPS: { key: Material["stage"]; label: string }[] = [
  { key: "primary", label: "🏫 小学" },
  { key: "junior", label: "🏫 初中" },
  { key: "senior", label: "🏫 高中" },
  { key: "exam", label: "🎓 大学·考证" },
];
export const STAGE_LABEL: Record<Material["stage"], string> = {
  primary: "小学",
  junior: "初中",
  senior: "高中",
  exam: "大学·考证",
};

/* 侧栏多级导航树：学段 → 年级/类别 → 分册（无年级字段的精讲教材单独成组） */
export const groupLabel = (m: Material) => m.grade || (m.stage === "exam" ? "考证教材" : "精讲专题");
export const NAV_TREE = (() => {
  const acc = {} as Record<Material["stage"], NavGroup[]>;
  STAGE_GROUPS.forEach((g) => {
    const groups: NavGroup[] = [];
    MATERIALS.filter((m) => m.stage === g.key).forEach((m) => {
      const label = groupLabel(m);
      let gr = groups.find((x) => x.label === label);
      if (!gr) {
        gr = { key: `${g.key}:${label}`, label, mats: [] };
        groups.push(gr);
      }
      gr.mats.push(m);
    });
    acc[g.key] = groups;
  });
  return acc;
})();

/* 教材卡片的副标题：词表教材显示「年级 · 册别」 */
export function materialSubtitle(m: Material) {
  return m.grade ? [m.grade, m.volume].filter(Boolean).join(" · ") : STAGE_LABEL[m.stage];
}

export function loadJSON<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function normAns(s: string) {
  return (s || "").trim().toLowerCase().replace(/\s+/g, " ");
}

export function unitItems(u: Unit) {
  return {
    vocab: u.vocab.length,
    phrases: u.phrases.length,
    grammar: u.grammar.length,
    patterns: u.patterns.length,
    total: u.vocab.length + u.phrases.length + u.grammar.length + u.patterns.length,
  };
}

export function unitPassed(store: StoreMap, mid: string, u: Unit) {
  const rec = (store[mid] || {})[u.id] || {};
  let n = 0;
  u.vocab.forEach((_, i) => { if (rec["v" + i]) n++; });
  u.phrases.forEach((_, i) => { if (rec["p" + i]) n++; });
  u.grammar.forEach((_, i) => { if (rec["g" + i]) n++; });
  u.patterns.forEach((_, i) => { if (rec["s" + i]) n++; });
  return n;
}

export function materialStats(store: StoreMap, m: Material) {
  let total = 0, passed = 0;
  m.units.forEach((u) => { total += unitItems(u).total; passed += unitPassed(store, m.id, u); });
  return { total, passed };
}

export function wrongCount(wrong: WrongMap, matId?: string) {
  if (matId) return Object.keys(wrong[matId] || {}).length;
  return Object.values(wrong).reduce((n, box) => n + Object.keys(box).length, 0);
}

export function getWrongItems(wrong: WrongMap, matId: string) {
  return Object.entries(wrong[matId] || {}).map(([key, v]) => ({ key, ...v }));
}

/* Fisher-Yates 洗牌：返回新数组，避免 sort(() => Math.random() - 0.5) 的分布偏差 */
export function shuffle<T>(list: T[]): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/* 单元封面：纯 CSS 渐变 + 装饰图标，按单元 id 稳定取色，无需图片资源 */
const COVERS = [
  { bg: "linear-gradient(135deg,#1e40af 0%,#3b82f6 62%,#93c5fd 100%)", icon: "🌉" },
  { bg: "linear-gradient(135deg,#065f46 0%,#16a34a 62%,#86efac 100%)", icon: "🏯" },
  { bg: "linear-gradient(135deg,#9a3412 0%,#f97316 62%,#fed7aa 100%)", icon: "📅" },
  { bg: "linear-gradient(135deg,#155e75 0%,#0ea5e9 62%,#a5f3fc 100%)", icon: "🔢" },
  { bg: "linear-gradient(135deg,#4c1d95 0%,#8b5cf6 62%,#c4b5fd 100%)", icon: "🚀" },
  { bg: "linear-gradient(135deg,#831843 0%,#ec4899 62%,#fbcfe8 100%)", icon: "🎨" },
  { bg: "linear-gradient(135deg,#92400e 0%,#f59e0b 62%,#fde68a 100%)", icon: "📚" },
  { bg: "linear-gradient(135deg,#134e4a 0%,#14b8a6 62%,#99f6e4 100%)", icon: "🌍" },
] as const;

export function coverOf(seed: string) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return COVERS[h % COVERS.length];
}

/* 单元内测试模式（渲染时打乱顺序） */
export const TEST_MODES: TestMode[] = ["write", "choice", "dictate", "pwrite", "pchoice", "fill"];
export function modeAvailable(mode: TestMode, u: Unit) {
  if (mode === "pwrite" || mode === "pchoice") return u.phrases.length > 0;
  if (mode === "fill") return u.patterns.length > 0;
  return u.vocab.length > 0;
}

/* 单词四选一干扰项：正确释义 + 同单元 3 个干扰词，乱序 */
export function makeOptions(u: Unit, i: number): Opt[] {
  const pool: Opt[] = u.vocab.map((w, j) => ({ txt: w.pos + " " + w.zh, i: j })).filter((o) => o.i !== i);
  const picks = shuffle(pool).slice(0, 3);
  picks.push({ txt: u.vocab[i].pos + " " + u.vocab[i].zh, i });
  return shuffle(picks);
}

/* 短语四选一干扰项 */
export function makePhraseOptions(u: Unit, i: number): Opt[] {
  const pool: Opt[] = u.phrases.map((p, j) => ({ txt: p.zh, i: j })).filter((o) => o.i !== i);
  const picks = shuffle(pool).slice(0, 3);
  picks.push({ txt: u.phrases[i].zh, i });
  return shuffle(picks);
}

/* 生成句型填空：挖掉一个实词，返回 {before, after, answer} */
const STOP_WORDS = new Set(["the","a","an","is","am","are","was","were","do","does","did","what","how","who","where","when","why","to","of","in","on","at","for","with","and","or","but","not","this","that","these","those","i","you","he","she","it","we","they","my","your","his","her","its","our","their","me","him","them","us"]);
export function makeBlank(text: string): Blank {
  const words = text.match(/[A-Za-z][A-Za-z']*/g) || [];
  let pick = words.filter((w) => w.length >= 4 && !STOP_WORDS.has(w.toLowerCase()))
    .sort((a, b) => b.length - a.length)[0];
  if (!pick) pick = words[words.length - 1] || "";
  if (!pick) return { before: text, after: "", answer: "" };
  const re = new RegExp("\\b" + pick.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i");
  const m = re.exec(text);
  if (!m) return { before: text, after: "", answer: pick };
  return { before: text.slice(0, m.index), after: text.slice(m.index + m[0].length), answer: pick };
}

export const pctOf = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);
export type { WrongInfo };
