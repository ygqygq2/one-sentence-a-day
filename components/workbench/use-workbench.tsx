"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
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

/* 类型、常量与纯函数已抽离到 lib/english-workbench-model.ts */
import {
  AUTO_SPEAK_TIMES, BATTLE_LOSE_POINTS, BATTLE_WIN_POINTS, NAV_TREE, STAGE_GROUPS, STAGE_LABEL,
  STORE_KEY, TEST_META, TEST_MODES, WRONG_KEY, coverOf, getWrongItems, loadJSON,
  makeBlank, makeOptions, makePhraseOptions, materialStats, materialSubtitle,
  modeAvailable, normAns, pctOf, shuffle, unitItems, unitPassed, wrongCount,
  type AiBattle, type Blank, type Opt, type QuizQ, type TestMode, type View,
} from "@/lib/english-workbench-model";
import { viewFromUrl, viewToUrl } from "@/lib/english-workbench-url";

/* ==================== 工作台状态与操作（自定义 hook） ==================== */
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";

export function useWorkbench(segment: string) {
  /* 进度与错题（localStorage 持久化，与旧静态页 key 兼容） */
  const [store, setStore] = useState<StoreMap>({});
  const [wrong, setWrong] = useState<WrongMap>({});
  const [ready, setReady] = useState(false);
  const [view, setView] = useState<View>(() => viewFromUrl(segment, ""));
  /* 视图 <-> URL 同步：view 变化写入地址栏；前进/后退从地址栏恢复 */
  const fromPopRef = useRef(false);
  useEffect(() => {
    // 静态页首屏只有 path 段，query 参数在客户端补读一次（避免 SSR/hydration 不一致）
    if (typeof window !== "undefined") {
      const q = window.location.search;
      if (q) { fromPopRef.current = true; setView(viewFromUrl(segment, q)); }
    }
    const onPop = () => {
      const path = window.location.pathname;
      const marker = `${BASE}/english-workbench`;
      const seg = path.startsWith(marker) ? path.slice(marker.length).replace(/^\/+|\/+$/g, "") : "";
      fromPopRef.current = true;
      setView(viewFromUrl(seg, window.location.search));
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [segment]);
  useEffect(() => {
    if (fromPopRef.current) { fromPopRef.current = false; return; }
    if (typeof window === "undefined") return;
    const { pathname, search } = viewToUrl(view);
    const target = `${BASE}${pathname}${search}`;
    const current = `${window.location.pathname}${window.location.search}`;
    if (current !== target) window.history.pushState({}, "", target);
  }, [view]);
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

  /* 统一返回给各视图组件使用（视图组件只消费状态与操作） */
  return {
    store, setStore, wrong, setWrong, ready, setReady,
    view, setView,
    levels, setLevels, game, setGame,
    gameCfg, setGameCfg, doubleActive, setDoubleActive, shopMsg, setShopMsg,
    battleCfg, setBattleCfg, battle, setBattle, battleMsg, setBattleMsg,
    battleAns, setBattleAns, battleFeedback, setBattleFeedback, battleRevealed, setBattleRevealed,
    openStage, setOpenStage, openGroup, setOpenGroup,
    openToolGroup, setOpenToolGroup, syncState, setSyncState,
    coach, setCoach,
    test, setTest, testOrder, setTestOrder, countdown, setCountdown,
    dictationStep, setDictationStep, dictationResults, setDictationResults, dictationDone, setDictationDone,
    answers, setAnswers, optionSets, setOptionSets, blanks, setBlanks, graded, setGraded,
    quizCfg, setQuizCfg, quiz, setQuiz, quizAnswers, setQuizAnswers, quizGraded, setQuizGraded,
    currentMat, findUnit, currentUnit, gameWords, testUnit, shuffledModes, ordered, mobileViewValue,
    toggleStage, toggleGroup, setPass, recordAnswer, toggleItem, resetUnit,
    openCoach, coachAdvance, coachRestart, finishLevel,
    startBattle, answerBattleQuestion, speak,
    openTest, closeTest, gradeTest, submitDictationOne,
    generateQuiz, submitQuiz, removeWrong, clearWrong, clearAllWrong, changeMobileView,
    muted, borderC, panelBg, passedBg, okColor, badColor,
    section, itemRow, passBadge, passCheck, ansLine, statCard,
    matNavBtn, navHeader, toolGroups, toolActive,
  };
}

export type Workbench = ReturnType<typeof useWorkbench>;

/** 视图组件通过 context 获取状态与操作，避免层层透传大量 props */
export const WorkbenchContext = createContext<Workbench | null>(null);

export function useWorkbenchCtx(): Workbench {
  const ctx = useContext(WorkbenchContext);
  if (!ctx) throw new Error("WorkbenchContext 缺少 Provider");
  return ctx;
}
