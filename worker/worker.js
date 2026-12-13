/**
 * 英语学习记录同步 + 实时对战 Worker（Cloudflare Workers + KV）。
 *
 * 接口：
 *   GET  /study?deviceId=xxx  → 返回该设备的学习记录 JSON，不存在返回 null
 *   POST /study?deviceId=xxx  → body: { store, wrong, levels, game }，保存并返回 { ok, updatedAt }
 *   POST /battle/create       → body: { nickname, matId, uid, questions }，返回 { code, playerId, room }
 *   POST /battle/join         → body: { code, nickname }，返回 { playerId, room }
 *   GET  /battle?code=XXXXXX  → 返回房间最新状态（前端每秒轮询实现实时比分）
 *   POST /battle/answer       → body: { code, playerId, index, answer }，返回判题与比分
 *
 * 部署步骤见 wrangler.toml 顶部注释。对战也只需要 STUDY_KV 绑定。
 */

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400",
};

const BATTLE_TTL = 3600;
const BATTLE_DURATION = 15 * 60 * 1000;

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { ...CORS, "Content-Type": "application/json" },
  });
}

function makeCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

function newId() {
  return globalThis.crypto?.randomUUID?.() || `p-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function cleanName(s) {
  return String(s || "").trim().slice(0, 12) || "匿名同学";
}

async function readRoom(env, code) {
  const raw = await env.STUDY_KV.get(`battle:${code}`);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function writeRoom(env, room) {
  await env.STUDY_KV.put(`battle:${room.code}`, JSON.stringify(room), { expirationTtl: BATTLE_TTL });
}

// 返回给客户端前抹掉正确答案，避免偷看；判题只在 /battle/answer 用服务端原始房间进行
function publicRoom(room) {
  if (!room) return room;
  return { ...room, questions: room.questions.map((q) => ({ ...q, answer: "" })) };
}

async function handleBattle(request, url, env) {
  const path = url.pathname;

  if (path === "/battle" && request.method === "GET") {
    const code = (url.searchParams.get("code") || "").toUpperCase();
    if (!code) return json({ error: "code required" }, 400);
    const room = await readRoom(env, code);
    if (!room) return json(null);
    return json(publicRoom(room));
  }

  if (path !== "/battle/create" && path !== "/battle/join" && path !== "/battle/answer") {
    return json({ error: "not found" }, 404);
  }
  if (request.method !== "POST") return json({ error: "method not allowed" }, 405);

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "invalid json" }, 400);
  }
  if (!body || typeof body !== "object") return json({ error: "bad request" }, 400);

  if (path === "/battle/create") {
    const questions = (Array.isArray(body.questions) ? body.questions : [])
      .slice(0, 10)
      .map((q) => ({
        prompt: String(q.prompt || "").slice(0, 200),
        sub: String(q.sub || "").slice(0, 120),
        options: Array.isArray(q.options) ? q.options.slice(0, 4).map((x) => String(x).slice(0, 120)) : [],
        answer: String(q.answer || "").slice(0, 120),
        speak: q.speak ? String(q.speak).slice(0, 120) : undefined,
      }))
      .filter((q) => q.prompt && q.answer && q.options.length);
    if (questions.length < 2) return json({ error: "not enough questions" }, 400);

    const code = makeCode();
    const playerId = newId();
    const now = Date.now();
    const room = {
      code,
      hostId: playerId,
      status: "waiting",
      players: { [playerId]: { nickname: cleanName(body.nickname), score: 0, correct: 0, answers: {} } },
      questions,
      matId: String(body.matId || ""),
      uid: String(body.uid || ""),
      createdAt: now,
      deadline: now + BATTLE_DURATION,
    };
    await writeRoom(env, room);
    return json({ code, playerId, room: publicRoom(room) });
  }

  if (path === "/battle/join") {
    const code = String(body.code || "").toUpperCase();
    const room = await readRoom(env, code);
    if (!room) return json({ error: "房间不存在或已过期" }, 404);
    if (room.status === "finished") return json({ error: "本场已结束" }, 400);
    if (Object.keys(room.players).length >= 2) return json({ error: "房间已满" }, 400);

    const playerId = newId();
    room.players[playerId] = { nickname: cleanName(body.nickname), score: 0, correct: 0, answers: {} };
    room.status = "playing";
    await writeRoom(env, room);
    return json({ playerId, room: publicRoom(room) });
  }

  if (path === "/battle/answer") {
    const code = String(body.code || "").toUpperCase();
    const room = await readRoom(env, code);
    if (!room) return json({ error: "房间不存在或已过期" }, 404);
    const player = room.players[String(body.playerId || "")];
    if (!player) return json({ error: "不是本场玩家" }, 403);

    const i = Number(body.index);
    if (!Number.isInteger(i) || i < 0 || i >= room.questions.length) return json({ error: "bad index" }, 400);
    const key = String(i);
    if (player.answers[key] !== undefined) {
      return json({ ok: player.answers[key], score: player.score, correct: player.correct, status: room.status });
    }

    const ok = String(body.answer || "").trim().toLowerCase() === String(room.questions[i].answer || "").trim().toLowerCase();
    player.answers[key] = ok;
    if (ok) {
      player.correct += 1;
      player.score += 10;
    }
    const answered = Object.values(room.players).reduce((n, p) => n + Object.keys(p.answers).length, 0);
    if (answered >= room.questions.length * Object.keys(room.players).length) room.status = "finished";
    await writeRoom(env, room);
    return json({ ok, score: player.score, correct: player.correct, status: room.status });
  }

  return json({ error: "not found" }, 404);
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS });
    }

    const url = new URL(request.url);
    if (url.pathname.startsWith("/battle")) return handleBattle(request, url, env);
    if (url.pathname !== "/study") return json({ error: "not found" }, 404);

    const deviceId = url.searchParams.get("deviceId") || "";
    if (!deviceId || deviceId.length > 100) {
      return json({ error: "deviceId required" }, 400);
    }
    const key = `study:${deviceId}`;

    if (request.method === "GET") {
      const raw = await env.STUDY_KV.get(key);
      return new Response(raw || "null", {
        headers: { ...CORS, "Content-Type": "application/json" },
      });
    }

    if (request.method === "POST") {
      let body;
      try {
        body = await request.json();
      } catch {
        return json({ error: "invalid json" }, 400);
      }
      if (typeof body !== "object" || body === null) {
        return json({ error: "bad request" }, 400);
      }
      const payload = {
        store: body.store || {},
        wrong: body.wrong || {},
        levels: body.levels || {},
        game: body.game || { points: 0, days: [], bestStreak: 0, last: "", shop: { items: {}, titles: [], activeTitle: "" } },
        updatedAt: new Date().toISOString(),
      };
      await env.STUDY_KV.put(key, JSON.stringify(payload));
      return json({ ok: true, updatedAt: payload.updatedAt });
    }

    return json({ error: "method not allowed" }, 405);
  },
};
