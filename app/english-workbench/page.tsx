"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Badge,
  Box,
  Button,
  Checkbox,
  Dialog,
  Flex,
  Heading,
  Input,
  NativeSelect,
  Portal,
  Progress,
  SimpleGrid,
  Text,
  VStack,
} from "@chakra-ui/react";
import EnglishLevels from "@/components/EnglishLevels";
import WordGames, { GAME_INFO, type GameKind } from "@/components/WordGames";
import { MATERIALS, type Material, type Unit } from "@/lib/english-materials";
import { ACHIEVEMENT_REWARD_POINTS, ACHIEVEMENT_TITLES, SHOP_ITEMS, buyItem, consumeItem, equipTitle, syncAchievements, titleIcon, type ShopItemId } from "@/lib/english-shop";
import {
  LEVELS,
  addGamePoints,
  ensureShop,
  applyLevelResult,
  clearedInUnit,
  loadLevels,
  makeQuestions,
  loadStats,
  saveLevels,
  saveStats,
  starsInUnit,
  type GameStats,
  type LevelStore,
  type Question,
} from "@/lib/english-levels";
import {
  STUDY_SYNC_URL,
  getDeviceId,
  mergeStudy,
  pullStudy,
  pushStudy,
  type StoreMap,
  type WrongInfo,
  type WrongMap,
} from "@/lib/study-sync";

/* ==================== 类型 ==================== */
type TestMode = "write" | "choice" | "dictate" | "pwrite" | "pchoice" | "fill";
type View =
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
type AiBattle = { questions: Question[]; aiCorrect: boolean[] };
type Opt = { txt: string; i: number };
type Blank = { before: string; after: string; answer: string };
type QuizQ = { prompt: string; answer: string; type: string };

/* =================常量与纯函数================= */
const STORE_KEY = "engwb_progress_v1";
const WRONG_KEY = "engwb_wrong_v1";
/* 自动朗读（AI 带练、听写、听音关等）默认重复次数 */
const AUTO_SPEAK_TIMES = 3;
/* AI 对战结算：胜利加分、失败减分（平局不变） */
const BATTLE_WIN_POINTS = 100;
const BATTLE_LOSE_POINTS = 20;

const TEST_META: Record<TestMode, { title: string; sub: string }> = {
  write: { title: "🔤 单词默写", sub: "看中文，写英文" },
  choice: { title: "📖 单词选择", sub: "看英文，四选一中文" },
  dictate: { title: "🔊 听写模式", sub: "听发音，写英文" },
  pwrite: { title: "🔗 短语默写", sub: "看中文，写英文短语" },
  pchoice: { title: "🔗 短语选择", sub: "看英文短语，四选一中文" },
  fill: { title: "✍️ 句型填空", sub: "看句型，填出空缺词" },
};

/* 学段分组（侧栏顺序即展示顺序） */
const STAGE_GROUPS: { key: Material["stage"]; label: string }[] = [
  { key: "primary", label: "🏫 小学" },
  { key: "junior", label: "🏫 初中" },
  { key: "senior", label: "🏫 高中" },
  { key: "exam", label: "🎓 大学·考证" },
];
const STAGE_LABEL: Record<Material["stage"], string> = {
  primary: "小学",
  junior: "初中",
  senior: "高中",
  exam: "大学·考证",
};

/* 侧栏多级导航树：学段 → 年级/类别 → 分册（无年级字段的精讲教材单独成组） */
type NavGroup = { key: string; label: string; mats: Material[] };
const groupLabel = (m: Material) => m.grade || (m.stage === "exam" ? "考证教材" : "精讲专题");
const NAV_TREE = STAGE_GROUPS.reduce((acc, g) => {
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
  return acc;
}, {} as Record<Material["stage"], NavGroup[]>);

/* 教材卡片的副标题：词表教材显示「年级 · 册别」 */
function materialSubtitle(m: Material) {
  return m.grade ? [m.grade, m.volume].filter(Boolean).join(" · ") : STAGE_LABEL[m.stage];
}

function loadJSON<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function normAns(s: string) {
  return (s || "").trim().toLowerCase().replace(/\s+/g, " ");
}

function unitItems(u: Unit) {
  return {
    vocab: u.vocab.length,
    phrases: u.phrases.length,
    grammar: u.grammar.length,
    patterns: u.patterns.length,
    total: u.vocab.length + u.phrases.length + u.grammar.length + u.patterns.length,
  };
}

function unitPassed(store: StoreMap, mid: string, u: Unit) {
  const rec = (store[mid] || {})[u.id] || {};
  let n = 0;
  u.vocab.forEach((_, i) => { if (rec["v" + i]) n++; });
  u.phrases.forEach((_, i) => { if (rec["p" + i]) n++; });
  u.grammar.forEach((_, i) => { if (rec["g" + i]) n++; });
  u.patterns.forEach((_, i) => { if (rec["s" + i]) n++; });
  return n;
}

function materialStats(store: StoreMap, m: Material) {
  let total = 0, passed = 0;
  m.units.forEach((u) => { total += unitItems(u).total; passed += unitPassed(store, m.id, u); });
  return { total, passed };
}

function wrongCount(wrong: WrongMap, matId?: string) {
  if (matId) return Object.keys(wrong[matId] || {}).length;
  return Object.values(wrong).reduce((n, box) => n + Object.keys(box).length, 0);
}

function getWrongItems(wrong: WrongMap, matId: string) {
  return Object.entries(wrong[matId] || {}).map(([key, v]) => ({ key, ...v }));
}

/* Fisher-Yates 洗牌：返回新数组，避免 sort(() => Math.random() - 0.5) 的分布偏差 */
function shuffle<T>(list: T[]): T[] {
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

function coverOf(seed: string) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return COVERS[h % COVERS.length];
}

/* 单元内测试模式（渲染时打乱顺序） */
const TEST_MODES: TestMode[] = ["write", "choice", "dictate", "pwrite", "pchoice", "fill"];
function modeAvailable(mode: TestMode, u: Unit) {
  if (mode === "pwrite" || mode === "pchoice") return u.phrases.length > 0;
  if (mode === "fill") return u.patterns.length > 0;
  return u.vocab.length > 0;
}

/* 单词四选一干扰项：正确释义 + 同单元 3 个干扰词，乱序 */
function makeOptions(u: Unit, i: number): Opt[] {
  const pool: Opt[] = u.vocab.map((w, j) => ({ txt: w.pos + " " + w.zh, i: j })).filter((o) => o.i !== i);
  const picks = shuffle(pool).slice(0, 3);
  picks.push({ txt: u.vocab[i].pos + " " + u.vocab[i].zh, i });
  return shuffle(picks);
}

/* 短语四选一干扰项 */
function makePhraseOptions(u: Unit, i: number): Opt[] {
  const pool: Opt[] = u.phrases.map((p, j) => ({ txt: p.zh, i: j })).filter((o) => o.i !== i);
  const picks = shuffle(pool).slice(0, 3);
  picks.push({ txt: u.phrases[i].zh, i });
  return shuffle(picks);
}

/* 生成句型填空：挖掉一个实词，返回 {before, after, answer} */
const STOP_WORDS = new Set(["the","a","an","is","am","are","was","were","do","does","did","what","how","who","where","when","why","to","of","in","on","at","for","with","and","or","but","not","this","that","these","those","i","you","he","she","it","we","they","my","your","his","her","its","our","their","me","him","them","us"]);
function makeBlank(text: string): Blank {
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

const pctOf = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);

/* ==================== 页面 ==================== */
export default function EnglishWorkbenchPage() {
  /* 进度与错题（localStorage 持久化，与旧静态页 key 兼容） */
  const [store, setStore] = useState<StoreMap>({});
  const [wrong, setWrong] = useState<WrongMap>({});
  const [ready, setReady] = useState(false);
  const [view, setView] = useState<View>({ kind: "material", matId: MATERIALS[0].id });
  /* 英语闯关：关卡星级、积分与连续打卡（本地持久化） */
  const [levels, setLevels] = useState<LevelStore>({});
  const [game, setGame] = useState<GameStats>({ points: 0, days: [], bestStreak: 0, last: "" });
  const [gameCfg, setGameCfg] = useState({ matId: MATERIALS[0].id, uid: "all" });
  const [doubleActive, setDoubleActive] = useState(false);
  const [shopMsg, setShopMsg] = useState("");
  /* AI 对战（纯本地） */
  const [battleCfg, setBattleCfg] = useState({ matId: MATERIALS[0].id, uid: "all" });
  const [battle, setBattle] = useState<AiBattle | null>(null);
  const [battleMsg, setBattleMsg] = useState("");
  const [battleAns, setBattleAns] = useState<Record<number, string>>({});
  const [battleFeedback, setBattleFeedback] = useState<Record<number, boolean>>({});
  const [battleRevealed, setBattleRevealed] = useState(0);
  const battleSettledRef = useRef(false);

  /* 侧栏折叠：默认只展开当前教材所在的「学段 → 年级」链路，其余收缩 */
  const [openStage, setOpenStage] = useState<Material["stage"] | null>(MATERIALS[0].stage);
  const [openGroup, setOpenGroup] = useState<string | null>(NAV_TREE[MATERIALS[0].stage][0]?.key ?? null);

  /* 仅当教材切换时自动展开它所在的链路，浏览分组时不被重置 */
  const lastMatIdRef = useRef<string | null>(null);
  useEffect(() => {
    const matId = "matId" in view ? view.matId : null;
    if (!matId || matId === lastMatIdRef.current) return;
    lastMatIdRef.current = matId;
    const m = MATERIALS.find((x) => x.id === matId);
    if (!m) return;
    setOpenStage(m.stage);
    setOpenGroup(NAV_TREE[m.stage].find((gr) => gr.mats.some((y) => y.id === m.id))?.key ?? null);
  }, [view]);

  const toggleStage = (stage: Material["stage"]) => {
    if (openStage === stage) {
      setOpenStage(null);
      setOpenGroup(null);
    } else {
      setOpenStage(stage);
      setOpenGroup(NAV_TREE[stage][0]?.key ?? null);
    }
  };
  const toggleGroup = (key: string) => setOpenGroup((prev) => (prev === key ? null : key));

  /* 复习工具分组折叠：进入某个工具时自动展开它所在的分组 */
  const [openToolGroup, setOpenToolGroup] = useState<string | null>(null);
  const toolGroupOf = (kind: View["kind"]): string | null => {
    if (kind === "wrong" || kind === "random") return "practice";
    if (kind === "games" || kind === "gamePlay" || kind === "battle" || kind === "battleRoom") return "game";
    if (kind === "shop" || kind === "achievements" || kind === "stats") return "growth";
    return null;
  };
  useEffect(() => {
    const g = toolGroupOf(view.kind);
    if (g) setOpenToolGroup(g);
  }, [view.kind]);

  /* 云端同步 */
  const deviceIdRef = useRef("");
  const syncedRef = useRef(false);
  const [syncState, setSyncState] = useState<"off" | "syncing" | "ok" | "error">("off");

  useEffect(() => {
    const store = loadJSON<StoreMap>(STORE_KEY, {});
    const wrong = loadJSON<WrongMap>(WRONG_KEY, {});
    const localLevels = loadLevels();
    const localGame = loadStats();
    setStore(store);
    setWrong(wrong);
    setLevels(localLevels);
    setGame(localGame);
    setReady(true);
    if (STUDY_SYNC_URL) {
      setSyncState("syncing");
      deviceIdRef.current = getDeviceId();
      pullStudy(deviceIdRef.current)
        .then((remote) => {
          const local = { store, wrong, levels: localLevels, game: localGame };
          const merged = remote ? mergeStudy(local, remote) : local;
          setStore(merged.store);
          setWrong(merged.wrong);
          setLevels(merged.levels);
          setGame(merged.game);
          syncedRef.current = true;
          setSyncState("ok");
          // 首次同步：本地已有数据也要推上去，否则要等到下次学习变化才会上传
          pushStudy(deviceIdRef.current, merged).catch(() => setSyncState("error"));
        })
        .catch(() => {
          syncedRef.current = true;
          setSyncState("error");
        });
    } else {
      syncedRef.current = true;
    }
  }, []);
  useEffect(() => {
    if (ready) localStorage.setItem(STORE_KEY, JSON.stringify(store));
  }, [store, ready]);
  useEffect(() => {
    if (ready) localStorage.setItem(WRONG_KEY, JSON.stringify(wrong));
  }, [wrong, ready]);
  useEffect(() => { if (ready) saveLevels(levels); }, [levels, ready]);
  useEffect(() => { if (ready) saveStats(game); }, [game, ready]);
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("engwb:points", {
      detail: { points: game.points, title: ensureShop(game).activeTitle },
    }));
  }, [game.points, game.shop?.activeTitle]);

  /* 成就称号：达标自动解锁，不能花积分兑换 */
  useEffect(() => {
    const r = syncAchievements(game, levels);
    if (r.unlocked.length) {
      setGame(r.stats);
      setShopMsg(`🎉 解锁称号：${r.unlocked.map((t) => t.name).join("、")}　+${r.unlocked.length * ACHIEVEMENT_REWARD_POINTS} 积分`);
    }
  }, [game, levels]);

  /* AI 对战：AI 每隔约 1.1 秒答一题，比分实时刷新 */
  useEffect(() => {
    if (!battle) return;
    const total = battle.questions.length;
    const t = setInterval(() => {
      setBattleRevealed((n) => Math.min(total, n + 1));
    }, 1100);
    return () => clearInterval(t);
  }, [battle]);

  /* AI 对战结算：双方答完后按胜负加减积分，每局只结算一次 */
  useEffect(() => {
    if (!battle || battleSettledRef.current) return;
    const total = battle.questions.length;
    if (Object.keys(battleAns).length < total || battleRevealed < total) return;
    battleSettledRef.current = true;
    const myScore = Object.values(battleFeedback).filter(Boolean).length;
    const aiScore = battle.aiCorrect.filter(Boolean).length;
    const delta = myScore > aiScore ? BATTLE_WIN_POINTS : myScore < aiScore ? -BATTLE_LOSE_POINTS : 0;
    if (delta !== 0) setGame((g) => addGamePoints(g, delta));
  }, [battle, battleAns, battleFeedback, battleRevealed]);

  /* 学习数据变化后防抖推送到云端 */
  useEffect(() => {
    if (!ready || !STUDY_SYNC_URL || !syncedRef.current) return;
    setSyncState("syncing");
    const timer = setTimeout(() => {
      pushStudy(deviceIdRef.current, { store, wrong, levels, game })
        .then(() => setSyncState("ok"))
        .catch(() => setSyncState("error"));
    }, 1500);
    return () => clearTimeout(timer);
  }, [store, wrong, levels, game, ready]);

  const currentMat = useMemo(() => {
    const id = "matId" in view ? view.matId : MATERIALS[0].id;
    return MATERIALS.find((m) => m.id === id) || MATERIALS[0];
  }, [view]);
  const findUnit = (uid: string) => currentMat.units.find((x) => x.id === uid);
  const currentUnit = view.kind === "unit" ? findUnit(view.uid) : undefined;

  /* 小游戏词库：按当前教材/单元去重，避免同一单词重复翻牌 */
  const gameWords = useMemo(() => {
    if (view.kind !== "gamePlay") return [];
    const m = MATERIALS.find((x) => x.id === view.matId);
    if (!m) return [];
    const units = view.uid === "all" ? m.units : m.units.filter((u) => u.id === view.uid);
    const seen = new Set<string>();
    return units.flatMap((u) => u.vocab).filter((w) => {
      if (seen.has(w.en)) return false;
      seen.add(w.en);
      return true;
    });
  }, [view]);

  /* ---- 进度 / 错题更新 ---- */
  const setPass = (matId: string, uid: string, key: string, ok: boolean) =>
    setStore((prev) => {
      const mat = { ...(prev[matId] || {}) };
      const unit = { ...(mat[uid] || {}) };
      if (ok) unit[key] = true;
      else delete unit[key];
      mat[uid] = unit;
      return { ...prev, [matId]: mat };
    });

  const recordAnswer = (matId: string, key: string, info: Omit<WrongInfo, "wrong">, ok: boolean) =>
    setWrong((prev) => {
      const box = { ...(prev[matId] || {}) };
      if (!ok) {
        const old = box[key];
        box[key] = { ...info, ...(old || {}), wrong: (old?.wrong || 0) + 1, last: new Date().toISOString().slice(0, 10) };
      } else if (box[key]) {
        const w = Math.max(0, (box[key].wrong || 1) - 1);
        if (w === 0) delete box[key];
        else box[key] = { ...box[key], wrong: w };
      }
      return { ...prev, [matId]: box };
    });

  const toggleItem = (uid: string, key: string, val: boolean) =>
    setPass(currentMat.id, uid, key, val);

  const resetUnit = (uid: string) => {
    if (!window.confirm("确定重置本单元的所有过关记录吗？")) return;
    setStore((prev) => {
      const mat = { ...(prev[currentMat.id] || {}) };
      delete mat[uid];
      return { ...prev, [currentMat.id]: mat };
    });
  };

  /* ---- AI 老师带练：逐个出词、自动朗读，认识/再看看，末尾再练不熟的 ---- */
  const [coach, setCoach] = useState<{ uid: string; queue: number[]; i: number; known: number; again: number[]; done: boolean } | null>(null);

  const openCoach = (uid: string) => {
    const u = currentMat.units.find((x) => x.id === uid);
    if (!u || !u.vocab.length) return;
    const queue = shuffle(Array.from({ length: u.vocab.length }, (_, i) => i));
    setCoach({ uid, queue, i: 0, known: 0, again: [], done: false });
    setView({ kind: "coach", matId: currentMat.id, uid });
    speak(u.vocab[queue[0]].en, undefined, AUTO_SPEAK_TIMES);
  };

  const coachAdvance = (known: boolean) => {
    if (!coach) return;
    const u = currentMat.units.find((x) => x.id === coach.uid);
    if (!u) return;
    const wi = coach.queue[coach.i];
    if (known) setPass(currentMat.id, coach.uid, "v" + wi, true);
    const next = {
      ...coach,
      known: coach.known + (known ? 1 : 0),
      again: known ? coach.again : [...coach.again, wi],
      i: coach.i + 1,
    };
    if (next.i >= next.queue.length) {
      setCoach({ ...next, done: true });
      return;
    }
    setCoach(next);
    const w = u.vocab[next.queue[next.i]];
    if (w) speak(w.en, undefined, AUTO_SPEAK_TIMES);
  };

  const coachRestart = (list: number[]) => {
    if (!coach) return;
    const u = currentMat.units.find((x) => x.id === coach.uid);
    if (!u) return;
    const queue = shuffle(list);
    setCoach({ ...coach, queue, i: 0, known: 0, again: [], done: false });
    const w = u.vocab[queue[0]];
    if (w) speak(w.en, undefined, AUTO_SPEAK_TIMES);
  };

  /* ---- 闯关结算：写星级/积分，答对的词与句型自动记过关 ---- */
  const finishLevel = (id: number, correct: number, total: number, questions: Question[], results: boolean[], skipped = 0) => {
    if (view.kind !== "levelPlay") return;
    const { matId, uid } = view;
    const scored = Math.max(0, correct - skipped);
    const res = applyLevelResult(levels, game, matId, uid, id, scored, total);
    let nextStats = res.stats;
    if (doubleActive) {
      nextStats = addGamePoints(nextStats, res.earned);
      nextStats = consumeItem(nextStats, "double");
      setDoubleActive(false);
    }
    setLevels(res.levels);
    setGame(nextStats);
    questions.forEach((q, i) => {
      if (results[i] && (q.key.startsWith("v") || q.key.startsWith("s"))) setPass(matId, uid, q.key, true);
    });
  };

  /* ---- AI 对战（纯本地） ---- */
  const battleQuestions = () => {
    const m = MATERIALS.find((x) => x.id === battleCfg.matId) || MATERIALS[0];
    const units = battleCfg.uid === "all" ? m.units : m.units.filter((u) => u.id === battleCfg.uid);
    return units.flatMap((u) => [...makeQuestions(u, 0), ...makeQuestions(u, 1)]).slice(0, 10);
  };

  const startBattle = () => {
    const questions = battleQuestions();
    if (questions.length < 2) {
      setBattleMsg("该范围题目太少，换一个范围再试试");
      return;
    }
    // AI 正确率随题号从低到高逐渐上升：前 35%，最后一题 90%
    const n = questions.length;
    const aiCorrect = questions.map((_, i) => Math.random() < 0.35 + (0.55 * i) / Math.max(1, n - 1));
    setBattle({ questions, aiCorrect });
    setBattleAns({});
    setBattleFeedback({});
    setBattleRevealed(0);
    battleSettledRef.current = false;
    setBattleMsg("");
    setView({ kind: "battleRoom" });
  };

  const answerBattleQuestion = (index: number, opt: string) => {
    if (!battle || battleAns[index] !== undefined) return;
    setBattleAns((prev) => ({ ...prev, [index]: opt }));
    setBattleFeedback((prev) => ({ ...prev, [index]: normAns(opt) === normAns(battle.questions[index].answer) }));
  };

  /* ---- 语音朗读（Web Speech API）：times 控制重复次数，自动朗读默认 3 次 ---- */
  const speak = (text: string, btn?: HTMLElement, times = 1) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      alert("当前浏览器不支持语音朗读，请使用 Edge/Chrome");
      return;
    }
    window.speechSynthesis.cancel();
    const n = Math.max(1, times);
    const old = btn?.textContent ?? "";
    let finished = 0;
    for (let i = 0; i < n; i++) {
      const utt = new SpeechSynthesisUtterance(text);
      utt.lang = "en-US";
      utt.rate = 0.82;
      if (btn) {
        utt.onstart = () => { btn.textContent = "🔊 播放中…"; };
        utt.onend = () => {
          finished += 1;
          if (finished >= n) btn.textContent = old || "🔊 播放";
        };
      }
      window.speechSynthesis.speak(utt);
    }
  };

  /* ---- 测试面板（弹层） ---- */
  const [test, setTest] = useState<{ mode: TestMode; uid: string } | null>(null);
  /* 打乱后的题目原始下标；答案/批改/进度仍按原始下标记录，避免错位 */
  const [testOrder, setTestOrder] = useState<number[]>([]);
  /* 听写模式：每个单词独立 30 秒（null 表示非听写或已结束） */
  const [countdown, setCountdown] = useState<number | null>(null);
  const [dictationStep, setDictationStep] = useState(0);
  const [dictationResults, setDictationResults] = useState<Record<number, boolean>>({});
  const [dictationDone, setDictationDone] = useState(false);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [optionSets, setOptionSets] = useState<Record<number, Opt[]>>({});
  const [blanks, setBlanks] = useState<Record<number, Blank>>({});
  const [graded, setGraded] = useState<Record<number, boolean> | null>(null);

  const openTest = (mode: TestMode, uid: string) => {
    const u = findUnit(uid);
    if (!u) return;
    const opts: Record<number, Opt[]> = {};
    const bl: Record<number, Blank> = {};
    if (mode === "choice") u.vocab.forEach((_, i) => { opts[i] = makeOptions(u, i); });
    if (mode === "pchoice") u.phrases.forEach((_, i) => { opts[i] = makePhraseOptions(u, i); });
    if (mode === "fill") u.patterns.forEach((s, i) => { bl[i] = makeBlank(s.p); });
    const len = mode === "pwrite" || mode === "pchoice" ? u.phrases.length
      : mode === "fill" ? u.patterns.length : u.vocab.length;
    setOptionSets(opts);
    setBlanks(bl);
    setAnswers({});
    setGraded(null);
    const order = shuffle(Array.from({ length: len }, (_, i) => i));
    setTestOrder(order);
    setCountdown(mode === "dictate" ? 30 : null);
    setDictationStep(0);
    setDictationResults({});
    setDictationDone(false);
    setTest({ mode, uid });
    if (mode === "dictate" && order.length) {
      const first = u.vocab[order[0]];
      if (first) speak(first.en, undefined, AUTO_SPEAK_TIMES);
    }
  };

  const closeTest = () => {
    setTest(null);
    setGraded(null);
    setAnswers({});
    setCountdown(null);
    setDictationStep(0);
    setDictationResults({});
    setDictationDone(false);
  };

  const gradeTest = () => {
    if (!test) return;
    const u = findUnit(test.uid);
    if (!u) return;
    const matId = currentMat.id;
    const result: Record<number, boolean> = {};
    if (test.mode === "write" || test.mode === "dictate") {
      u.vocab.forEach((w, i) => {
        const ok = normAns(answers[i] || "") !== "" && normAns(answers[i]) === normAns(w.en);
        result[i] = ok;
        setPass(matId, test.uid, "v" + i, ok);
        recordAnswer(matId, "v:" + w.en, { en: w.en, zh: w.pos + " " + w.zh, type: "单词", unit: u.title }, ok);
      });
    } else if (test.mode === "choice") {
      u.vocab.forEach((w, i) => {
        const ok = answers[i] !== undefined && Number(answers[i]) === i;
        result[i] = ok;
        setPass(matId, test.uid, "v" + i, ok);
        recordAnswer(matId, "v:" + w.en, { en: w.en, zh: w.pos + " " + w.zh, type: "单词", unit: u.title }, ok);
      });
    } else if (test.mode === "pwrite" || test.mode === "pchoice") {
      u.phrases.forEach((p, i) => {
        const ok = test.mode === "pwrite"
          ? normAns(answers[i] || "") !== "" && normAns(answers[i]) === normAns(p.en)
          : answers[i] !== undefined && Number(answers[i]) === i;
        result[i] = ok;
        setPass(matId, test.uid, "p" + i, ok);
        recordAnswer(matId, "p:" + p.en, { en: p.en, zh: p.zh, type: "短语", unit: u.title }, ok);
      });
    } else if (test.mode === "fill") {
      u.patterns.forEach((s, i) => {
        const answer = blanks[i]?.answer || "";
        const ok = normAns(answers[i] || "") !== "" && normAns(answers[i]) === normAns(answer);
        result[i] = ok;
        setPass(matId, test.uid, "s" + i, ok);
        recordAnswer(matId, "s:" + s.p, { en: s.p, zh: s.cn + "（填：" + answer + "）", type: "句型", unit: u.title }, ok);
      });
    }
    setGraded(result);
  };

  /* 听写模式：每个单词独立 30 秒，时间到自动判分并播放下一词 */
  const submitDictationOne = () => {
    if (!test || test.mode !== "dictate" || dictationDone) return;
    const u = findUnit(test.uid);
    if (!u) return;
    const i = testOrder[dictationStep];
    const w = u.vocab[i];
    if (!w) return;
    const ok = normAns(answers[i] || "") !== "" && normAns(answers[i]) === normAns(w.en);
    setPass(currentMat.id, test.uid, "v" + i, ok);
    recordAnswer(currentMat.id, "v:" + w.en, { en: w.en, zh: w.pos + " " + w.zh, type: "单词", unit: u.title }, ok);
    setDictationResults((r) => ({ ...r, [i]: ok }));
    const next = dictationStep + 1;
    if (next < testOrder.length) {
      setDictationStep(next);
      setCountdown(30);
      const nw = u.vocab[testOrder[next]];
      if (nw) speak(nw.en, undefined, AUTO_SPEAK_TIMES);
    } else {
      setDictationDone(true);
      setCountdown(null);
    }
  };
  const submitDictationRef = useRef<() => void>(() => {});
  useEffect(() => { submitDictationRef.current = submitDictationOne; });
  useEffect(() => {
    if (!test || test.mode !== "dictate" || dictationDone) return;
    const left = countdown ?? 0;
    if (left <= 0) {
      submitDictationRef.current();
      return;
    }
    const t = setTimeout(() => setCountdown(left - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown, test, dictationDone]);

  const testUnit = test ? findUnit(test.uid) : undefined;

  /* 模式按钮顺序按单元固定一次随机，避免重渲染时跳动 */
  const unitId = "uid" in view ? view.uid : "";
  const shuffledModes = useMemo(() => shuffle(TEST_MODES), [unitId]);

  /* 按打乱顺序取题，但保留原始下标用于答案、批改与进度记录 */
  const ordered = <T,>(arr: T[]) => testOrder.map((i) => ({ item: arr[i], i }));

  /* ---- 随机测验 ---- */
  const [quizCfg, setQuizCfg] = useState({ matId: MATERIALS[0].id, num: "10", kind: "mix" });
  const [quiz, setQuiz] = useState<QuizQ[] | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, string>>({});
  const [quizGraded, setQuizGraded] = useState<Record<number, boolean> | null>(null);

  const generateQuiz = () => {
    const m = MATERIALS.find((x) => x.id === quizCfg.matId);
    if (!m) return;
    const n = parseInt(quizCfg.num, 10) || 10;
    const kind = quizCfg.kind;
    let pool: QuizQ[] = [];
    if (kind === "wrong") {
      pool = getWrongItems(wrong, m.id).map((it) => ({
        prompt: it.type === "短语" ? (it.zh || it.en) : (it.zh || it.en),
        answer: it.en.split("（")[0],
        type: it.type,
      }));
    } else {
      m.units.forEach((u) => {
        if (kind === "listen") {
          u.vocab.forEach((w) => pool.push({ prompt: "🔊 听发音，写出英文单词", answer: w.en, type: "听力" }));
          return;
        }
        if (kind !== "p") u.vocab.forEach((w) => pool.push({ prompt: w.pos + " " + w.zh, answer: w.en, type: kind === "mix" && Math.random() < 0.5 ? "听力" : "单词" }));
        if (kind !== "v") u.phrases.forEach((p) => pool.push({ prompt: p.zh, answer: p.en, type: "短语" }));
      });
    }
    pool = shuffle(pool);
    const picked = pool.slice(0, n);
    setQuiz(picked.length ? picked : null);
    setQuizAnswers({});
    setQuizGraded(null);
  };

  const submitQuiz = () => {
    if (!quiz) return;
    const result: Record<number, boolean> = {};
    quiz.forEach((q, i) => {
      const ok = normAns(quizAnswers[i] || "") !== "" && normAns(quizAnswers[i]) === normAns(q.answer);
      result[i] = ok;
      recordAnswer(quizCfg.matId, "q:" + q.answer, { en: q.answer, zh: q.prompt, type: q.type, unit: "随机测验" }, ok);
    });
    setQuizGraded(result);
  };

  /* ---- 错题本操作（按教材分别管理） ---- */
  const removeWrong = (matId: string, key: string) =>
    setWrong((prev) => {
      const box = { ...(prev[matId] || {}) };
      delete box[key];
      return { ...prev, [matId]: box };
    });

  const clearWrong = (matId: string) => {
    const m = MATERIALS.find((x) => x.id === matId);
    if (!window.confirm(`确定清空「${m?.name || "该教材"}」的全部错题吗？`)) return;
    setWrong((prev) => ({ ...prev, [matId]: {} }));
  };

  const clearAllWrong = () => {
    if (!window.confirm("确定清空全部教材的错题吗？")) return;
    setWrong({});
  };

  /* ---- 通用小部件 ---- */
  const muted = { base: "gray.600", _dark: "gray.400" } as const;
  const borderC = { base: "gray.200", _dark: "gray.700" } as const;
  const panelBg = { base: "white", _dark: "gray.900" } as const;
  const passedBg = { base: "green.50", _dark: "rgba(74, 222, 128, 0.08)" } as const;
  const okColor = { base: "green.600", _dark: "green.300" } as const;
  const badColor = { base: "red.600", _dark: "red.300" } as const;

  const section = (title: string, dot: string, rows: React.ReactNode, counts: [number, number]) => (
    <Box borderWidth="1px" borderColor={borderC} borderRadius="xl" overflow="hidden" bg={panelBg} shadow="sm">
      <Flex justifyContent="space-between" align="center" px={4} py={3}>
        <Heading size="sm">
          <Text as="span" mr={2} aria-hidden="true">{dot}</Text>
          {title}
        </Heading>
        <Text fontSize="sm" color={muted}>过关 <b>{counts[0]}</b> / {counts[1]}</Text>
      </Flex>
      {rows}
    </Box>
  );

  const itemRow = (main: React.ReactNode, right: React.ReactNode, passed?: boolean) => (
    <Flex
      justifyContent="space-between"
      align="center"
      gap={3}
      px={4}
      py={3}
      borderTopWidth="1px"
      borderColor={borderC}
      bg={passed ? passedBg : "transparent"}
    >
      <Box flex="1" minW={0}>{main}</Box>
      {right}
    </Flex>
  );

  const passBadge = (ok: boolean) => (
    <Badge colorPalette={ok ? "green" : "gray"} variant={ok ? "subtle" : "outline"} flexShrink={0}>
      {ok ? "✅ 已过关" : "未过关"}
    </Badge>
  );

  const passCheck = (uid: string, key: string, label: string) => (
    <Checkbox.Root
      size="sm"
      colorPalette="teal"
      checked={!!((store[currentMat.id] || {})[uid] || {})[key]}
      onCheckedChange={(e) => toggleItem(uid, key, e.checked === true)}
      flexShrink={0}
    >
      <Checkbox.HiddenInput />
      <Checkbox.Control />
      <Checkbox.Label>{label}</Checkbox.Label>
    </Checkbox.Root>
  );

  const ansLine = (ok: boolean, node: React.ReactNode) => (
    <Text mt={1} fontSize="sm" color={ok ? okColor : badColor}>{node}</Text>
  );

  const statCard = (num: React.ReactNode, lbl: string, tone?: "blue" | "green" | "red") => (
    <Box
      p={3}
      borderWidth="1px"
      borderRadius="lg"
      borderColor={tone === "red" ? { base: "red.200", _dark: "rgba(248,113,113,.35)" } : borderC}
      bg={tone
        ? { base: tone === "red" ? "red.50" : tone === "green" ? "green.50" : "blue.50", _dark: "whiteAlpha.50" }
        : panelBg}
      shadow="sm"
    >
      <Text fontSize="xl" fontWeight="bold" color={tone === "red" ? badColor : { base: "gray.800", _dark: "gray.100" }}>
        {num}
      </Text>
      <Text fontSize="xs" color={muted}>{lbl}</Text>
    </Box>
  );

  /* ---- 侧栏 ---- */
  const matNavBtn = (m: Material) => {
    const st = materialStats(store, m);
    const pct = pctOf(st.passed, st.total);
    return (
      <Box key={m.id}>
        <Button
          w="full"
          size="sm"
          justifyContent="space-between"
          variant={view.kind !== "stats" && "matId" in view && view.matId === m.id ? "subtle" : "ghost"}
          colorPalette={view.kind !== "stats" && "matId" in view && view.matId === m.id ? "teal" : "gray"}
          onClick={() => setView({ kind: "material", matId: m.id })}
        >
          <Text as="span" textAlign="left" flex="1" truncate>{m.name}</Text>
          <Text as="span" fontSize="11px" color={pct === 100 ? okColor : muted}>{pct}%</Text>
        </Button>
        <Progress.Root value={pct} size="xs" colorPalette="teal" mx={2} mb={2} w="auto">
          <Progress.Track flex="1"><Progress.Range /></Progress.Track>
        </Progress.Root>
      </Box>
    );
  };

  const toolActive = (kind: View["kind"]) => view.kind === kind;

  /* 复习工具分组：练习 / 游戏 / 成长，进入工具时所在分组自动展开 */
  type ToolPalette = "gray" | "red" | "teal" | "purple" | "orange";
  type ToolItem = { key: string; label: string; icon: string; palette: ToolPalette; active: boolean; extra?: ReactNode; onClick: () => void };
  const toolGroups: { key: string; label: string; items: ToolItem[] }[] = [
    {
      key: "practice", label: "📝 练习", items: [
        { key: "wrong", label: "错题本", icon: "📕", palette: "red", active: toolActive("wrong"), extra: <Text as="span" fontSize="11px" color={wrongCount(wrong) ? badColor : muted}>{wrongCount(wrong)}</Text>, onClick: () => setView({ kind: "wrong", matId: currentMat.id }) },
        { key: "random", label: "随机测验", icon: "🎲", palette: "teal", active: toolActive("random"), onClick: () => setView({ kind: "random" }) },
      ],
    },
    {
      key: "game", label: "🎮 游戏", items: [
        { key: "games", label: "单词游戏", icon: "🎯", palette: "teal", active: view.kind === "games" || view.kind === "gamePlay", onClick: () => setView({ kind: "games" }) },
        { key: "battle", label: "AI 对战", icon: "🤖", palette: "purple", active: view.kind === "battle" || view.kind === "battleRoom", onClick: () => setView({ kind: "battle" }) },
      ],
    },
    {
      key: "growth", label: "📊 成长", items: [
        { key: "shop", label: "积分商店", icon: "🛒", palette: "orange", active: toolActive("shop"), extra: <Text as="span" fontSize="11px" color="orange.500">⭐ {game.points}</Text>, onClick: () => setView({ kind: "shop" }) },
        { key: "achievements", label: "成就称号", icon: "🏅", palette: "orange", active: toolActive("achievements"), onClick: () => setView({ kind: "achievements" }) },
        { key: "stats", label: "学习统计", icon: "📈", palette: "teal", active: toolActive("stats"), onClick: () => setView({ kind: "stats" }) },
      ],
    },
  ];

  /* 折叠分组标题：level 1 = 学段，level 2 = 年级/类别 */
  const navHeader = (label: string, count: number, open: boolean, onClick: () => void, level: 1 | 2) => (
    <Button
      w="full"
      size="sm"
      variant="ghost"
      colorPalette="gray"
      justifyContent="space-between"
      pl={level === 1 ? 1 : 3}
      pr={1}
      fontSize={level === 1 ? "xs" : "11px"}
      fontWeight={level === 1 ? "semibold" : "normal"}
      aria-expanded={open}
      onClick={onClick}
    >
      <Text as="span" flex="1" textAlign="left" truncate>
        <Text as="span" mr={1} color={muted}>{open ? "▾" : "▸"}</Text>{label}
      </Text>
      <Text as="span" fontSize="10px" color={muted} flexShrink={0} ml={2}>{count} 册</Text>
    </Button>
  );

  /* ---- 移动端视图切换 ---- */
  const mobileViewValue =
    view.kind === "stats" ? "tool:stats"
      : view.kind === "shop" ? "tool:shop"
        : view.kind === "achievements" ? "tool:achievements"
          : view.kind === "battle" || view.kind === "battleRoom" ? "tool:battle"
            : view.kind === "games" || view.kind === "gamePlay" ? "tool:games"
              : view.kind === "random" ? "tool:random"
                : view.kind === "wrong" ? "tool:wrong"
                  : `mat:${(view as { matId?: string }).matId || MATERIALS[0].id}`;
  const changeMobileView = (v: string) => {
    if (v === "tool:stats") setView({ kind: "stats" });
    else if (v === "tool:shop") setView({ kind: "shop" });
    else if (v === "tool:achievements") setView({ kind: "achievements" });
    else if (v === "tool:battle") setView({ kind: "battle" });
    else if (v === "tool:games") setView({ kind: "games" });
    else if (v === "tool:random") setView({ kind: "random" });
    else if (v === "tool:wrong") setView({ kind: "wrong", matId: currentMat.id });
    else if (v.startsWith("mat:")) setView({ kind: "material", matId: v.slice(4) });
  };

  /* ==================== 渲染 ==================== */
  return (
    <Flex h="full" minH={0} overflow="hidden">
      {/* 侧栏（桌面端） */}
      <Box
        as="aside"
        display={{ base: "none", lg: "flex" }}
        flexDirection="column"
        w="250px"
        flexShrink={0}
        borderRightWidth="1px"
        borderColor={borderC}
        bg={{ base: "gray.50", _dark: "gray.900" }}
        overflow="hidden"
        px={3}
        py={4}
      >
        <Box flexShrink={0}>
          <Heading size="sm" px={1}>📚 英语复习工作台</Heading>
          <Text fontSize="11px" color={muted} px={1} mt={1} mb={3}>分册词表 · 过关打卡 · 云端同步</Text>
        </Box>

        {/* 教材导航：学段 → 年级/类别 → 分册，默认只展开当前教材所在链路 */}
        <Box flex="1" minH={0} overflowY="auto">
          {STAGE_GROUPS.map((g) => {
            const open = openStage === g.key;
            const count = MATERIALS.filter((m) => m.stage === g.key).length;
            return (
              <Box key={g.key} mb={1}>
                {navHeader(g.label, count, open, () => toggleStage(g.key), 1)}
                {open && NAV_TREE[g.key].map((gr) => {
                  const gOpen = openGroup === gr.key;
                  return (
                    <Box key={gr.key} ml={2} pl={1} borderLeftWidth="1px" borderColor={borderC}>
                      {navHeader(gr.label, gr.mats.length, gOpen, () => toggleGroup(gr.key), 2)}
                      {gOpen && gr.mats.map(matNavBtn)}
                    </Box>
                  );
                })}
              </Box>
            );
          })}
        </Box>

        {/* 复习工具固定在侧栏底部，不随教材列表滚动 */}
        <Box flexShrink={0} borderTopWidth="1px" borderColor={borderC} pt={3} mt={2}>
          <Text fontSize="10.5px" color={muted} letterSpacing="wider" px={1} mb={1}>🛠️ 复习工具</Text>
          <Box>
            {toolGroups.map((grp) => {
              const open = openToolGroup === grp.key;
              const hasActive = grp.items.some((it) => it.active);
              return (
                <Box key={grp.key} mb={0.5}>
                  <Button
                    w="full" size="sm" variant="ghost" colorPalette="gray"
                    justifyContent="space-between" pl={1} pr={1}
                    fontSize="xs"
                    fontWeight={hasActive ? "semibold" : "normal"}
                    aria-expanded={open}
                    onClick={() => setOpenToolGroup(open ? null : grp.key)}
                  >
                    <Text as="span" flex="1" textAlign="left" truncate>
                      <Text as="span" mr={1} color={muted}>{open ? "▾" : "▸"}</Text>{grp.label}
                    </Text>
                    <Text as="span" fontSize="10px" color={muted} flexShrink={0} ml={2}>{grp.items.length} 项</Text>
                  </Button>
                  {open && (
                    <Box ml={2} pl={1} borderLeftWidth="1px" borderColor={borderC}>
                      {grp.items.map((it) => (
                        <Button
                          key={it.key}
                          w="full" size="sm" justifyContent="space-between"
                          variant={it.active ? "subtle" : "ghost"}
                          colorPalette={it.active ? it.palette : "gray"}
                          onClick={it.onClick}
                        >
                          <Text as="span" textAlign="left" flex="1">{it.icon} {it.label}</Text>
                          {it.extra ?? null}
                        </Button>
                      ))}
                    </Box>
                  )}
                </Box>
              );
            })}
          </Box>

          {STUDY_SYNC_URL ? (
            <Text fontSize="11px" color={muted} px={1} mt={3}>
              {syncState === "syncing"
                ? "☁️ 云端同步中…"
                : syncState === "ok"
                  ? "☁️ 已连接云端，自动同步"
                  : syncState === "error"
                    ? "⚠️ 云端同步失败，本地照常保存"
                    : "☁️ 云端同步"}
            </Text>
          ) : null}
        </Box>
      </Box>

      {/* 主内容 */}
      <Box flex="1" minW={0} overflowY="auto" px={{ base: 3, sm: 5, lg: 8 }} py={{ base: 4, sm: 5 }}>
        {/* 移动端切换 */}
        <Box display={{ base: "block", lg: "none" }} mb={4}>
          <NativeSelect.Root size="sm">
            <NativeSelect.Field value={mobileViewValue} onChange={(e) => changeMobileView(e.target.value)}>
              {STAGE_GROUPS.map((g) => (
                <optgroup key={g.key} label={g.label}>
                  {NAV_TREE[g.key].flatMap((gr) => gr.mats.map((m) => (
                    <option key={m.id} value={`mat:${m.id}`}>{gr.label} · {m.name}</option>
                  )))}
                </optgroup>
              ))}
              <optgroup label="复习工具 · 练习">
                <option value="tool:wrong">📕 错题本</option>
                <option value="tool:random">🎲 随机测验</option>
              </optgroup>
              <optgroup label="复习工具 · 游戏">
                <option value="tool:games">🎯 单词游戏</option>
                <option value="tool:battle">🤖 AI 对战</option>
              </optgroup>
              <optgroup label="复习工具 · 成长">
                <option value="tool:shop">🛒 积分商店</option>
                <option value="tool:achievements">🏅 成就称号</option>
                <option value="tool:stats">📈 学习统计</option>
              </optgroup>
            </NativeSelect.Field>
            <NativeSelect.Indicator />
          </NativeSelect.Root>
        </Box>

        {/* ===== 教材单元总览 ===== */}
        {view.kind === "material" && (() => {
          const m = currentMat;
          const st = materialStats(store, m);
          const pct = pctOf(st.passed, st.total);
          return (
            <>
              <Text fontSize="sm" color={muted}>{m.desc}</Text>
              <Flex justifyContent="space-between" alignItems="center" gap={3} mt={1} wrap="wrap">
                <Heading size={{ base: "lg", sm: "xl" }}>{m.name}</Heading>
                <Button
                  size="sm"
                  variant="outline"
                  colorPalette="teal"
                  onClick={() => { setGameCfg({ matId: m.id, uid: "all" }); setView({ kind: "games" }); }}
                >
                  🎯 用本书玩单词游戏
                </Button>
              </Flex>
              <Text fontSize="sm" color={muted} mt={1}>
                点击单元封面进入学习；勾选「过关」自动保存，随时回来继续。
              </Text>
              <SimpleGrid columns={{ base: 2, sm: 3, md: 5 }} gap={3} my={5}>
                {statCard(st.total, "知识点总数", "blue")}
                {statCard(st.passed, "已过关", "green")}
                {statCard(st.total - st.passed, "待攻克")}
                {statCard(`${pct}%`, "完成率")}
                {statCard(wrongCount(wrong, m.id), "错题本", "red")}
              </SimpleGrid>
              <SimpleGrid columns={{ base: 2, md: 3, xl: 4 }} gap={4}>
                {m.units.map((u) => {
                  const it = unitItems(u);
                  const pd = unitPassed(store, m.id, u);
                  const upct = pctOf(pd, it.total);
                  const cv = coverOf(m.id + u.id);
                  const badge = upct >= 100
                    ? { txt: "词汇通关", bg: "whiteAlpha.900", color: "green.700" }
                    : upct > 0
                      ? { txt: `进行中 ${upct}%`, bg: "whiteAlpha.900", color: "orange.600" }
                      : { txt: "未开始", bg: "whiteAlpha.800", color: "gray.700" };
                  return (
                    <Box
                      key={u.id}
                      as="button"
                      display="flex"
                      flexDirection="column"
                      justifyContent="flex-start"
                      alignItems="stretch"
                      p={0}
                      overflow="hidden"
                      textAlign="left"
                      borderWidth="1px"
                      borderColor={borderC}
                      borderRadius="xl"
                      bg={panelBg}
                      shadow="sm"
                      transition="all .15s"
                      _hover={{ borderColor: "teal.400", shadow: "lg", transform: "translateY(-2px)" }}
                      onClick={() => setView({ kind: "unit", matId: m.id, uid: u.id })}
                    >
                      {/* 封面：渐变底 + 装饰圆 + 词数角标，封面内显示单元名与总词数 */}
                      <Box position="relative" flexShrink={0} aspectRatio="16/10" bg={cv.bg} overflow="hidden">
                        <Box position="absolute" top="-45%" right="-25%" w="85%" h="150%" borderRadius="full" bg="whiteAlpha.200" />
                        <Box position="absolute" bottom="-55%" left="-20%" w="60%" h="100%" borderRadius="full" bg="whiteAlpha.100" />
                        <Text position="absolute" right={2} bottom="-10px" fontSize="58px" lineHeight="1" opacity={0.4} aria-hidden="true">
                          {cv.icon}
                        </Text>
                        <Badge position="absolute" top={2} left={2} px={2} borderRadius="full" fontSize="10px" bg={badge.bg} color={badge.color}>
                          {badge.txt}
                        </Badge>
                        <Box position="absolute" left={3} right={3} top="34%">
                          <Text
                            color="white"
                            fontWeight="bold"
                            fontSize={{ base: "13px", sm: "15px" }}
                            lineHeight="1.3"
                            lineClamp={2}
                            textShadow="0 1px 8px rgba(0,0,0,.35)"
                          >
                            {u.title} · {u.en}
                          </Text>
                          <Text color="whiteAlpha.900" fontSize="11px" mt={2} fontWeight="medium" textShadow="0 1px 4px rgba(0,0,0,.45)">
                            总计 {it.vocab || it.total} 词
                          </Text>
                        </Box>
                      </Box>
                      <Box px={3} py={2.5} flex="1">
                        <Text fontSize="sm" fontWeight="medium" lineClamp={1}>{u.title} · {u.en}</Text>
                        <Flex justifyContent="space-between" alignItems="center" gap={2} mt={1}>
                          <Text fontSize="11px" color={muted} truncate>{m.grade || STAGE_LABEL[m.stage]}</Text>
                          <Text fontSize="11px" color={upct === 100 ? okColor : muted} flexShrink={0}>{pd}/{it.total} · {upct}%</Text>
                        </Flex>
                        <Progress.Root value={upct} size="xs" colorPalette="teal" mt={1.5}>
                          <Progress.Track flex="1"><Progress.Range /></Progress.Track>
                        </Progress.Root>
                        {starsInUnit(levels, m.id, u.id) > 0 && (
                          <Text fontSize="10px" color="orange.500" mt={1.5} truncate>
                            🎮 闯关 {clearedInUnit(levels, m.id, u.id)}/{LEVELS.length} 关 · ⭐ {starsInUnit(levels, m.id, u.id)}/{LEVELS.length * 3}
                          </Text>
                        )}
                      </Box>
                    </Box>
                  );
                })}
              </SimpleGrid>
            </>
          );
        })()}

        {/* ===== 单元详情 ===== */}
        {view.kind === "unit" && currentUnit && (() => {
          const u = currentUnit;
          const rec = (store[currentMat.id] || {})[u.id] || {};
          const it = unitItems(u);
          const pd = unitPassed(store, currentMat.id, u);
          const count = (key: string) => {
            let n = 0;
            if (key === "v") u.vocab.forEach((_, i) => { if (rec["v" + i]) n++; });
            if (key === "p") u.phrases.forEach((_, i) => { if (rec["p" + i]) n++; });
            if (key === "g") u.grammar.forEach((_, i) => { if (rec["g" + i]) n++; });
            if (key === "s") u.patterns.forEach((_, i) => { if (rec["s" + i]) n++; });
            return n;
          };
          return (
            <>
              <Button size="sm" variant="ghost" onClick={() => setView({ kind: "material", matId: currentMat.id })}>
                ← 返回单元总览
              </Button>
              <Heading size={{ base: "lg", sm: "xl" }} mt={1}>{u.title} · {u.en}</Heading>
              <Text fontSize="sm" color={muted} mt={1}>
                {currentMat.name} ｜ 已过关 {pd} / {it.total}（{pctOf(pd, it.total)}%）
              </Text>
              <Flex gap={2} mt={3} mb={5} wrap="wrap">
                <Button size="sm" colorPalette="orange" onClick={() => setView({ kind: "levels", matId: currentMat.id, uid: u.id })}>
                  🎮 英语闯关
                </Button>
                <Button size="sm" colorPalette="teal" onClick={() => openCoach(u.id)}>🤖 AI 老师带练</Button>
                {shuffledModes.map((mode) => modeAvailable(mode, u) ? (
                  <Button key={mode} size="sm" variant="outline" onClick={() => openTest(mode, u.id)}>
                    {TEST_META[mode].title}
                  </Button>
                ) : null)}
                <Button size="sm" variant="ghost" colorPalette="red" onClick={() => resetUnit(u.id)}>🔄 重置</Button>
              </Flex>
              <VStack gap={4} align="stretch">
                {/* 核心词汇（浏览模式，过关由测试驱动） */}
                {section("核心词汇 Vocabulary", "💡", u.vocab.map((w, i) => (
                  <Box key={i}>
                    {itemRow(
                      <>
                        <Text fontWeight="bold">{w.en} <Text as="span" fontWeight="normal" color={muted} fontSize="sm">{w.ipa}</Text></Text>
                        <Text fontSize="sm" color={muted}><Text as="span" mr={1} color="teal.500">{w.pos}</Text>{w.zh}</Text>
                      </>,
                      passBadge(!!rec["v" + i]),
                      !!rec["v" + i],
                    )}
                  </Box>
                )), [count("v"), u.vocab.length])}

                {/* 重点短语 */}
                {u.phrases.length > 0 && section("重点短语 Phrases", "🔗", u.phrases.map((p, i) => (
                  <Box key={i}>
                    {itemRow(
                      <>
                        <Text fontWeight="bold">{p.en}</Text>
                        <Text fontSize="sm" color={muted}>{p.zh}</Text>
                      </>,
                      passCheck(u.id, "p" + i, "过关"),
                      !!rec["p" + i],
                    )}
                  </Box>
                )), [count("p"), u.phrases.length])}

                {/* 语法专题 */}
                {u.grammar.length > 0 && section("语法专题 Grammar", "📌", u.grammar.map((g, i) => (
                  <Box key={i}>
                    {itemRow(
                      <>
                        <Text fontWeight="bold">📌 {g.title}</Text>
                        <Box as="ul" pl={5} mt={2} fontSize="sm" color={muted} lineHeight="1.8">
                          {g.points.map((pt, j) => <Box as="li" key={j}>{pt}</Box>)}
                        </Box>
                      </>,
                      passCheck(u.id, "g" + i, "本专题过关"),
                      !!rec["g" + i],
                    )}
                  </Box>
                )), [count("g"), u.grammar.length])}

                {/* 重点句型 */}
                {u.patterns.length > 0 && section("重点句型 Patterns", "✍️", u.patterns.map((s, i) => (
                  <Box key={i}>
                    {itemRow(
                      <>
                        <Text fontWeight="bold">{s.p}</Text>
                        <Text fontSize="sm" color={muted}>{s.cn}</Text>
                        <Text fontSize="xs" color={{ base: "teal.600", _dark: "cyan.300" }} mt={1}>{s.ex}</Text>
                      </>,
                      passCheck(u.id, "s" + i, "过关"),
                      !!rec["s" + i],
                    )}
                  </Box>
                )), [count("s"), u.patterns.length])}
              </VStack>
            </>
          );
        })()}

        {/* ===== AI 老师带练 ===== */}
        {view.kind === "coach" && (() => {
          const u = currentMat.units.find((x) => x.id === view.uid);
          if (!u) return null;
          const total = u.vocab.length;
          const cur = coach && !coach.done ? u.vocab[coach.queue[coach.i]] : undefined;
          const backToUnit = () => { setCoach(null); setView({ kind: "unit", matId: currentMat.id, uid: u.id }); };
          return (
            <>
              <Button size="sm" variant="ghost" onClick={backToUnit}>← 返回 {u.title}</Button>
              <Heading size={{ base: "lg", sm: "xl" }} mt={1}>🤖 AI 老师带练 · {u.title}</Heading>
              <Text fontSize="sm" color={muted} mt={1}>
                逐个出词并自动朗读：记住了点「认识了」，没记住点「再看看」，结束时再过一遍不熟的词。
              </Text>

              {coach && coach.done ? (
                <>
                  <SimpleGrid columns={{ base: 2, sm: 3 }} gap={3} my={5}>
                    {statCard(total, "本单元词数", "blue")}
                    {statCard(coach.known, "本轮认识", "green")}
                    {statCard(coach.again.length, "待巩固", "red")}
                  </SimpleGrid>
                  <Box borderWidth="1px" borderColor={borderC} borderRadius="xl" bg={panelBg} p={6} shadow="sm" textAlign="center">
                    <Text fontSize={{ base: "lg", sm: "xl" }} fontWeight="bold">
                      {coach.again.length === 0 ? "🎉 全部认识，这一轮通关！" : `完成一轮，还有 ${coach.again.length} 个词要巩固`}
                    </Text>
                    <Flex gap={3} mt={5} justifyContent="center" wrap="wrap">
                      {coach.again.length > 0 && (
                        <Button colorPalette="teal" onClick={() => coachRestart(coach.again)}>
                          🔁 再过一遍不熟的 {coach.again.length} 词
                        </Button>
                      )}
                      <Button variant="outline" onClick={() => coachRestart(Array.from({ length: total }, (_, i) => i))}>
                        🎲 整单元重来
                      </Button>
                      <Button variant="ghost" onClick={backToUnit}>返回单元</Button>
                    </Flex>
                  </Box>
                </>
              ) : cur && coach ? (
                <>
                  <Progress.Root value={(coach.i / Math.max(1, coach.queue.length)) * 100} size="sm" colorPalette="teal" mt={5}>
                    <Progress.Track flex="1"><Progress.Range /></Progress.Track>
                  </Progress.Root>
                  <Text fontSize="xs" color={muted} mt={1.5}>
                    第 {coach.i + 1} / {coach.queue.length} 词 ｜ 已认识 {coach.known} ｜ 待巩固 {coach.again.length}
                  </Text>
                  <Box
                    mt={4}
                    px={{ base: 4, sm: 8 }}
                    py={{ base: 7, sm: 10 }}
                    borderWidth="1px"
                    borderColor={borderC}
                    borderRadius="2xl"
                    bg={panelBg}
                    shadow="sm"
                    textAlign="center"
                  >
                    <Text fontSize={{ base: "2xl", sm: "4xl" }} fontWeight="bold" letterSpacing="tight" lineHeight="1.2">
                      {cur.en}
                    </Text>
                    <Text fontSize="sm" color={muted} mt={2}>{cur.ipa}</Text>
                    <Text fontSize="md" mt={3}>
                      <Text as="span" color={{ base: "teal.600", _dark: "teal.300" }} mr={2}>{cur.pos}</Text>
                      {cur.zh}
                    </Text>
                    <Button size="sm" variant="outline" mt={6} onClick={() => speak(cur.en)}>🔊 再听一遍</Button>
                  </Box>
                  <Flex gap={3} mt={4}>
                    <Button size="md" flex="1" variant="surface" colorPalette="orange" onClick={() => coachAdvance(false)}>
                      🤔 再看看
                    </Button>
                    <Button size="md" flex="1" colorPalette="teal" onClick={() => coachAdvance(true)}>
                      ✅ 认识了
                    </Button>
                  </Flex>
                </>
              ) : null}
            </>
          );
        })()}

        {/* ===== 英语闯关：关卡地图 / 答题 ===== */}
        {(view.kind === "levels" || view.kind === "levelPlay") && (() => {
          const u = currentMat.units.find((x) => x.id === view.uid);
          if (!u) return null;
          return (
            <EnglishLevels
              material={currentMat}
              unit={u}
              levels={levels}
              activeLevel={view.kind === "levelPlay" ? view.level : null}
              onStart={(level) => setView({ kind: "levelPlay", matId: currentMat.id, uid: u.id, level })}
              onBackToMap={() => setView({ kind: "levels", matId: currentMat.id, uid: u.id })}
              onExit={() => setView({ kind: "unit", matId: currentMat.id, uid: u.id })}
              onFinish={finishLevel}
              speak={speak}
              hintCards={ensureShop(game).items.hint || 0}
              skipCards={ensureShop(game).items.skip || 0}
              pointsMultiplier={doubleActive ? 2 : 1}
              onUseHint={() => setGame((g) => consumeItem(g, "hint"))}
              onUseSkip={() => setGame((g) => consumeItem(g, "skip"))}
            />
          );
        })()}

        {/* ===== 单词游戏中心 ===== */}
        {view.kind === "games" && (() => {
          const m = MATERIALS.find((x) => x.id === gameCfg.matId) || MATERIALS[0];
          return (
            <>
              <Text fontSize="sm" color={muted}>🛠️ 复习工具 / 单词游戏</Text>
              <Heading size={{ base: "lg", sm: "xl" }} mt={1}>🎯 单词游戏</Heading>
              <Text fontSize="sm" color={muted} mt={1}>
                用现有词表玩消消乐、接龙、抢答和单词抓人；得分自动计入闯关积分与打卡。
              </Text>
              <Flex gap={3} wrap="wrap" alignItems="center" mt={4}>
                <Text fontSize="sm" color={muted}>教材</Text>
                <NativeSelect.Root size="sm" w="260px">
                  <NativeSelect.Field value={m.id} onChange={(e) => setGameCfg({ matId: e.target.value, uid: "all" })}>
                    {MATERIALS.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
                  </NativeSelect.Field>
                  <NativeSelect.Indicator />
                </NativeSelect.Root>
                <Text fontSize="sm" color={muted}>范围</Text>
                <NativeSelect.Root size="sm" w="200px">
                  <NativeSelect.Field value={gameCfg.uid} onChange={(e) => setGameCfg((c) => ({ ...c, uid: e.target.value }))}>
                    <option value="all">全部单元（{m.units.reduce((n, u) => n + u.vocab.length, 0)} 词）</option>
                    {m.units.map((u) => <option key={u.id} value={u.id}>{u.title}（{u.vocab.length} 词）</option>)}
                  </NativeSelect.Field>
                  <NativeSelect.Indicator />
                </NativeSelect.Root>
              </Flex>
              <SimpleGrid columns={{ base: 1, md: 3 }} gap={4} mt={5}>
                {(Object.keys(GAME_INFO) as GameKind[]).map((kind) => (
                  <Box
                    key={kind}
                    as="button"
                    textAlign="left"
                    p={5}
                    borderWidth="1px"
                    borderColor={borderC}
                    borderRadius="2xl"
                    bg={panelBg}
                    shadow="sm"
                    transition="all .15s"
                    _hover={{ borderColor: "teal.400", shadow: "md", transform: "translateY(-2px)" }}
                    onClick={() => setView({ kind: "gamePlay", matId: m.id, uid: gameCfg.uid, game: kind })}
                  >
                    <Text fontSize="3xl" lineHeight="1">{GAME_INFO[kind].icon}</Text>
                    <Heading size="md" mt={2}>{GAME_INFO[kind].name}</Heading>
                    <Text fontSize="sm" color={muted} mt={2}>{GAME_INFO[kind].desc}</Text>
                    <Text fontSize="xs" color="teal.500" mt={4}>开始游戏 →</Text>
                  </Box>
                ))}
              </SimpleGrid>
              <Button size="sm" variant="ghost" mt={5} onClick={() => setView({ kind: "stats" })}>📈 查看积分与打卡</Button>
            </>
          );
        })()}

        {view.kind === "gamePlay" && (gameWords.length ? (
          <>
            <Button size="sm" variant="ghost" onClick={() => setView({ kind: "games" })}>← 返回游戏中心</Button>
            <Heading size={{ base: "lg", sm: "xl" }} mt={1}>
              {GAME_INFO[view.game].icon} {GAME_INFO[view.game].name}
            </Heading>
            <WordGames
              key={`${view.matId}-${view.uid}-${view.game}`}
              kind={view.game}
              words={gameWords}
              speak={speak}
              onFinish={(points) => {
                if (doubleActive) {
                  setGame((g) => consumeItem(addGamePoints(g, points), "double"));
                  setDoubleActive(false);
                } else setGame((g) => addGamePoints(g, points));
              }}
              onExit={() => setView({ kind: "games" })}
            />
          </>
        ) : (
          <>
            <Button size="sm" variant="ghost" onClick={() => setView({ kind: "games" })}>← 返回游戏中心</Button>
            <Text mt={5} color={muted}>这个范围还没有单词，换一本教材或单元试试。</Text>
          </>
        ))}

        {/* ===== 积分商店 ===== */}
        {view.kind === "shop" && (() => {
          const shop = ensureShop(game);
          return (
            <>
              <Text fontSize="sm" color={muted}>🛠️ 复习工具 / 积分商店</Text>
              <Flex justifyContent="space-between" alignItems="center" gap={3} mt={1} wrap="wrap">
                <Heading size={{ base: "lg", sm: "xl" }}>🛒 积分商店</Heading>
                <Badge colorPalette="orange" variant="solid" fontSize="sm" px={3} py={1}>
                  ⭐ {game.points} 积分
                </Badge>
              </Flex>
              <Text fontSize="sm" color={muted} mt={1}>
                用闯关和小游戏赚的积分兑换道具；道具可在关卡里直接使用，购买后会同步到云端。
              </Text>
              {shopMsg && <Text fontSize="sm" color={shopMsg === "兑换成功" ? okColor : badColor} mt={2}>{shopMsg}</Text>}
              {doubleActive && (
                <Text fontSize="sm" color="orange.500" mt={2} fontWeight="bold">
                  ⚡ 双倍积分已激活，下一关或下一局游戏生效
                </Text>
              )}
              {shop.activeTitle && (
                <Text fontSize="sm" color={muted} mt={2}>当前称号：{titleIcon(shop.activeTitle)} {shop.activeTitle}</Text>
              )}
              <SimpleGrid columns={{ base: 1, md: 2 }} gap={4} mt={5}>
                {SHOP_ITEMS.map((item) => {
                  const isTitle = item.kind === "title";
                  const hasTitle = isTitle && shop.titles.includes(item.title || item.name);
                  const owned = isTitle
                    ? (hasTitle ? "已拥有" : "未拥有")
                    : `${shop.items[item.id] || 0} 张`;
                  return (
                    <Box key={item.id} p={5} borderWidth="1px" borderColor={borderC} borderRadius="2xl" bg={panelBg} shadow="sm">
                      <Flex justifyContent="space-between" alignItems="flex-start" gap={3}>
                        <Text fontSize="3xl" lineHeight="1">{item.icon}</Text>
                        <Badge colorPalette="orange" variant="subtle">⭐ {item.price}</Badge>
                      </Flex>
                      <Heading size="md" mt={3}>{item.name}</Heading>
                      <Text fontSize="sm" color={muted} mt={2} minH="40px">{item.desc}</Text>
                      <Flex gap={2} mt={4} wrap="wrap" alignItems="center">
                        <Button
                          size="sm"
                          colorPalette="orange"
                          disabled={game.points < item.price || (isTitle && hasTitle)}
                          onClick={() => {
                            const r = buyItem(game, item.id);
                            setGame(r.stats);
                            setShopMsg(r.msg);
                          }}
                        >
                          {isTitle && hasTitle ? "已兑换" : "兑换"}
                        </Button>
                        <Text fontSize="xs" color={muted}>持有：{owned}</Text>
                        {item.id === "double" && (shop.items.double || 0) > 0 && (
                          <Button
                            size="sm"
                            variant="outline"
                            colorPalette="orange"
                            onClick={() => {
                              setGame((g) => consumeItem(g, "double"));
                              setDoubleActive(true);
                              setShopMsg("双倍积分已激活");
                            }}
                          >
                            使用（激活下次）
                          </Button>
                        )}
                        {isTitle && hasTitle && (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={shop.activeTitle === (item.title || item.name)}
                            onClick={() => setGame((g) => equipTitle(g, item.title || item.name))}
                          >
                            {shop.activeTitle === (item.title || item.name) ? "佩戴中" : "佩戴"}
                          </Button>
                        )}
                      </Flex>
                    </Box>
                  );
                })}
              </SimpleGrid>
              <Flex gap={3} mt={5} wrap="wrap">
                <Button size="sm" variant="outline" onClick={() => setView({ kind: "achievements" })}>🏅 成就称号</Button>
                <Button size="sm" variant="ghost" onClick={() => setView({ kind: "stats" })}>📈 查看战绩</Button>
              </Flex>
            </>
          );
        })()}

        {/* ===== 成就称号 ===== */}
        {view.kind === "achievements" && (() => {
          const shop = ensureShop(game);
          return (
            <>
              <Text fontSize="sm" color={muted}>🛠️ 复习工具 / 成就称号</Text>
              <Flex justifyContent="space-between" alignItems="center" gap={3} mt={1} wrap="wrap">
                <Heading size={{ base: "lg", sm: "xl" }}>🏅 成就称号</Heading>
                <Badge colorPalette="orange" variant="solid" fontSize="sm" px={3} py={1}>
                  ⭐ {game.points} 积分
                </Badge>
              </Flex>
              <Text fontSize="sm" color={muted} mt={1}>
                达到下方条件后自动解锁并可佩戴，花积分买不到；每解锁一个称号奖励 {ACHIEVEMENT_REWARD_POINTS} 积分，解锁进度会随战绩一起云端同步。
              </Text>
              {shop.activeTitle && (
                <Text fontSize="sm" color={muted} mt={2}>当前称号：{titleIcon(shop.activeTitle)} {shop.activeTitle}</Text>
              )}
              <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap={3} mt={4}>
                {ACHIEVEMENT_TITLES.map((t) => {
                  const got = shop.titles.includes(t.name);
                  const active = shop.activeTitle === t.name;
                  return (
                    <Box
                      key={t.name}
                      p={4}
                      borderWidth="1px"
                      borderColor={borderC}
                      borderRadius="xl"
                      bg={got ? { base: "orange.50", _dark: "rgba(251,146,60,.12)" } : panelBg}
                    >
                      <Flex justifyContent="space-between" alignItems="center" gap={3}>
                        <Flex gap={3} alignItems="center" minW={0}>
                          <Text fontSize="2xl" lineHeight="1" aria-hidden="true">{t.icon}</Text>
                          <Box minW={0}>
                            <Text fontWeight="bold">{t.name}</Text>
                            <Text fontSize="xs" color={muted}>{t.desc}</Text>
                          </Box>
                        </Flex>
                        {got ? (
                          <Button
                            size="xs"
                            flexShrink={0}
                            variant={active ? "solid" : "outline"}
                            colorPalette="orange"
                            disabled={active}
                            onClick={() => setGame((g) => equipTitle(g, t.name))}
                          >
                            {active ? "佩戴中" : "佩戴"}
                          </Button>
                        ) : (
                          <Badge colorPalette="gray" variant="outline" flexShrink={0}>任务解锁</Badge>
                        )}
                      </Flex>
                      <Text fontSize="xs" color={got ? okColor : muted} mt={3}>
                        {got ? "✅ 已解锁" : `🔒 ${t.condition}`}
                      </Text>
                    </Box>
                  );
                })}
              </SimpleGrid>
              <Flex gap={3} mt={5} wrap="wrap">
                <Button size="sm" variant="outline" onClick={() => setView({ kind: "shop" })}>🛒 积分商店</Button>
                <Button size="sm" variant="ghost" onClick={() => setView({ kind: "stats" })}>📈 查看战绩</Button>
              </Flex>
            </>
          );
        })()}

        {/* ===== AI 对战 ===== */}
        {view.kind === "battle" && (() => {
          const bm = MATERIALS.find((x) => x.id === battleCfg.matId) || MATERIALS[0];
          return (
            <>
              <Text fontSize="sm" color={muted}>🛠️ 复习工具 / AI 对战</Text>
              <Heading size={{ base: "lg", sm: "xl" }} mt={1}>🤖 AI 对战</Heading>
              <Text fontSize="sm" color={muted} mt={1}>
                和 AI 用同一套题比赛，各答各的；AI 每约 1 秒答一题，正确率越往后越高，双方答完自动结算。纯本地进行，无需联网。
              </Text>
              <Box borderWidth="1px" borderColor={borderC} borderRadius="xl" bg={panelBg} p={4} mt={4}>
                <Flex gap={3} wrap="wrap" alignItems="center">
                  <Text fontSize="sm" color={muted}>教材</Text>
                  <NativeSelect.Root size="sm" w="240px">
                    <NativeSelect.Field value={battleCfg.matId} onChange={(e) => setBattleCfg((c) => ({ ...c, matId: e.target.value, uid: "all" }))}>
                      {MATERIALS.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                    </NativeSelect.Field>
                    <NativeSelect.Indicator />
                  </NativeSelect.Root>
                  <Text fontSize="sm" color={muted}>范围</Text>
                  <NativeSelect.Root size="sm" w="190px">
                    <NativeSelect.Field value={battleCfg.uid} onChange={(e) => setBattleCfg((c) => ({ ...c, uid: e.target.value }))}>
                      <option value="all">全部单元</option>
                      {bm.units.map((u) => <option key={u.id} value={u.id}>{u.title}</option>)}
                    </NativeSelect.Field>
                    <NativeSelect.Indicator />
                  </NativeSelect.Root>
                </Flex>
                <Button size="sm" colorPalette="purple" mt={4} onClick={startBattle}>
                  🏁 开始对战
                </Button>
              </Box>
              {battleMsg && <Text fontSize="sm" color={badColor} mt={3}>{battleMsg}</Text>}
              <Text fontSize="xs" color={muted} mt={4}>
                每答对一题 10 分；AI 的难度随题号由低到高，越往后越不容易拉开差距。战胜 AI 积分 +{BATTLE_WIN_POINTS}，输了 -{BATTLE_LOSE_POINTS}，平局不变。
              </Text>
            </>
          );
        })()}

        {view.kind === "battleRoom" && battle && (() => {
          const qs = battle.questions;
          const myAnswered = Object.keys(battleAns).length;
          const myCorrect = Object.values(battleFeedback).filter(Boolean).length;
          const myScore = myCorrect * 10;
          const aiAnswered = battleRevealed;
          const aiCorrect = battle.aiCorrect.slice(0, aiAnswered).filter(Boolean).length;
          const aiScore = aiCorrect * 10;
          const finished = myAnswered >= qs.length && aiAnswered >= qs.length;
          const result = myScore > aiScore ? "🎉 你赢了！" : myScore === aiScore ? "🤝 平局！" : "🤖 AI 赢了，再接再厉！";
          return (
            <>
              <Button size="sm" variant="ghost" onClick={() => setView({ kind: "battle" })}>← 返回对战大厅</Button>
              <Flex justifyContent="space-between" alignItems="center" gap={3} mt={1} wrap="wrap">
                <Heading size={{ base: "lg", sm: "xl" }}>🤖 对战中</Heading>
                <Badge colorPalette={finished ? "green" : "purple"} variant="solid">
                  {finished ? "已结束" : "进行中"}
                </Badge>
              </Flex>
              <SimpleGrid columns={{ base: 1, sm: 2 }} gap={3} mt={4}>
                <Box p={4} borderWidth="1px" borderColor={borderC} borderRadius="xl" bg={{ base: "purple.50", _dark: "rgba(168,85,247,.1)" }}>
                  <Text fontWeight="bold">🙋 你</Text>
                  <Text fontSize="3xl" fontWeight="bold" color={okColor}>{myScore}</Text>
                  <Text fontSize="xs" color={muted}>答对 {myCorrect} 题 ｜ 已答 {myAnswered} / {qs.length}</Text>
                </Box>
                <Box p={4} borderWidth="1px" borderColor={borderC} borderRadius="xl" bg={panelBg}>
                  <Text fontWeight="bold">🤖 AI</Text>
                  <Text fontSize="3xl" fontWeight="bold" color={badColor}>{aiScore}</Text>
                  <Text fontSize="xs" color={muted}>答对 {aiCorrect} 题 ｜ 已答 {aiAnswered} / {qs.length}</Text>
                </Box>
              </SimpleGrid>
              {finished && (() => {
                const myHits = Object.values(battleFeedback).filter(Boolean).length;
                const aiHits = battle.aiCorrect.filter(Boolean).length;
                const delta = myHits > aiHits ? BATTLE_WIN_POINTS : myHits < aiHits ? -BATTLE_LOSE_POINTS : 0;
                return (
                  <Box mt={4} p={4} borderRadius="xl" bg={{ base: "orange.50", _dark: "rgba(251,146,60,.12)" }} textAlign="center">
                    <Text fontSize="xl" fontWeight="bold">{result}</Text>
                    {delta !== 0 && (
                      <Text fontSize="sm" color={delta > 0 ? okColor : badColor} mt={1} fontWeight="bold">
                        积分 {delta > 0 ? `+${delta}` : delta}
                      </Text>
                    )}
                  </Box>
                );
              })()}
              <VStack gap={3} align="stretch" mt={5}>
                {qs.map((q, i) => {
                  const picked = battleAns[i];
                  const fb = battleFeedback[i];
                  const aiShown = i < aiAnswered ? battle.aiCorrect[i] : undefined;
                  return (
                    <Box key={i} p={4} borderWidth="1px" borderColor={borderC} borderRadius="xl" bg={panelBg}>
                      <Flex gap={2} alignItems="center">
                        <Badge colorPalette="gray" variant="outline">{i + 1}</Badge>
                        <Text fontWeight="bold">{q.prompt}</Text>
                      </Flex>
                      {q.sub && <Text fontSize="xs" color={muted} mt={1}>{q.sub}</Text>}
                      {q.speak && (
                        <Button
                          size="xs"
                          variant="outline"
                          colorPalette="purple"
                          mt={2}
                          onClick={(e) => speak(q.speak || q.answer, e.currentTarget as HTMLElement)}
                        >🔊 再听一遍</Button>
                      )}
                      <SimpleGrid columns={{ base: 1, sm: 2 }} gap={2} mt={3}>
                        {q.options.map((opt, j) => (
                          <Button
                            key={j}
                            size="sm"
                            h="auto"
                            py={2}
                            whiteSpace="normal"
                            variant={picked === opt ? (fb ? "solid" : "surface") : "outline"}
                            colorPalette={picked === opt ? (fb ? "green" : "red") : "gray"}
                            disabled={picked !== undefined}
                            onClick={() => answerBattleQuestion(i, opt)}
                          >
                            {opt}
                          </Button>
                        ))}
                      </SimpleGrid>
                      {fb !== undefined && (
                        <Text fontSize="xs" mt={2} color={fb ? okColor : badColor}>
                          {fb ? "✅ 本题答对 +10 分" : "❌ 本题答错"}
                        </Text>
                      )}
                      {aiShown !== undefined && (
                        <Text fontSize="xs" mt={1} color={muted}>
                          🤖 AI {aiShown ? "本题答对 +10 分" : "本题答错"}
                        </Text>
                      )}
                    </Box>
                  );
                })}
              </VStack>
              <Flex gap={3} mt={4} wrap="wrap">
                <Button size="sm" colorPalette="purple" variant="outline" onClick={startBattle}>🔄 再来一局</Button>
                <Button size="sm" variant="ghost" onClick={() => { setBattle(null); setView({ kind: "battle" }); }}>
                  退出对战
                </Button>
              </Flex>
            </>
          );
        })()}

        {/* ===== 错题本 ===== */}
        {view.kind === "wrong" && (() => {
          /* 按教材分组展示全部错题：侧边栏徽章统计的是全站总数，页面也必须是总数 */
          const groups = MATERIALS
            .map((m) => ({ m, items: getWrongItems(wrong, m.id).sort((a, b) => b.wrong - a.wrong) }))
            .filter((g) => g.items.length > 0);
          const total = wrongCount(wrong);
          return (
            <>
              <Text fontSize="sm" color={muted}>🛠️ 复习工具 / 错题本</Text>
              <Heading size={{ base: "lg", sm: "xl" }} mt={1}>📕 错题本</Heading>
              <Text fontSize="sm" color={muted} mt={1}>
                全部教材共 {total} 条错题{groups.length > 0 ? `，分布在 ${groups.length} 本教材` : ""}。答对一次自动减 1，归零后移出。
              </Text>
              <Flex gap={2} my={4} wrap="wrap">
                <Button size="sm" variant="outline" colorPalette="red" disabled={total === 0} onClick={clearAllWrong}>🧹 清空全部错题</Button>
                <Button size="sm" variant="ghost" onClick={() => setView({ kind: "material", matId: currentMat.id })}>← 返回教材</Button>
              </Flex>
              {total === 0 ? (
                <Box borderWidth="1px" borderColor={borderC} borderRadius="xl" bg={panelBg} shadow="sm" p={8} textAlign="center" color={muted}>
                  <Text>📭 暂无错题</Text>
                  <Text fontSize="xs" mt={2}>做测试时答错的词/短语/句型会自动收集到这里</Text>
                </Box>
              ) : groups.map(({ m, items }) => (
                <Box key={m.id} borderWidth="1px" borderColor={borderC} borderRadius="xl" overflow="hidden" bg={panelBg} shadow="sm" mb={4}>
                  <Flex justifyContent="space-between" alignItems="center" gap={3} px={4} py={3} bg={{ base: "gray.50", _dark: "gray.800" }}>
                    <Box minW={0}>
                      <Text fontWeight="bold" fontSize="sm" truncate>{m.name}</Text>
                      <Text fontSize="xs" color={muted}>{items.length} 条错题</Text>
                    </Box>
                    <Flex gap={2} flexShrink={0}>
                      <Button size="xs" variant="ghost" onClick={() => setView({ kind: "material", matId: m.id })}>进入教材</Button>
                      <Button size="xs" variant="ghost" colorPalette="red" onClick={() => clearWrong(m.id)}>清空</Button>
                    </Flex>
                  </Flex>
                  {items.map((it) => (
                    <Flex key={it.key} justifyContent="space-between" align="center" gap={3} px={4} py={3} borderTopWidth="1px" borderColor={borderC}>
                      <Badge colorPalette="orange" variant="outline" flexShrink={0}>{it.type}</Badge>
                      <Box flex="1" minW={0}>
                        <Text fontWeight="bold" truncate>{it.en}</Text>
                        <Text fontSize="xs" color={muted} truncate>
                          {it.zh || ""} {it.unit ? " · " + it.unit : ""}{it.last ? " · 最近 " + it.last : ""}
                        </Text>
                      </Box>
                      <Text fontSize="sm" color={badColor} flexShrink={0}>错 {it.wrong} 次</Text>
                      <Button
                        size="xs"
                        variant="ghost"
                        onClick={(e) => speak(it.en, e.currentTarget as HTMLElement)}
                        flexShrink={0}
                      >🔊</Button>
                      <Button size="xs" variant="ghost" colorPalette="red" onClick={() => removeWrong(m.id, it.key)} flexShrink={0}>
                        🗑️ 移除
                      </Button>
                    </Flex>
                  ))}
                </Box>
              ))}
            </>
          );
        })()}

        {/* ===== 随机测验 ===== */}
        {view.kind === "random" && (
          <>
            <Text fontSize="sm" color={muted}>🛠️ 复习工具 / 随机测验</Text>
            <Heading size={{ base: "lg", sm: "xl" }} mt={1}>🎲 随机测验</Heading>
            <Text fontSize="sm" color={muted} mt={1}>从教材全部单元随机抽题，中英混合，检验真实掌握程度。</Text>
            <Box borderWidth="1px" borderColor={borderC} borderRadius="xl" bg={panelBg} shadow="sm" p={4} mt={4}>
              <Flex gap={3} wrap="wrap" align="center">
                <Text fontSize="sm" color={muted}>教材</Text>
                <NativeSelect.Root size="sm" w="220px">
                  <NativeSelect.Field value={quizCfg.matId} onChange={(e) => setQuizCfg((c) => ({ ...c, matId: e.target.value }))}>
                    {MATERIALS.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </NativeSelect.Field>
                  <NativeSelect.Indicator />
                </NativeSelect.Root>
                <Text fontSize="sm" color={muted}>题数</Text>
                <NativeSelect.Root size="sm" w="80px">
                  <NativeSelect.Field value={quizCfg.num} onChange={(e) => setQuizCfg((c) => ({ ...c, num: e.target.value }))}>
                    {["5", "10", "15", "20"].map((n) => <option key={n} value={n}>{n}</option>)}
                  </NativeSelect.Field>
                  <NativeSelect.Indicator />
                </NativeSelect.Root>
                <Text fontSize="sm" color={muted}>题型</Text>
                <NativeSelect.Root size="sm" w="180px">
                  <NativeSelect.Field value={quizCfg.kind} onChange={(e) => setQuizCfg((c) => ({ ...c, kind: e.target.value }))}>
                    <option value="mix">混合（单词+短语+听力）</option>
                    <option value="v">仅单词</option>
                    <option value="p">仅短语</option>
                    <option value="listen">🎧 仅听力（听发音写单词）</option>
                    <option value="wrong">仅错题（智能复习）</option>
                  </NativeSelect.Field>
                  <NativeSelect.Indicator />
                </NativeSelect.Root>
                <Button size="sm" colorPalette="teal" onClick={generateQuiz}>🎲 生成测验</Button>
              </Flex>

              {quiz === null ? (
                <Box p={6} textAlign="center" color={muted} fontSize="sm">
                  {quizGraded ? "已提交，可点「生成测验」换一批题" : "选择教材与题型后点「生成测验」开始"}
                </Box>
              ) : (
                <Box mt={4}>
                  <Flex justifyContent="space-between" mb={2}>
                    <Text fontWeight="bold">📝 测验进行中</Text>
                    <Text fontSize="sm" color={muted}>共 {quiz.length} 题</Text>
                  </Flex>
                  {quiz.map((q, i) => (
                    <Flex key={i} justifyContent="space-between" align="center" gap={3} px={1} py={3} borderTopWidth="1px" borderColor={borderC}>
                      <Badge colorPalette="gray" variant="outline" flexShrink={0}>{i + 1}</Badge>
                      <Box flex="1" minW={0}>
                        <Text fontSize="xs" color={muted}>{q.type} · {q.type === "听力" ? "听发音写英文" : "看中文写英文"}</Text>
                        {q.type === "听力" ? (
                          <>
                            <Button
                              size="xs"
                              variant="outline"
                              mt={1}
                              onClick={(e) => speak(q.answer, e.currentTarget as HTMLElement)}
                            >🔊 播放发音</Button>
                            <Text fontWeight="bold" fontSize="sm" color={muted}>听发音，写出英文单词</Text>
                          </>
                        ) : (
                          <Text fontWeight="bold">{q.prompt}</Text>
                        )}
                        {quizGraded && ansLine(quizGraded[i], quizGraded[i] ? `✅ ${q.answer}` : <>❌ 正确答案：<b>{q.answer}</b></>)}
                      </Box>
                      <Input
                        size="sm"
                        w={{ base: "140px", sm: "220px" }}
                        placeholder="英文答案"
                        autoComplete="off"
                        value={quizAnswers[i] || ""}
                        disabled={!!quizGraded}
                        onChange={(e) => setQuizAnswers((a) => ({ ...a, [i]: e.target.value }))}
                        onKeyDown={(e) => { if (e.key === "Enter") submitQuiz(); }}
                        flexShrink={0}
                      />
                    </Flex>
                  ))}
                  <Flex gap={2} mt={4} wrap="wrap">
                    <Button size="sm" colorPalette="teal" onClick={submitQuiz} disabled={!!quizGraded}>📤 提交测验</Button>
                    <Button size="sm" variant="outline" onClick={generateQuiz}>🔄 换一批题</Button>
                    {quizGraded && (() => {
                      const okN = Object.values(quizGraded).filter(Boolean).length;
                      const acc = pctOf(okN, quiz.length);
                      return (
                        <Text fontSize="sm" alignSelf="center">
                          测验完成：正确率 <b>{acc}%</b>（答对 {okN} / {quiz.length}）
                          {acc === 100 ? " 🏆 满分！" : acc >= 80 ? " 👍 优秀" : acc >= 60 ? " 🙂 及格，继续加油" : " 💪 多练几次就好"}
                        </Text>
                      );
                    })()}
                  </Flex>
                </Box>
              )}
            </Box>
          </>
        )}

        {/* ===== 学习统计 ===== */}
        {view.kind === "stats" && (() => {
          const totalAll = MATERIALS.reduce((n, m) => n + materialStats(store, m).total, 0);
          const passedAll = MATERIALS.reduce((n, m) => n + materialStats(store, m).passed, 0);
          const starsAll = MATERIALS.reduce(
            (n, m) => n + m.units.reduce((s, u) => s + starsInUnit(levels, m.id, u.id), 0),
            0,
          );
          const badges = [
            { label: "🥉 初出茅庐", got: starsAll >= 1 },
            { label: "🥈 闯关达人", got: starsAll >= 10 },
            { label: "🥇 词汇高手", got: starsAll >= 30 },
            { label: "🔥 七日坚持", got: game.bestStreak >= 7 },
          ];
          return (
            <>
              <Text fontSize="sm" color={muted}>🛠️ 复习工具 / 学习统计</Text>
              <Heading size={{ base: "lg", sm: "xl" }} mt={1}>📈 学习统计</Heading>
              <Text fontSize="sm" color={muted} mt={1}>
                全部教材总览：已过关 {passedAll} / {totalAll} 个知识点，累计错题 {wrongCount(wrong)} 条。
              </Text>
              <SimpleGrid columns={{ base: 2, sm: 4 }} gap={3} my={5}>
                {statCard(totalAll, "全部知识点", "blue")}
                {statCard(passedAll, "已过关", "green")}
                {statCard(wrongCount(wrong), "错题总数", "red")}
                {statCard(`${pctOf(passedAll, totalAll)}%`, "总完成率")}
              </SimpleGrid>

              <Heading size="md" mt={6}>🎮 英语闯关战绩</Heading>
              <Text fontSize="sm" color={muted} mt={1}>通关得星、答对得分，每天来闯一关即可累积连续打卡。</Text>
              <SimpleGrid columns={{ base: 2, sm: 4 }} gap={3} my={4}>
                {statCard(game.points, "累计积分", "blue")}
                {statCard(starsAll, "获得星星", "green")}
                {statCard(game.bestStreak, "最高连续天数", "green")}
                {statCard(game.days.length, "打卡天数")}
              </SimpleGrid>
              <Flex gap={2} wrap="wrap">
                {badges.map((b) => (
                  <Badge key={b.label} colorPalette={b.got ? "orange" : "gray"} variant={b.got ? "solid" : "outline"}>
                    {b.got ? b.label : b.label + "（未解锁）"}
                  </Badge>
                ))}
              </Flex>

              <SimpleGrid columns={{ base: 1, md: 2 }} gap={4} mt={6}>
                {MATERIALS.map((m) => {
                  const st = materialStats(store, m);
                  const pct = pctOf(st.passed, st.total);
                  return (
                    <Box key={m.id} p={4} borderWidth="1px" borderColor={borderC} borderRadius="xl" bg={panelBg} shadow="sm">
                      <Heading size="sm">{m.name}</Heading>
                      <Text fontSize="xs" color={muted} mb={2}>{materialSubtitle(m)}</Text>
                      <Progress.Root value={pct} size="sm" colorPalette="teal">
                        <Progress.Track flex="1"><Progress.Range /></Progress.Track>
                      </Progress.Root>
                      <Text fontSize="sm" color={muted} mt={2}>
                        过关 <b>{st.passed}</b> / {st.total}（{pct}%）　错题 {wrongCount(wrong, m.id)}
                      </Text>
                    </Box>
                  );
                })}
              </SimpleGrid>
            </>
          );
        })()}
      </Box>

      {/* ===== 测试弹层 ===== */}
      <Dialog.Root
        open={!!test}
        onOpenChange={(e) => { if (!e.open) closeTest(); }}
        size="lg"
        placement="center"
      >
        <Portal>
          <Dialog.Backdrop bg="blackAlpha.600" backdropFilter="blur(10px)" />
          <Dialog.Positioner>
            <Dialog.Content maxH="85vh" overflowY="auto">
              <Dialog.Header>
                <Dialog.Title>
                  {test ? `${TEST_META[test.mode].title}` : ""}
                  {test && testUnit ? (
                    <Text as="span" fontSize="sm" fontWeight="normal" color={muted} ml={2}>
                      {TEST_META[test.mode].sub} · {testUnit.title}
                    </Text>
                  ) : null}
                </Dialog.Title>
                <Dialog.CloseTrigger asChild>
                  <Button variant="ghost" size="sm" aria-label="关闭面板">✕</Button>
                </Dialog.CloseTrigger>
              </Dialog.Header>
              <Dialog.Body>
                {test && testUnit && test.mode === "write" &&
                  ordered(testUnit.vocab).map(({ item: w, i }) => (
                    <Flex key={i} justifyContent="space-between" align="center" gap={3} py={3} borderTopWidth="1px" borderColor={borderC}>
                      <Box flex="1" minW={0}>
                        <Text fontWeight="bold"><Text as="span" mr={1} color="teal.500">{w.pos}</Text>{w.zh}</Text>
                        {graded && ansLine(graded[i], graded[i]
                          ? <>✅ {w.en} <Text as="span" color={muted} fontSize="xs">{w.ipa}</Text></>
                          : <>❌ 正确答案：<b>{w.en}</b> <Text as="span" color={muted} fontSize="xs">{w.ipa}</Text></>)}
                      </Box>
                      <Input
                        size="sm"
                        w={{ base: "140px", sm: "220px" }}
                        placeholder="输入英文"
                        autoComplete="off"
                        value={answers[i] || ""}
                        disabled={!!graded}
                        onChange={(e) => setAnswers((a) => ({ ...a, [i]: e.target.value }))}
                        onKeyDown={(e) => { if (e.key === "Enter") gradeTest(); }}
                        borderColor={graded ? (graded[i] ? "green.400" : "red.400") : undefined}
                        flexShrink={0}
                      />
                    </Flex>
                  ))}

                {test && testUnit && test.mode === "dictate" && (() => {
                  const total = testOrder.length;
                  const i = testOrder[dictationStep];
                  const w = testUnit.vocab[i];
                  const okN = Object.values(dictationResults).filter(Boolean).length;
                  return dictationDone ? (
                    <Box>
                      <Heading size="md" mb={2}>📊 听写完成</Heading>
                      <Text fontSize="sm" color={muted} mb={3}>
                        共 {total} 词 · 答对 {okN} / {total}（{pctOf(okN, total)}%）— 答对的已自动标「过关」
                      </Text>
                      {testOrder.map((orig) => {
                        const v = testUnit.vocab[orig];
                        const ok = !!dictationResults[orig];
                        return (
                          <Box key={orig} py={2} borderTopWidth="1px" borderColor={borderC}>
                            {ansLine(ok, <>{ok ? "✅ " : "❌ "}<b>{v.en}</b> <Text as="span" color={muted} fontSize="xs">{v.ipa}</Text> · {v.pos} {v.zh}</>)}
                          </Box>
                        );
                      })}
                    </Box>
                  ) : (
                    <Box>
                      <Flex justifyContent="space-between" align="center" gap={3} mb={3}>
                        <Text fontSize="sm" color={muted}>第 {dictationStep + 1} / {total} 词</Text>
                        <Text fontSize="sm" fontWeight="bold" color="orange.500">⏱ 剩余 {countdown ?? 0}s，时间到自动提交</Text>
                      </Flex>
                      <Text fontSize="sm" color={muted} mb={2}>听发音，写出英文单词；可重复播放，提交后自动进入下一词。</Text>
                      {w && (
                        <Button size="sm" variant="outline" onClick={(e) => speak(w.en, e.currentTarget as HTMLElement)}>🔊 播放发音</Button>
                      )}
                      <Input
                        mt={3}
                        size="sm"
                        placeholder="输入英文"
                        autoComplete="off"
                        value={answers[i] || ""}
                        onChange={(e) => setAnswers((a) => ({ ...a, [i]: e.target.value }))}
                        onKeyDown={(e) => { if (e.key === "Enter") submitDictationOne(); }}
                      />
                      <Button size="sm" colorPalette="teal" mt={3} onClick={submitDictationOne}>提交并下一词</Button>
                    </Box>
                  );
                })()}

                {test && testUnit && test.mode === "choice" &&
                  ordered(testUnit.vocab).map(({ item: w, i }) => (
                    <Box key={i} py={3} borderTopWidth="1px" borderColor={borderC}>
                      <Text fontWeight="bold">{w.en} <Text as="span" fontWeight="normal" color={muted} fontSize="sm">{w.ipa}</Text></Text>
                      <SimpleGrid columns={{ base: 1, sm: 2 }} gap={2} mt={2}>
                        {(optionSets[i] || []).map((o, j) => (
                          <Box
                            key={j}
                            as="button"
                            textAlign="left"
                            px={3}
                            py={1.5}
                            borderRadius="md"
                            borderWidth="1px"
                            fontSize="sm"
                            bg={answers[i] === String(o.i)
                              ? { base: "teal.50", _dark: "teal.900" }
                              : "transparent"}
                            borderColor={answers[i] === String(o.i) ? "teal.400" : borderC}
                            onClick={() => !graded && setAnswers((a) => ({ ...a, [i]: String(o.i) }))}
                          >
                            <b>{"ABCD"[j]}</b> {o.txt}
                          </Box>
                        ))}
                      </SimpleGrid>
                      {graded && ansLine(graded[i], graded[i] ? "✅ 回答正确" : <>❌ 正确答案：{w.pos} {w.zh}</>)}
                    </Box>
                  ))}

                {test && testUnit && (test.mode === "pwrite" || test.mode === "pchoice") &&
                  ordered(testUnit.phrases).map(({ item: p, i }) => (
                    <Flex key={i} justifyContent="space-between" align="center" gap={3} py={3} borderTopWidth="1px" borderColor={borderC}>
                      <Box flex="1" minW={0}>
                        {test.mode === "pwrite" ? (
                          <Text fontWeight="bold">{p.zh}</Text>
                        ) : (
                          <Text fontWeight="bold">{p.en}</Text>
                        )}
                        {test.mode === "pchoice" && (
                          <SimpleGrid columns={{ base: 1, sm: 2 }} gap={2} mt={2}>
                            {(optionSets[i] || []).map((o, j) => (
                              <Box
                                key={j}
                                as="button"
                                textAlign="left"
                                px={3}
                                py={1.5}
                                borderRadius="md"
                                borderWidth="1px"
                                fontSize="sm"
                                bg={answers[i] === String(o.i)
                                  ? { base: "teal.50", _dark: "teal.900" }
                                  : "transparent"}
                                borderColor={answers[i] === String(o.i) ? "teal.400" : borderC}
                                onClick={() => !graded && setAnswers((a) => ({ ...a, [i]: String(o.i) }))}
                              >
                                <b>{"ABCD"[j]}</b> {o.txt}
                              </Box>
                            ))}
                          </SimpleGrid>
                        )}
                        {graded && ansLine(graded[i], graded[i]
                          ? <>✅ {p.en}</>
                          : <>❌ 正确答案：<b>{p.en}</b> · {p.zh}</>)}
                      </Box>
                      {test.mode === "pwrite" && (
                        <Input
                          size="sm"
                          w={{ base: "140px", sm: "220px" }}
                          placeholder="输入英文短语"
                          autoComplete="off"
                          value={answers[i] || ""}
                          disabled={!!graded}
                          onChange={(e) => setAnswers((a) => ({ ...a, [i]: e.target.value }))}
                          onKeyDown={(e) => { if (e.key === "Enter") gradeTest(); }}
                          borderColor={graded ? (graded[i] ? "green.400" : "red.400") : undefined}
                          flexShrink={0}
                        />
                      )}
                    </Flex>
                  ))}

                {test && testUnit && test.mode === "fill" &&
                  ordered(testUnit.patterns).map(({ item: s, i }) => {
                    const b = blanks[i] || { before: s.p, after: "", answer: "" };
                    return (
                      <Flex key={i} justifyContent="space-between" align="center" gap={3} py={3} borderTopWidth="1px" borderColor={borderC}>
                        <Box flex="1" minW={0}>
                          <Text fontWeight="bold">
                            {b.before}<Text as="u" color="teal.500">？</Text>{b.after}
                          </Text>
                          <Text fontSize="sm" color={muted}>{s.cn}</Text>
                          {graded && ansLine(graded[i], graded[i]
                            ? <>✅ 填对：{b.answer}</>
                            : <>❌ 应填：<b>{b.answer}</b> · {s.cn}</>)}
                        </Box>
                        <Input
                          size="sm"
                          w={{ base: "140px", sm: "220px" }}
                          placeholder="填入空缺词"
                          autoComplete="off"
                          value={answers[i] || ""}
                          disabled={!!graded}
                          onChange={(e) => setAnswers((a) => ({ ...a, [i]: e.target.value }))}
                          onKeyDown={(e) => { if (e.key === "Enter") gradeTest(); }}
                          borderColor={graded ? (graded[i] ? "green.400" : "red.400") : undefined}
                          flexShrink={0}
                        />
                      </Flex>
                    );
                  })}
              </Dialog.Body>
              <Dialog.Footer>
                {test && test.mode !== "dictate" && (
                  <Button size="sm" colorPalette="teal" onClick={gradeTest} disabled={!!graded}>📤 提交全部答案</Button>
                )}
                <Button size="sm" variant="outline" onClick={closeTest}>关闭面板</Button>
                {graded && test && testUnit && (() => {
                  const total = test.mode === "write" || test.mode === "dictate" || test.mode === "choice"
                    ? testUnit.vocab.length
                    : test.mode === "fill" ? testUnit.patterns.length : testUnit.phrases.length;
                  const okN = Object.keys(graded).filter((k) => graded[Number(k)]).length;
                  const acc = pctOf(okN, total);
                  return (
                    <Text fontSize="sm" color={muted}>
                      本次正确率 <b>{acc}%</b>（答对 {okN} / {total}）— 答对的已自动标「过关」
                      {acc === 100 ? " 🎉 全对！" : acc >= 80 ? " 👍 不错，错的可在错题本重练" : " 💪 建议到错题本巩固"}
                    </Text>
                  );
                })()}
              </Dialog.Footer>
            </Dialog.Content>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>
    </Flex>
  );
}
