"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Badge, Box, Button, Flex, Heading, Input, Progress, SimpleGrid, Text } from "@chakra-ui/react";
import type { VocabItem } from "@/lib/english-materials";
import { STUDY_SYNC_URL } from "@/lib/study-sync";

type CatchRole = "" | "catcher" | "evader";
type CatchPlayer = {
  id: string; name: string; avatar?: string; human: boolean; role: CatchRole;
  word: string; hint: string; caught: boolean; score: number; dodges: number;
};
type CatchRoomState = {
  code: string; host: string; started: boolean; finished: boolean;
  deadline: number; targetId: string; aiDeadline: number;
  phase: "lobby" | "playing" | "feedback" | "done";
  feedback: string; caught: number; players: CatchPlayer[];
};

type Props = {
  words: VocabItem[];
  onFinish: (points: number, correct: number, total: number) => void;
  onExit: () => void;
};

function playerIdOf() {
  let id = "";
  try { id = localStorage.getItem("catch_player_id") || ""; } catch { /* ignore */ }
  if (!id) {
    id = `p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    try { localStorage.setItem("catch_player_id", id); } catch { /* ignore */ }
  }
  return id;
}

async function api<T>(path: string, body?: object): Promise<T> {
  const res = await fetch(`${STUDY_SYNC_URL}${path}`, {
    method: body ? "POST" : "GET",
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error || "请求失败");
  return data as T;
}

export default function CatchRoom({ words, onFinish, onExit }: Props) {
  const [playerId, setPlayerId] = useState("");
  const [stage, setStage] = useState<"menu" | "create" | "join" | "room">("menu");
  const [name, setName] = useState("");
  const [codeInput, setCodeInput] = useState("");
  const [room, setRoom] = useState<CatchRoomState | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [nowTick, setNowTick] = useState(Date.now());
  const finishedRef = useRef(false);

  useEffect(() => { setPlayerId(playerIdOf()); }, []);
  useEffect(() => {
    const t = setInterval(() => setNowTick(Date.now()), 250);
    return () => clearInterval(t);
  }, []);

  /* 房间内轮询：Worker 端会顺带结算 AI 抓人与倒计时 */
  useEffect(() => {
    if (stage !== "room" || !room?.code || !playerId) return;
    let alive = true;
    const poll = async () => {
      try {
        const d = await api<{ room: CatchRoomState }>(`/catch/state?code=${encodeURIComponent(room.code)}&playerId=${encodeURIComponent(playerId)}`);
        if (alive) setRoom(d.room);
      } catch (e) {
        if (alive) setMsg(e instanceof Error ? e.message : "同步失败");
      }
    };
    const t = setInterval(poll, 700);
    return () => { alive = false; clearInterval(t); };
  }, [stage, room?.code, playerId]);

  useEffect(() => {
    if (!room?.finished || finishedRef.current) return;
    finishedRef.current = true;
    const me = room.players.find((p) => p.id === playerId);
    onFinish(Math.max(10, me?.score || 0), room.caught, 8);
  }, [room?.finished, playerId, onFinish]);

  const run = useCallback(async (fn: () => Promise<void>) => {
    setBusy(true); setMsg("");
    try { await fn(); } catch (e) { setMsg(e instanceof Error ? e.message : "操作失败"); }
    finally { setBusy(false); }
  }, []);

  const create = () => run(async () => {
    if (!name.trim()) { setMsg("请先填写昵称"); return; }
    const d = await api<{ room: CatchRoomState }>("/catch/create", {
      name: name.trim(), playerId,
      words: words.map((w) => ({ en: w.en, pos: w.pos, zh: w.zh })),
    });
    finishedRef.current = false;
    setRoom(d.room); setStage("room");
  });

  const join = () => run(async () => {
    if (!name.trim() || !codeInput.trim()) { setMsg("请填写昵称和房间码"); return; }
    const d = await api<{ room: CatchRoomState }>("/catch/join", { name: name.trim(), code: codeInput.trim(), playerId });
    finishedRef.current = false;
    setRoom(d.room); setStage("room");
  });

  const start = () => run(async () => {
    const d = await api<{ room: CatchRoomState }>("/catch/start", { code: room?.code, playerId });
    setRoom(d.room);
  });

  const act = (pickId: string) => {
    if (room?.phase !== "playing" || !room || !playerId) return;
    run(async () => {
      const d = await api<{ room: CatchRoomState }>("/catch/act", { code: room.code, playerId, pickId });
      setRoom(d.room);
    });
  };

  const copyCode = () => {
    if (!room) return;
    navigator.clipboard?.writeText(room.code);
    setMsg(`房间码 ${room.code} 已复制，发给朋友加入`);
  };

  if (!STUDY_SYNC_URL) {
    return <Text mt={5} color="red.500">真人联机需要先配置 Worker 地址（仓库变量 STUDY_WORKER_URL）并重新部署 Worker。</Text>;
  }

  if (stage === "menu") {
    return (
      <Box mt={5} p={6} borderWidth="1px" borderColor={borderC()} borderRadius="2xl" bg={panelBg()} shadow="sm">
        <Heading size="md">🗺️ 单词抓人 · 真人房间</Heading>
        <Text fontSize="sm" color="gray.500" mt={2}>
          创建房间拿房间码，朋友输入房间码加入；不满 10 人由 AI 补位。开局随机 2 名抓人者、8 名逃生者，60 秒内选词抓人或闪避。
        </Text>
        <Flex gap={3} mt={5} wrap="wrap">
          <Button colorPalette="teal" onClick={() => setStage("create")}>➕ 创建房间</Button>
          <Button variant="outline" onClick={() => setStage("join")}>🚪 输入房间码加入</Button>
          <Button variant="ghost" onClick={onExit}>返回游戏中心</Button>
        </Flex>
        {msg && <Text fontSize="sm" color="red.500" mt={3}>{msg}</Text>}
      </Box>
    );
  }

  if (stage === "create" || stage === "join") {
    return (
      <Box mt={5} p={6} borderWidth="1px" borderColor={borderC()} borderRadius="2xl" bg={panelBg()} shadow="sm">
        <Heading size="md">{stage === "create" ? "创建房间" : "加入房间"}</Heading>
        <Text fontSize="sm" mt={4}>你的昵称</Text>
        <Input value={name} maxLength={16} placeholder="例如：小明" onChange={(e) => setName(e.target.value)} mt={1} />
        {stage === "join" && (
          <>
            <Text fontSize="sm" mt={4}>房间码</Text>
            <Input value={codeInput} maxLength={6} placeholder="6 位房间码" onChange={(e) => setCodeInput(e.target.value.toUpperCase())} mt={1} />
          </>
        )}
        <Flex gap={3} mt={5}>
          <Button colorPalette="teal" disabled={busy} onClick={stage === "create" ? create : join}>{busy ? "请稍候…" : stage === "create" ? "创建" : "加入"}</Button>
          <Button variant="ghost" onClick={() => { setStage("menu"); setMsg(""); }}>返回</Button>
        </Flex>
        {msg && <Text fontSize="sm" color="red.500" mt={3}>{msg}</Text>}
      </Box>
    );
  }

  if (!room) return <Text mt={5}>正在同步房间…</Text>;

  const me = room.players.find((p) => p.id === playerId);
  const target = room.players.find((p) => p.id === room.targetId);
  const left = Math.max(0, Math.ceil((room.deadline - nowTick) / 1000));
  const targetLeft = Math.max(0, (room.aiDeadline - nowTick) / 1000);
  const roleText = me?.role === "catcher" ? "👹 抓人者" : me?.role === "evader" ? "🏃 逃生者" : "等待开局";

  return (
    <>
      <Flex justifyContent="space-between" alignItems="center" mt={2} fontSize="sm" wrap="wrap" gap={2}>
        <Text>房间码 <Text as="span" fontWeight="bold" letterSpacing="2px">{room.code}</Text> ｜ 你的身份 <b>{roleText}</b></Text>
        <Flex gap={2}>
          <Button size="xs" variant="outline" onClick={copyCode}>📋 复制房间码</Button>
          <Button size="xs" variant="ghost" onClick={onExit}>退出</Button>
        </Flex>
      </Flex>

      {!room.started ? (
        <Box mt={4} p={5} borderWidth="1px" borderColor={borderC()} borderRadius="2xl" bg={panelBg()} shadow="sm">
          <Heading size="md">等待玩家加入（{room.players.length} / 10）</Heading>
          <Text fontSize="sm" color="gray.500" mt={1}>把房间码发给朋友；房主点“开始”后 AI 自动补满 10 人。</Text>
          <SimpleGrid columns={{ base: 2, sm: 3 }} gap={2} mt={4}>
            {room.players.map((p) => (
              <Flex key={p.id} justifyContent="space-between" px={3} py={2} borderWidth="1px" borderColor={borderC()} borderRadius="lg">
                <Text>{p.human ? "🧑" : "🤖"} {p.name}</Text>
                {p.id === room.host && <Badge colorPalette="orange">房主</Badge>}
              </Flex>
            ))}
          </SimpleGrid>
          {room.host === playerId && (
            <Button colorPalette="teal" mt={5} disabled={busy} onClick={start}>{busy ? "请稍候…" : "开始游戏（AI 补位）"}</Button>
          )}
          {msg && <Text fontSize="sm" color="red.500" mt={3}>{msg}</Text>}
        </Box>
      ) : (
        <>
          <Flex justifyContent="space-between" mt={3} fontSize="sm">
            <Text fontWeight="bold">⏱ {left} s ｜ 抓住 {room.caught} / 8 ｜ 我的分数 {me?.score || 0}</Text>
            <Text>{room.phase === "playing" ? `${targetLeft.toFixed(1)} s 后目标会被抓` : "结算中…"}</Text>
          </Flex>
          <Progress.Root value={(left / 60) * 100} size="xs" colorPalette={left <= 10 ? "red" : "teal"} mt={1.5}>
            <Progress.Track flex="1"><Progress.Range /></Progress.Track>
          </Progress.Root>

          <Box mt={4} p={4} borderRadius="2xl" bg="linear-gradient(135deg,#dbeafe 0%,#dcfce7 45%,#fef3c7 100%)" borderWidth="1px" borderColor={borderC()}>
            <Flex justifyContent="space-between" fontSize="xs" color="gray.600" mb={2}>
              <Text>🗺️ 彩色地图 · 2 抓人者 / 8 逃生者</Text>
              <Text>{room.players.filter((p) => p.human).length} 名真人 · {room.players.filter((p) => !p.human).length} 名 AI</Text>
            </Flex>
            <SimpleGrid columns={{ base: 2, sm: 5 }} gap={2}>
              {room.players.map((p) => {
                const isTarget = p.id === room.targetId && p.role === "evader" && !p.caught;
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
                    cursor={room.phase === "playing" && !me?.caught ? "pointer" : "not-allowed"}
                    onClick={() => act(p.id)}
                  >
                    <Text fontSize="xl" lineHeight="1">{p.caught ? "❌" : p.role === "catcher" ? "👹" : "🏃"}{p.avatar || "🙋"}</Text>
                    <Text fontSize="xs" fontWeight="bold">{p.name}{p.id === playerId ? "（你）" : ""}</Text>
                    <Text fontSize="sm" fontWeight="bold" mt={1}>{p.word}</Text>
                    <Text fontSize="xs">{p.caught ? "已被抓" : p.role === "catcher" ? "抓人者" : isTarget ? "🎯 目标" : "逃生者"}</Text>
                  </Box>
                );
              })}
            </SimpleGrid>
          </Box>

          <Box mt={4} p={4} borderWidth="1px" borderColor={borderC()} borderRadius="2xl" bg={panelBg()} textAlign="center">
            <Text fontSize="xs" color="gray.500">
              {me?.caught ? "你已被抓，观战到本局结束。" : me?.role === "catcher" ? "你是抓人者：抢先选对单词抓到目标。" : room.targetId === playerId ? "抓人者锁定了你！选对单词即可闪避。" : "你是逃生者：选对目标单词可干扰抓人者。"}
            </Text>
            <Text fontSize={{ base: "lg", sm: "xl" }} fontWeight="bold" my={2} minH="30px">{target?.hint || ""}</Text>
            {room.feedback && (
              <Text fontWeight="bold" color={room.feedback.startsWith("✅") || room.feedback.startsWith("🛡") ? "green.500" : "red.500"}>{room.feedback}</Text>
            )}
            {room.finished && (
              <Flex gap={3} mt={4} justifyContent="center" wrap="wrap">
                <Button colorPalette="teal" onClick={() => { finishedRef.current = false; setStage("menu"); setRoom(null); }}>再开一局</Button>
                <Button variant="outline" onClick={onExit}>返回游戏中心</Button>
              </Flex>
            )}
          </Box>
          {msg && <Text fontSize="sm" color="red.500" mt={3}>{msg}</Text>}
        </>
      )}
    </>
  );
}

function borderC() { return { base: "gray.200", _dark: "gray.700" } as const; }
function panelBg() { return { base: "white", _dark: "gray.900" } as const; }
