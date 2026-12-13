/** 实时对战：房间码 + KV 轮询同步（与学习记录共用同一个 Worker） */
import { STUDY_SYNC_URL } from "./study-sync";

export type BattleQuestion = {
  prompt: string;
  sub?: string;
  options: string[];
  answer: string;
  speak?: string;
};
export type BattlePlayer = { nickname: string; score: number; correct: number; answers: Record<string, boolean> };
export type BattleRoom = {
  code: string;
  hostId: string;
  status: "waiting" | "playing" | "finished";
  players: Record<string, BattlePlayer>;
  questions: BattleQuestion[];
  matId: string;
  uid: string;
  createdAt: number;
  deadline: number;
};

type CreateResult = { code: string; playerId: string; room: BattleRoom };
type JoinResult = { playerId: string; room: BattleRoom };
type AnswerResult = { ok: boolean; score: number; correct: number; status: BattleRoom["status"] };

async function req<T>(path: string, method: "GET" | "POST", body?: unknown): Promise<T> {
  const res = await fetch(`${STUDY_SYNC_URL}${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(`battle HTTP ${res.status}`);
  return (await res.json()) as T;
}

export const hasBattleServer = () => !!STUDY_SYNC_URL;

export function createBattle(input: {
  nickname: string;
  matId: string;
  uid: string;
  questions: BattleQuestion[];
}) {
  return req<CreateResult>("/battle/create", "POST", input);
}

export function joinBattle(code: string, nickname: string) {
  return req<JoinResult>("/battle/join", "POST", { code: code.toUpperCase(), nickname });
}

export function fetchBattle(code: string) {
  return req<BattleRoom | null>(`/battle?code=${encodeURIComponent(code.toUpperCase())}`, "GET");
}

export function answerBattle(code: string, playerId: string, index: number, answer: string) {
  return req<AnswerResult>("/battle/answer", "POST", { code, playerId, index, answer });
}
