"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Box, Button, Flex, Heading, Progress, SimpleGrid, Text } from "@chakra-ui/react";
import type { VocabItem } from "@/lib/english-materials";

export type GameKind = "match" | "chain" | "rush";

export const GAME_INFO: Record<GameKind, { name: string; icon: string; desc: string }> = {
  match: { name: "单词消消乐", icon: "🃏", desc: "翻牌配对英文与中文，步数越少得分越高" },
  chain: { name: "单词接龙", icon: "🔗", desc: "按上一个词的尾字母接下一个词，连对越多分越高" },
  rush: { name: "限时抢答", icon: "⚡", desc: "60 秒快答，看中文、看英文、听发音混合出题" },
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

export default function WordGames({ kind, ...props }: CommonProps & { kind: GameKind }) {
  if (kind === "match") return <MatchGame {...props} />;
  if (kind === "chain") return <ChainGame {...props} />;
  return <RushGame {...props} />;
}
