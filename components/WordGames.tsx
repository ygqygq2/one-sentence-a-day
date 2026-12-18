"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Box, Button, Flex, Heading, Progress, SimpleGrid, Text } from "@chakra-ui/react";
import type { VocabItem } from "@/lib/english-materials";
import CatchRoom from "@/components/CatchRoom";
import { STUDY_SYNC_URL } from "@/lib/study-sync";

export type GameKind = "match" | "chain" | "rush" | "catch";

export const GAME_INFO: Record<GameKind, { name: string; icon: string; desc: string }> = {
  match: { name: "单词消消乐", icon: "🃏", desc: "翻牌配对英文与中文，步数越少得分越高" },
  chain: { name: "单词接龙", icon: "🔗", desc: "按上一个词的尾字母接下一个词，连对越多分越高" },
  rush: { name: "限时抢答", icon: "⚡", desc: "60 秒快答，看中文、看英文、听发音混合出题" },
  catch: { name: "单词抓人", icon: "🗺️", desc: "真人联机房间，2 抓人者 vs 8 逃生者，60 秒选词抓人或闪避" },
};

type CommonProps = {
  words: VocabItem[];
  speak: (text: string, btn?: HTMLElement, times?: number) => void;
  onFinish: (points: number, correct: number, total: number) => void;
  onExit: () => void;
};

const muted = { base: "gray.600", _dark: "gray.400" } as const;
const borderC = { base: "gray.200", _dark: "gray.700" } as const;
const panelBg = { base: "white", _dark: "gray.900" } as const;

function shuffle<T>(list: T[]): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function Result({
  icon, title, points, correct, total, onAgain, onExit,
}: {
  icon: string; title: string; points: number; correct: number; total: number;
  onAgain: () => void; onExit: () => void;
}) {
  return (
    <Box mt={5} px={5} py={{ base: 8, sm: 12 }} borderWidth="1px" borderColor={borderC} borderRadius="2xl" bg={panelBg} shadow="sm" textAlign="center">
      <Text fontSize="4xl" lineHeight="1">{icon}</Text>
      <Heading size={{ base: "lg", sm: "xl" }} mt={3}>{title} 完成</Heading>
      <Text fontSize="3xl" fontWeight="bold" color="orange.500" mt={4}>+{points} 积分</Text>
      <Text color={muted} mt={2}>答对 {correct} / {total}</Text>
      <Flex gap={3} mt={6} justifyContent="center" wrap="wrap">
        <Button colorPalette="teal" onClick={onAgain}>🔁 再玩一次</Button>
        <Button variant="outline" onClick={onExit}>返回游戏中心</Button>
      </Flex>
    </Box>
  );
}

function useOnceFinish(onFinish: CommonProps["onFinish"]) {
  const ref = useRef(onFinish);
  ref.current = onFinish;
  const sent = useRef(false);
  const fire = (points: number, correct: number, total: number) => {
    if (sent.current) return;
    sent.current = true;
    ref.current(points, correct, total);
  };
  const reset = () => { sent.current = false; };
  return { fire, reset };
}

/* ============ 消消乐 ============ */
function MatchGame({ words, onFinish, onExit }: CommonProps) {
  const [round, setRound] = useState(0);
  const pairs = useMemo(
    () => shuffle(words).slice(0, 6).map((w, id) => ({ id, en: w.en, zh: w.zh })),
    [words, round],
  );
  const cards = useMemo(
    () => shuffle(pairs.flatMap((w) => [
      { id: w.id, text: w.en, side: "en" },
      { id: w.id, text: w.zh, side: "zh" },
    ])),
    [pairs],
  );
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const done = matched.length === cards.length && cards.length > 0;
  const { fire, reset } = useOnceFinish(onFinish);

  useEffect(() => {
    if (done) return;
    const t = setInterval(() => setSeconds((v) => v + 1), 1000);
    return () => clearInterval(t);
  }, [done]);
  useEffect(() => {
    if (done) fire(Math.max(10, 100 - moves * 3 - seconds), pairs.length, pairs.length);
  }, [done]);

  const click = (i: number) => {
    if (done || open.includes(i) || matched.includes(i) || open.length >= 2) return;
    if (open.length === 0) { setOpen([i]); return; }
    setOpen([...open, i]);
    setMoves((v) => v + 1);
    const a = cards[open[0]];
    const b = cards[i];
    if (a.id === b.id && a.side !== b.side) {
      setTimeout(() => { setMatched((m) => [...m, open[0], i]); setOpen([]); }, 350);
    } else {
      setTimeout(() => setOpen([]), 700);
    }
  };

  if (done) return <Result icon="🃏" title="单词消消乐" points={Math.max(10, 100 - moves * 3 - seconds)} correct={pairs.length} total={pairs.length} onAgain={() => { reset(); setOpen([]); setMatched([]); setMoves(0); setSeconds(0); setRound((v) => v + 1); }} onExit={onExit} />;

  return (
    <>
      <Flex justifyContent="space-between" mt={2} fontSize="sm" color={muted}>
        <Text>已配对 {matched.length / 2} / {pairs.length} 对</Text>
        <Text>步数 {moves} ｜ ⏱ {seconds} s</Text>
      </Flex>
      <Progress.Root value={cards.length ? (matched.length / cards.length) * 100 : 0} size="xs" colorPalette="teal" mt={1.5}>
        <Progress.Track flex="1"><Progress.Range /></Progress.Track>
      </Progress.Root>
      <SimpleGrid columns={{ base: 3, sm: 4 }} gap={2} mt={4}>
        {cards.map((c, i) => (
          <Button
            key={i}
            h={{ base: "68px", sm: "80px" }}
            whiteSpace="normal"
            px={1}
            size="sm"
            colorPalette={matched.includes(i) ? "green" : "teal"}
            variant={matched.includes(i) ? "subtle" : open.includes(i) ? "solid" : "outline"}
            onClick={() => click(i)}
          >
            {matched.includes(i) || open.includes(i) ? c.text : "❓"}
          </Button>
        ))}
      </SimpleGrid>
      <Text fontSize="xs" color={muted} mt={4}>翻开两张卡，英文和对应中文配对成功就消除。</Text>
    </>
  );
}

/* ============ 单词接龙 ============ */
type ChainStep = { target: VocabItem; required: string; note?: string };
function buildChain(words: VocabItem[], n: number): ChainStep[] {
  if (!words.length) return [];
  const byFirst = new Map<string, VocabItem[]>();
  words.forEach((w) => {
    const k = w.en.charAt(0).toLowerCase();
    byFirst.set(k, [...(byFirst.get(k) || []), w]);
  });
  const steps: ChainStep[] = [];
  let cur = shuffle(words)[0];
  for (let i = 0; i < n; i++) {
    const required = cur.en.trim().slice(-1).toLowerCase();
    const pool = shuffle(byFirst.get(required) || []).find((w) => w.en !== cur.en);
    if (pool) {
      steps.push({ target: pool, required });
      cur = pool;
    } else {
      const fresh = shuffle(words)[0];
      steps.push({ target: fresh, required: fresh.en.charAt(0).toLowerCase(), note: `没有以 ${required.toUpperCase()} 开头的词，换个新词` });
      cur = fresh;
    }
  }
  return steps;
}

function ChainGame({ words, onFinish, onExit }: CommonProps) {
  const [round, setRound] = useState(0);
  const steps = useMemo(() => buildChain(words, 6), [words, round]);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [picked, setPicked] = useState("");
  const [done, setDone] = useState(false);
  const { fire, reset } = useOnceFinish(onFinish);

  const step = steps[idx];
  const options = useMemo(() => {
    if (!step) return [];
    const others = shuffle(words.filter((w) => w.en !== step.target.en && w.en.charAt(0).toLowerCase() !== step.required)).slice(0, 3).map((w) => w.en);
    return shuffle([step.target.en, ...others]);
  }, [step, words]);

  useEffect(() => {
    if (done) fire(score, correct, steps.length);
  }, [done]);

  const answer = (opt: string) => {
    if (picked) return;
    setPicked(opt);
    const ok = opt === step.target.en;
    if (ok) {
      setScore((v) => v + 10 + Math.min(combo, 5) * 2);
      setCombo((v) => v + 1);
      setCorrect((v) => v + 1);
    } else setCombo(0);
  };

  const next = () => {
    if (idx + 1 >= steps.length) { setDone(true); return; }
    setIdx(idx + 1);
    setPicked("");
  };

  if (!steps.length) return <Text mt={5} color={muted}>该范围词量不足，换一个教材或单元再来。</Text>;
  if (done) return <Result icon="🔗" title="单词接龙" points={score} correct={correct} total={steps.length} onAgain={() => { reset(); setIdx(0); setScore(0); setCombo(0); setCorrect(0); setPicked(""); setDone(false); setRound((v) => v + 1); }} onExit={onExit} />;

  return (
    <>
      <Flex justifyContent="space-between" mt={2} fontSize="sm" color={muted}>
        <Text>第 {idx + 1} / {steps.length} 环</Text>
        <Text>连对 {combo} ｜ 得分 {score}</Text>
      </Flex>
      <Box mt={4} p={5} borderWidth="1px" borderColor={borderC} borderRadius="2xl" bg={panelBg} textAlign="center">
        {step.note && <Text fontSize="xs" color="orange.500" mb={2}>{step.note}</Text>}
        <Text fontSize="sm" color={muted}>下一个单词要以 <b>{step.required.toUpperCase()}</b> 开头</Text>
        <Text fontSize={{ base: "xl", sm: "2xl" }} fontWeight="bold" mt={2}>意思是「{step.target.zh}」的是？</Text>
        <SimpleGrid columns={{ base: 1, sm: 2 }} gap={2} mt={5}>
          {options.map((opt, i) => (
            <Button
              key={i}
              size="lg"
              h="auto"
              py={3}
              whiteSpace="normal"
              variant={picked ? (opt === step.target.en ? "solid" : opt === picked ? "surface" : "outline") : "outline"}
              colorPalette={picked && opt === step.target.en ? "green" : picked && opt === picked ? "red" : "gray"}
              disabled={!!picked}
              onClick={() => answer(opt)}
            >
              {opt}
            </Button>
          ))}
        </SimpleGrid>
        {picked && (
          <Box mt={4}>
            <Text fontWeight="bold" color={picked === step.target.en ? "green.500" : "red.500"}>
              {picked === step.target.en ? "✅ 接上了！" : `❌ 正确答案：${step.target.en}`}
            </Text>
            <Button size="sm" colorPalette="teal" mt={2} onClick={next}>
              {idx + 1 < steps.length ? "下一环 →" : "查看成绩 →"}
            </Button>
          </Box>
        )}
      </Box>
    </>
  );
}

/* ============ 限时抢答 ============ */
type RushQ = { prompt: string; answer: string; options: string[]; speak?: string; type: string };
function makeRushQ(words: VocabItem[]): RushQ {
  const w = shuffle(words)[0];
  const type = ["zh", "en", "listen"][Math.floor(Math.random() * 3)];
  const enPool = words.map((x) => x.en);
  const zhPool = words.map((x) => `${x.pos} ${x.zh}`.trim());
  const pick4 = (correct: string, pool: string[]) => shuffle([correct, ...shuffle(pool.filter((x) => x !== correct)).slice(0, 3)]);
  if (type === "en") return { prompt: w.en, answer: `${w.pos} ${w.zh}`.trim(), options: pick4(`${w.pos} ${w.zh}`.trim(), zhPool), type: "看英选中" };
  if (type === "listen") return { prompt: "🔊 听发音，选出单词", answer: w.en, options: pick4(w.en, enPool), speak: w.en, type: "听音选词" };
  return { prompt: `${w.pos} ${w.zh}`.trim(), answer: w.en, options: pick4(w.en, enPool), type: "看中拼英" };
}

function RushGame({ words, speak, onFinish, onExit }: CommonProps) {
  const [left, setLeft] = useState(60);
  const [q, setQ] = useState<RushQ | null>(null);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [total, setTotal] = useState(0);
  const [picked, setPicked] = useState("");
  const [done, setDone] = useState(false);
  const { fire, reset } = useOnceFinish(onFinish);

  useEffect(() => { if (!q) setQ(makeRushQ(words)); }, []);
  useEffect(() => { if (q?.speak) speak(q.speak, undefined, 3); }, [q]);
  useEffect(() => {
    if (done) return;
    const t = setInterval(() => setLeft((v) => v - 1), 1000);
    return () => clearInterval(t);
  }, [done]);
  useEffect(() => { if (left <= 0 && !done) setDone(true); }, [left, done]);
  useEffect(() => { if (done) fire(score, correct, total); }, [done]);
  useEffect(() => {
    if (!picked) return;
    const t = setTimeout(() => {
      setPicked("");
      setQ(makeRushQ(words));
    }, 500);
    return () => clearTimeout(t);
  }, [picked]);

  const answer = (opt: string) => {
    if (picked || !q) return;
    setPicked(opt);
    setTotal((v) => v + 1);
    if (opt === q.answer) {
      setScore((v) => v + 10 + Math.min(combo, 5) * 2);
      setCombo((v) => v + 1);
      setCorrect((v) => v + 1);
    } else setCombo(0);
  };

  if (done) return <Result icon="⚡" title="限时抢答" points={score} correct={correct} total={total} onAgain={() => { reset(); setLeft(60); setScore(0); setCombo(0); setCorrect(0); setTotal(0); setPicked(""); setQ(makeRushQ(words)); setDone(false); }} onExit={onExit} />;
  if (!q) return null;

  return (
    <>
      <Flex justifyContent="space-between" mt={2} fontSize="sm">
        <Text color={left <= 10 ? "red.500" : muted} fontWeight="bold">⏱ 剩余 {left} 秒</Text>
        <Text color={muted}>得分 {score} ｜ 连对 {combo}</Text>
      </Flex>
      <Progress.Root value={(left / 60) * 100} size="xs" colorPalette={left <= 10 ? "red" : "teal"} mt={1.5}>
        <Progress.Track flex="1"><Progress.Range /></Progress.Track>
      </Progress.Root>
      <Box mt={4} p={5} borderWidth="1px" borderColor={borderC} borderRadius="2xl" bg={panelBg} textAlign="center">
        <Text fontSize="xs" color={muted}>{q.type}</Text>
        <Text fontSize={{ base: "xl", sm: "2xl" }} fontWeight="bold" mt={2} minH="70px">{q.prompt}</Text>
        {q.speak && <Button size="xs" variant="outline" mt={1} onClick={() => speak(q.speak!)}>🔊 再听一遍</Button>}
        <SimpleGrid columns={{ base: 1, sm: 2 }} gap={2} mt={4}>
          {q.options.map((opt, i) => (
            <Button
              key={i}
              size="md"
              h="auto"
              py={2.5}
              whiteSpace="normal"
              variant={picked ? (opt === q.answer ? "solid" : opt === picked ? "surface" : "outline") : "outline"}
              colorPalette={picked && opt === q.answer ? "green" : picked && opt === picked ? "red" : "gray"}
              disabled={!!picked}
              onClick={() => answer(opt)}
            >
              {opt}
            </Button>
          ))}
        </SimpleGrid>
        {picked && (
          <Text mt={3} fontWeight="bold" color={picked === q.answer ? "green.500" : "red.500"}>
            {picked === q.answer ? "✅ 答对了！" : `❌ 正确答案：${q.answer}`}
          </Text>
        )}
      </Box>
    </>
  );
}

/* ============ 单词抓人（彩色地图：2 抓人者 + 8 逃生者） ============ */
const CATCH_PLAYERS = 10;
const CATCH_SECONDS = 60;
const AI_PLAYERS = [
  { name: "小智", avatar: "🧠" },
  { name: "小飞", avatar: "🏃" },
  { name: "小虎", avatar: "🐯" },
  { name: "小兔", avatar: "🐰" },
  { name: "小熊", avatar: "🐻" },
  { name: "小鹰", avatar: "🦅" },
  { name: "小鹿", avatar: "🦌" },
  { name: "小狐", avatar: "🦊" },
  { name: "小鲸", avatar: "🐳" },
];
const catchPerson = (id: number) => (id === 0 ? { name: "你", avatar: "🙋" } : AI_PLAYERS[id - 1]);

type CatchRole = "catcher" | "evader";
type CatchUnit = { id: number; name: string; avatar: string; role: CatchRole; word: string; hint: string; caught: boolean };
type CatchRace = { start: number; limit: number };

function CatchGame({ words, onFinish, onExit }: CommonProps) {
  const [seed, setSeed] = useState(0);
  const [players, setPlayers] = useState<CatchUnit[]>([]);
  const [targetId, setTargetId] = useState(-1);
  const [race, setRace] = useState<CatchRace>({ start: 0, limit: 0 });
  const [phase, setPhase] = useState<"playing" | "feedback">("playing");
  const [feedback, setFeedback] = useState("");
  const [score, setScore] = useState(0);
  const [caught, setCaught] = useState(0);
  const [dodges, setDodges] = useState(0);
  const [myCaught, setMyCaught] = useState(false);
  const [left, setLeft] = useState(CATCH_SECONDS);
  const [startAt, setStartAt] = useState(0);
  const [nowTick, setNowTick] = useState(0);
  const [done, setDone] = useState(false);
  const { fire, reset } = useOnceFinish(onFinish);

  const me = players[0];
  const myRole: CatchRole = me?.role || "evader";
  const target = players[targetId];
  const activeEvaders = players.filter((p) => p.role === "evader" && !p.caught);

  /* 开局：10 个角色各持一词，随机 2 名抓人者、8 名逃生者 */
  useEffect(() => {
    if (words.length < CATCH_PLAYERS) return;
    const deck = shuffle(words).slice(0, CATCH_PLAYERS);
    const catchers = new Set(shuffle(Array.from({ length: CATCH_PLAYERS }, (_, i) => i)).slice(0, 2));
    const list: CatchUnit[] = deck.map((w, i) => ({
      id: i,
      ...catchPerson(i),
      role: catchers.has(i) ? "catcher" : "evader",
      word: w.en,
      hint: `${w.pos} ${w.zh}`.trim(),
      caught: false,
    }));
    setPlayers(list);
    setScore(0); setCaught(0); setDodges(0); setMyCaught(false);
    setLeft(CATCH_SECONDS); setStartAt(Date.now()); setNowTick(Date.now());
    setFeedback(""); setPhase("playing"); setDone(false);
    const evaders = list.filter((p) => p.role === "evader");
    const t = evaders[Math.floor(Math.random() * evaders.length)];
    setTargetId(t.id);
    setRace({ start: Date.now(), limit: 4200 });
  }, [seed, words]);

  /* 60 秒倒计时：逃生者到时未被抓住即算逃脱 */
  useEffect(() => {
    if (done || !startAt) return;
    const t = setInterval(() => {
      const at = Date.now();
      setNowTick(at);
      const s = Math.max(0, CATCH_SECONDS - Math.floor((at - startAt) / 1000));
      setLeft(s);
      if (s === 0) setDone(true);
    }, 250);
    return () => clearInterval(t);
  }, [startAt, done]);

  /* AI 抓人者会抢先抓当前目标 */
  useEffect(() => {
    if (done || phase !== "playing" || !race.limit || !target) return;
    const remain = Math.max(0, race.limit - (Date.now() - race.start));
    const t = setTimeout(() => {
      setPlayers((prev) => prev.map((p) => (p.id === targetId ? { ...p, caught: true } : p)));
      setCaught((v) => v + 1);
      if (targetId === 0) { setMyCaught(true); setFeedback("💥 你被 AI 抓人者抓住了！"); }
      else setFeedback(`🏃 AI 抓人者抓到了 ${target.name}（${target.word}）`);
      setPhase("feedback");
    }, remain);
    return () => clearTimeout(t);
  }, [race, phase, done, targetId]);

  /* 结算后进入下一个目标；逃生者全部被抓或时间到则结束 */
  useEffect(() => {
    if (phase !== "feedback" || done || !startAt) return;
    const t = setTimeout(() => {
      const rest = players.filter((p) => p.role === "evader" && !p.caught && p.id !== targetId);
      if (!rest.length || Date.now() - startAt >= CATCH_SECONDS * 1000) { setDone(true); return; }
      const nx = rest[Math.floor(Math.random() * rest.length)];
      setTargetId(nx.id);
      setRace({ start: Date.now(), limit: Math.max(2600, 4200 - (CATCH_SECONDS - left) * 20) });
      setFeedback("");
      setPhase("playing");
    }, 900);
    return () => clearTimeout(t);
  }, [phase, done, players, targetId, startAt, left]);

  useEffect(() => { if (done) fire(Math.max(10, score), caught, 8); }, [done]);

  const pick = (id: number) => {
    if (phase !== "playing" || done || !target || myCaught) return;
    if (id === targetId) {
      if (myRole === "catcher") {
        setPlayers((prev) => prev.map((p) => (p.id === id ? { ...p, caught: true } : p)));
        setCaught((v) => v + 1);
        setScore((v) => v + 15);
        setFeedback(`✅ 抓到了 ${target.name}（${target.word}）！+15`);
      } else if (id === 0) {
        setDodges((v) => v + 1);
        setScore((v) => v + 10);
        setFeedback(`🛡 选对 ${target.word}，闪避成功！+10`);
      } else {
        setScore((v) => v + 5);
        setFeedback(`✅ 选对了，干扰抓人者，${target.name} 暂时安全！+5`);
      }
    } else {
      setPlayers((prev) => prev.map((p) => (p.id === targetId ? { ...p, caught: true } : p)));
      setCaught((v) => v + 1);
      if (targetId === 0) setMyCaught(true);
      setScore((v) => Math.max(0, v - 3));
      setFeedback(targetId === 0 ? "❌ 选错了，你被抓到了！" : `❌ 选错了，AI 抓人者抓到了 ${target.name}（${target.word}）`);
    }
    setPhase("feedback");
  };

  if (words.length < CATCH_PLAYERS) return <Text mt={5} color={muted}>这个范围不足 10 个单词，换一本教材或选择「全部单元」再来抓人。</Text>;

  if (done) {
    const escaped = 8 - caught;
    return (
      <Box mt={5} px={5} py={{ base: 8, sm: 12 }} borderWidth="1px" borderColor={borderC} borderRadius="2xl" bg={panelBg} shadow="sm" textAlign="center">
        <Text fontSize="4xl" lineHeight="1">🗺️</Text>
        <Heading size={{ base: "lg", sm: "xl" }} mt={3}>单词抓人 结束</Heading>
        <Text color={muted} mt={2}>你的身份：{myRole === "catcher" ? "👹 抓人者" : "🏃 逃生者"} ｜ 得分 {score} ｜ 闪避 {dodges} 次</Text>
        <Text fontSize="xl" fontWeight="bold" mt={3} color={escaped > 0 ? "green.500" : "red.500"}>
          {escaped > 0 ? `🏃 逃生方获胜：${escaped} 名逃生者成功逃脱` : "👹 抓人方获胜：8 名逃生者全部落网"}
        </Text>
        <Text color={muted} mt={1}>抓住 {caught} / 8 ｜ 逃脱 {escaped} / 8</Text>
        <Text fontSize="3xl" fontWeight="bold" color="orange.500" mt={3}>+{Math.max(10, score)} 积分</Text>
        <Flex gap={3} mt={6} justifyContent="center" wrap="wrap">
          <Button colorPalette="teal" onClick={() => { reset(); setSeed((v) => v + 1); }}>🔁 再玩一次（重抽身份）</Button>
          <Button variant="outline" onClick={onExit}>返回游戏中心</Button>
        </Flex>
      </Box>
    );
  }

  const remainMs = Math.max(0, race.limit - (nowTick - race.start));
  const tip = myCaught
    ? "你已被抓住，观战到本局结束。"
    : myRole === "catcher"
      ? "你是抓人者：选对单词立刻抓到目标逃生者。"
      : targetId === 0
        ? "抓人者锁定了你！选对单词即可闪避。"
        : "你是逃生者：选对目标单词可干扰抓人者，选错队友会被抓。";

  return (
    <>
      <Flex justifyContent="space-between" mt={2} fontSize="sm" color={muted}>
        <Text fontWeight="bold">身份：{myRole === "catcher" ? "👹 抓人者" : "🏃 逃生者"}</Text>
        <Text color={left <= 10 ? "red.500" : muted}>⏱ {left} s ｜ 抓住 {caught} / 8 ｜ 得分 {score}</Text>
      </Flex>
      <Progress.Root value={(left / CATCH_SECONDS) * 100} size="xs" colorPalette={left <= 10 ? "red" : "teal"} mt={1.5}>
        <Progress.Track flex="1"><Progress.Range /></Progress.Track>
      </Progress.Root>
      <Box mt={4} p={4} borderRadius="2xl" bg="linear-gradient(135deg,#dbeafe 0%,#dcfce7 45%,#fef3c7 100%)" _dark={{ bg: "linear-gradient(135deg,#1e3a5f 0%,#14532d 50%,#78350f 100%)" }} borderWidth="1px" borderColor={borderC}>
        <Flex justifyContent="space-between" fontSize="xs" color={muted} mb={2}>
          <Text>🗺️ 彩色地图 · 2 名抓人者 / 8 名逃生者</Text>
          <Text>目标 {(remainMs / 1000).toFixed(1)} s 后会被抓</Text>
        </Flex>
        <SimpleGrid columns={{ base: 2, sm: 5 }} gap={2}>
          {players.map((p) => {
            const isTarget = p.id === targetId && p.role === "evader" && !p.caught;
            const bg = p.caught
              ? "linear-gradient(135deg,#9ca3af,#4b5563)"
              : p.role === "catcher"
                ? "linear-gradient(135deg,#fecaca,#ef4444)"
                : "linear-gradient(135deg,#bfdbfe,#22c55e)";
            return (
              <Box
                key={p.id}
                as="button"
                p={2}
                borderRadius="lg"
                textAlign="center"
                color="gray.900"
                bg={bg}
                borderWidth={isTarget ? "3px" : "1px"}
                borderColor={isTarget ? "orange.500" : "whiteAlpha.700"}
                opacity={p.caught ? 0.55 : 1}
                cursor={phase !== "playing" || myCaught ? "not-allowed" : "pointer"}
                onClick={() => pick(p.id)}
              >
                <Text fontSize="xl" lineHeight="1">{p.caught ? "❌" : p.role === "catcher" ? "👹" : "🏃"}{p.avatar}</Text>
                <Text fontSize="xs" fontWeight="bold">{p.name}</Text>
                <Text fontSize="sm" fontWeight="bold" mt={1}>{p.word}</Text>
                <Text fontSize="xs">{p.caught ? "已被抓" : p.role === "catcher" ? "抓人者" : isTarget ? "🎯 目标" : "逃生者"}</Text>
              </Box>
            );
          })}
        </SimpleGrid>
      </Box>
      <Box mt={4} p={4} borderWidth="1px" borderColor={borderC} borderRadius="2xl" bg={panelBg} textAlign="center">
        <Text fontSize="xs" color={muted}>{tip}</Text>
        <Text fontSize={{ base: "lg", sm: "xl" }} fontWeight="bold" my={2} minH="30px">{target?.hint || ""}</Text>
        {feedback ? (
          <Text fontWeight="bold" color={feedback.startsWith("✅") || feedback.startsWith("🛡") ? "green.500" : "red.500"}>{feedback}</Text>
        ) : activeEvaders.length === 0 ? (
          <Text color={muted}>本局结束</Text>
        ) : null}
      </Box>
    </>
  );
}

export default function WordGames({ kind, ...props }: CommonProps & { kind: GameKind }) {
  if (kind === "match") return <MatchGame {...props} />;
  if (kind === "chain") return <ChainGame {...props} />;
  if (kind === "catch") return STUDY_SYNC_URL ? <CatchRoom {...props} /> : <CatchGame {...props} />;
  return <RushGame {...props} />;
}
