"use client";

import { useEffect, useRef, useState } from "react";
import {
  Badge,
  Box,
  Button,
  Flex,
  Heading,
  Input,
  Progress,
  SimpleGrid,
  Text,
} from "@chakra-ui/react";
import type { Material, Unit } from "@/lib/english-materials";
import {
  LEVELS,
  isUnlocked,
  levelInfo,
  makeQuestions,
  pointsOf,
  starsOf,
  type LevelStore,
  type Question,
} from "@/lib/english-levels";

type Props = {
  material: Material;
  unit: Unit;
  levels: LevelStore;
  activeLevel: number | null;
  onStart: (id: number) => void;
  onBackToMap: () => void;
  onExit: () => void;
  onFinish: (id: number, correct: number, total: number, questions: Question[], results: boolean[], skipped: number) => void;
  speak: (text: string, btn?: HTMLElement, times?: number) => void;
  hintCards: number;
  skipCards: number;
  pointsMultiplier?: number;
  onUseHint: () => void;
  onUseSkip: () => void;
};

const muted = { base: "gray.600", _dark: "gray.400" } as const;
const borderC = { base: "gray.200", _dark: "gray.700" } as const;
const panelBg = { base: "white", _dark: "gray.900" } as const;

function Stars({ n }: { n: number }) {
  return (
    <Text fontSize="sm" letterSpacing="1px" aria-label={`${n} 星`}>
      {"★".repeat(n)}{"☆".repeat(3 - n)}
    </Text>
  );
}

export default function EnglishLevels({
  material,
  unit,
  levels,
  activeLevel,
  onStart,
  onBackToMap,
  onExit,
  onFinish,
  speak,
  hintCards,
  skipCards,
  pointsMultiplier = 1,
  onUseHint,
  onUseSkip,
}: Props) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [idx, setIdx] = useState(0);
  const [chosen, setChosen] = useState<Record<number, string>>({});
  const [typed, setTyped] = useState("");
  const [feedback, setFeedback] = useState<{ ok: boolean; answer: string } | null>(null);
  const [results, setResults] = useState<boolean[]>([]);
  const [skipped, setSkipped] = useState(0);
  const [finishMultiplier, setFinishMultiplier] = useState(1);
  const [hintRevealed, setHintRevealed] = useState(false);
  const [left, setLeft] = useState(20);
  const [done, setDone] = useState(false);
  const sentRef = useRef(false);

  const lv = activeLevel === null ? null : levelInfo(unit, activeLevel);
  const q = questions[idx];

  useEffect(() => {
    if (activeLevel === null) return;
    setQuestions(makeQuestions(unit, activeLevel));
    setIdx(0);
    setChosen({});
    setTyped("");
    setFeedback(null);
    setResults([]);
    setSkipped(0);
    setFinishMultiplier(1);
    setHintRevealed(false);
    setLeft(levelInfo(unit, activeLevel).seconds);
    setDone(false);
    sentRef.current = false;
  }, [activeLevel, unit.id]);

  useEffect(() => {
    // 听音关自动朗读，默认重复 3 次；依赖 questions 以便进入关卡时第一题也能朗读
    if (q?.speak) speak(q.speak, undefined, 3);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questions, idx]);

  const submitRef = useRef<(answer: string | null) => void>(() => {});
  submitRef.current = (answer: string | null) => {
    if (!q || feedback) return;
    const ans = (answer ?? "").trim().toLowerCase().replace(/\s+/g, " ");
    const ok = ans !== "" && ans === q.answer.trim().toLowerCase().replace(/\s+/g, " ");
    setFeedback({ ok, answer: q.answer });
    setResults((prev) => [...prev, ok]);
    if (answer !== null) setChosen((prev) => ({ ...prev, [idx]: answer }));
  };

  useEffect(() => {
    if (activeLevel === null || done || feedback || !q) return;
    if (left <= 0) {
      submitRef.current(null);
      return;
    }
    const t = setTimeout(() => setLeft((v) => v - 1), 1000);
    return () => clearTimeout(t);
  }, [left, activeLevel, done, feedback, q]);

  const finishRef = useRef<() => void>(() => {});
  finishRef.current = () => {
    if (activeLevel === null || sentRef.current) return;
    sentRef.current = true;
    setFinishMultiplier(pointsMultiplier);
    const correct = results.filter(Boolean).length;
    onFinish(activeLevel, correct, questions.length, questions, results, skipped);
  };
  useEffect(() => {
    if (done) finishRef.current();
  }, [done]);

  const next = () => {
    if (idx + 1 < questions.length) {
      setIdx(idx + 1);
      setTyped("");
      setFeedback(null);
      setHintRevealed(false);
      setLeft(lv?.seconds ?? 20);
    } else {
      setDone(true);
    }
  };

  /* ---------------- 关卡地图 ---------------- */
  if (activeLevel === null || !lv) {
    const box = levels[material.id]?.[unit.id] || {};
    return (
      <>
        <Button size="sm" variant="ghost" onClick={onExit}>← 返回单元详情</Button>
        <Heading size={{ base: "lg", sm: "xl" }} mt={1}>🎮 英语闯关 · {unit.title}</Heading>
        <Text fontSize="sm" color={muted} mt={1}>
          四关逐级解锁，答对越多星越多；同一关可反复挑战，取最高星级。
        </Text>
        <SimpleGrid columns={{ base: 1, sm: 2, xl: 4 }} gap={4} mt={5}>
          {LEVELS.map((item) => {
            const rec = box[String(item.id)];
            const stars = rec?.stars || 0;
            const info = levelInfo(unit, item.id);
            const unlocked = isUnlocked(levels, material.id, unit.id, item.id);
            return (
              <Box
                key={item.id}
                borderWidth="1px"
                borderColor={borderC}
                borderRadius="2xl"
                bg={panelBg}
                shadow="sm"
                p={5}
                textAlign="center"
                opacity={unlocked ? 1 : 0.55}
              >
                <Text fontSize="3xl" lineHeight="1">{unlocked ? info.icon : "🔒"}</Text>
                <Heading size="md" mt={2}>第 {item.id + 1} 关 · {info.name}</Heading>
                <Text fontSize="xs" color={muted} mt={1}>{info.desc}</Text>
                <Box mt={3}>
                  {unlocked ? <Stars n={stars} /> : <Text fontSize="xs" color={muted}>先通过上一关解锁</Text>}
                </Box>
                {rec && unlocked && (
                  <Text fontSize="11px" color={muted} mt={1}>最好成绩 {rec.best} 题</Text>
                )}
                <Button
                  mt={4}
                  w="full"
                  size="sm"
                  colorPalette={unlocked ? "teal" : "gray"}
                  variant={unlocked ? "solid" : "outline"}
                  disabled={!unlocked}
                  onClick={() => onStart(item.id)}
                >
                  {stars > 0 ? "再挑战" : "开始闯关"}
                </Button>
              </Box>
            );
          })}
        </SimpleGrid>
      </>
    );
  }

  /* ---------------- 结算 ---------------- */
  if (done) {
    const correct = Math.max(0, results.filter(Boolean).length - skipped);
    const stars = starsOf(correct, questions.length);
    return (
      <>
        <Button size="sm" variant="ghost" onClick={onBackToMap}>← 返回关卡地图</Button>
        <Box
          mt={5}
          px={5}
          py={{ base: 8, sm: 12 }}
          borderWidth="1px"
          borderColor={borderC}
          borderRadius="2xl"
          bg={panelBg}
          shadow="sm"
          textAlign="center"
        >
          <Text fontSize="4xl" lineHeight="1">{lv.icon}</Text>
          <Heading size={{ base: "lg", sm: "xl" }} mt={3}>第 {lv.id + 1} 关 · {lv.name}</Heading>
          <Text fontSize="2xl" mt={4} letterSpacing="4px" color="orange.400">
            {"★".repeat(stars)}{"☆".repeat(3 - stars)}
          </Text>
          <Text mt={3} color={muted}>
            答对 <b>{correct}</b> / {questions.length} 题 ｜ 获得 <b>{pointsOf(correct, stars) * finishMultiplier}</b> 积分
            {finishMultiplier > 1 && " ⚡ 双倍卡已生效"}
            {skipped > 0 && ` ｜ 免答跳过 ${skipped} 题（不计分）`}
          </Text>
          <Flex gap={3} mt={6} justifyContent="center" wrap="wrap">
            <Button colorPalette="teal" onClick={() => onStart(lv.id)}>🔁 再挑战一次</Button>
            <Button variant="outline" onClick={onBackToMap}>返回关卡地图</Button>
          </Flex>
        </Box>
      </>
    );
  }

  /* ---------------- 答题 ---------------- */
  const typable = lv.kind === "spell" || lv.kind === "pattern";
  return (
    <>
      <Button size="sm" variant="ghost" onClick={onBackToMap}>← 退出本关</Button>
      <Heading size={{ base: "lg", sm: "xl" }} mt={1}>{lv.icon} 第 {lv.id + 1} 关 · {lv.name}</Heading>
      <Flex justifyContent="space-between" alignItems="center" mt={2}>
        <Text fontSize="sm" color={muted}>第 {idx + 1} / {questions.length} 题</Text>
        <Text fontSize="sm" color={left <= 5 ? "red.500" : muted} fontWeight="bold">⏱ {left} s</Text>
      </Flex>
      <Progress.Root value={(left / lv.seconds) * 100} size="xs" colorPalette={left <= 5 ? "red" : "teal"} mt={1}>
        <Progress.Track flex="1"><Progress.Range /></Progress.Track>
      </Progress.Root>

      {q && (
        <Box mt={4} p={{ base: 5, sm: 8 }} borderWidth="1px" borderColor={borderC} borderRadius="2xl" bg={panelBg} shadow="sm">
          <Text fontSize={{ base: "xl", sm: "2xl" }} fontWeight="bold" textAlign="center" lineHeight="1.35">
            {q.prompt}
          </Text>
          {q.sub && <Text fontSize="sm" color={muted} mt={2} textAlign="center">{q.sub}</Text>}
          {q.speak && (
            <Flex justifyContent="center" mt={4}>
              <Button size="sm" variant="outline" onClick={() => speak(q.speak!)}>🔊 再听一遍</Button>
            </Flex>
          )}

          {typable ? (
            <Flex mt={6} gap={2}>
              <Input
                value={typed}
                placeholder="输入英文答案，按回车提交"
                onChange={(e) => setTyped(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") submitRef.current(typed); }}
                disabled={!!feedback}
              />
              <Button colorPalette="teal" disabled={!!feedback || !typed.trim()} onClick={() => submitRef.current(typed)}>
                提交
              </Button>
            </Flex>
          ) : (
            <SimpleGrid columns={{ base: 1, sm: 2 }} gap={3} mt={6}>
              {q.options.map((opt, i) => (
                <Button
                  key={i}
                  size="lg"
                  variant={feedback
                    ? opt === q.answer ? "solid" : chosen[idx] === opt ? "surface" : "outline"
                    : chosen[idx] === opt ? "subtle" : "outline"}
                  colorPalette={feedback && opt === q.answer ? "green" : feedback && chosen[idx] === opt ? "red" : "gray"}
                  whiteSpace="normal"
                  h="auto"
                  py={3}
                  disabled={!!feedback}
                  onClick={() => submitRef.current(opt)}
                >
                  {opt}
                </Button>
              ))}
            </SimpleGrid>
          )}

          {q.hint && !feedback && (hintRevealed
            ? <Text fontSize="xs" color="orange.500" mt={3} fontWeight="bold">💡 提示：{q.hint}</Text>
            : (
              <Button
                size="xs"
                variant="outline"
                colorPalette="orange"
                mt={3}
                disabled={hintCards <= 0}
                onClick={() => { setHintRevealed(true); onUseHint(); }}
              >
                💡 用提示卡（剩 {hintCards} 张）
              </Button>
            )
          )}
          {!feedback && (
            <Flex justifyContent="flex-end" mt={3}>
              <Button
                size="xs"
                variant="ghost"
                colorPalette="orange"
                disabled={skipCards <= 0}
                onClick={() => {
                  setFeedback({ ok: true, answer: q.answer });
                  setResults((prev) => [...prev, true]);
                  setSkipped((v) => v + 1);
                  onUseSkip();
                }}
              >
                🎫 免答跳过（剩 {skipCards} 张）
              </Button>
            </Flex>
          )}
          {feedback && (
            <Box mt={5} p={3} borderRadius="lg" bg={feedback.ok ? "green.50" : "red.50"} _dark={{ bg: feedback.ok ? "rgba(74,222,128,.12)" : "rgba(248,113,113,.12)" }}>
              <Text fontWeight="bold" color={feedback.ok ? "green.600" : "red.600"}>
                {feedback.ok ? "✅ 答对了！" : `❌ 正确答案：${feedback.answer}`}
              </Text>
              <Button size="sm" colorPalette="teal" mt={2} onClick={next}>
                {idx + 1 < questions.length ? "下一题 →" : "查看成绩 →"}
              </Button>
            </Box>
          )}
        </Box>
      )}
      <Text fontSize="11px" color={muted} mt={3} textAlign="center">
        答对自动记过关；超时按未答处理，可重刷本关。
      </Text>
    </>
  );
}
