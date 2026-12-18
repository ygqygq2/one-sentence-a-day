/**
 * 英语学习记录同步 + 单词抓人真人房间（Cloudflare Workers + KV）。
 *
 * 接口：
 *   GET  /study?deviceId=xxx                   → 读取学习记录
 *   POST /study?deviceId=xxx                   → 保存学习记录
 *   POST /catch/create   {name,playerId,words} → 建房，返回房间码
 *   POST /catch/join     {code,name,playerId}  → 加入房间（最多 10 人）
 *   POST /catch/start    {code,playerId}       → 房主开局：AI 补位到 10 人，随机 2 抓人者 / 8 逃生者
 *   GET  /catch/state?code=XXX&playerId=YYY    → 轮询房间状态（顺带结算 AI 与倒计时）
 *   POST /catch/act      {code,playerId,pickId}→ 选词抓人 / 闪避 / 干扰
 *
 * 部署步骤见 wrangler.toml 顶部注释。
 */

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400",
};

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { ...CORS, "Content-Type": "application/json" },
  });
}

/* ==================== 单词抓人房间 ==================== */
const CATCH_ROOM_TTL = 6 * 60 * 60;
const CATCH_CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const CATCH_AI = [
  ["小智", "🧠"], ["小飞", "🏃"], ["小虎", "🐯"], ["小兔", "🐰"], ["小熊", "🐻"],
  ["小鹰", "🦅"], ["小鹿", "🦌"], ["小狐", "🦊"], ["小鲸", "🐳"],
];

function shuffle(list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function roomCode() {
  let code = "";
  for (let i = 0; i < 6; i++) code += CATCH_CODE_CHARS[Math.floor(Math.random() * CATCH_CODE_CHARS.length)];
  return code;
}

function getRoom(env, code) {
  // 房间状态需要尽快可见，禁用边缘缓存（KV 写入仍可能有极短延迟）
  return env.STUDY_KV.get(`catch:${code}`, { cacheTtl: 0 }).then((raw) => (raw ? JSON.parse(raw) : null));
}

function putRoom(env, room) {
  return env.STUDY_KV.put(`catch:${room.code}`, JSON.stringify(room), { expirationTtl: CATCH_ROOM_TTL });
}

function activeEvaders(room) {
  return room.players.filter((p) => p.role === "evader" && !p.caught);
}

function finishIfDone(room) {
  if (!room.started || room.finished) return false;
  if (activeEvaders(room).length > 0 && Date.now() < room.deadline) return false;
  room.finished = true;
  room.phase = "done";
  const escaped = 8 - room.caught;
  room.feedback = escaped > 0
    ? `🏃 逃生方获胜：${escaped} 名逃生者成功逃脱`
    : "👹 抓人方获胜：8 名逃生者全部落网";
  return true;
}

/** Worker 没有定时器：每次轮询 / 操作时惰性结算 AI 与阶段切换 */
function settleRoom(room) {
  if (!room.started || room.finished) return false;
  const now = Date.now();
  if (finishIfDone(room)) return true;

  if (room.phase === "feedback" && now >= room.nextAt) {
    const rest = activeEvaders(room).filter((p) => p.id !== room.targetId);
    if (!rest.length) return finishIfDone(room);
    const next = rest[Math.floor(Math.random() * rest.length)];
    room.targetId = next.id;
    room.phase = "playing";
    room.feedback = "";
    room.aiDeadline = now + Math.max(2600, 4200 - Math.floor((room.deadline - now) / 1000) * 20);
    return true;
  }

  if (room.phase === "playing" && now >= room.aiDeadline) {
    const target = room.players.find((p) => p.id === room.targetId);
    if (target && !target.caught) {
      target.caught = true;
      room.caught += 1;
      room.feedback = `🏃 AI 抓人者抓到了 ${target.name}（${target.word}）`;
      room.phase = "feedback";
      room.nextAt = now + 900;
      finishIfDone(room);
      return true;
    }
  }
  return false;
}

async function handleCatch(request, env, url) {
  const path = url.pathname;
  const method = request.method;

  if (method === "GET" && path === "/catch/state") {
    const code = (url.searchParams.get("code") || "").toUpperCase().trim();
    const room = await getRoom(env, code);
    if (!room) return json({ error: "房间不存在或已过期" }, 404);
    if (settleRoom(room)) await putRoom(env, room);
    return json({ room });
  }

  if (method !== "POST") return json({ error: "method not allowed" }, 405);

  let body;
  try { body = await request.json(); } catch { return json({ error: "invalid json" }, 400); }
  if (!body || typeof body !== "object") return json({ error: "bad request" }, 400);

  const code = String(body.code || "").toUpperCase().trim();
  const playerId = String(body.playerId || "").slice(0, 80);
  const name = String(body.name || "玩家").slice(0, 16) || "玩家";
  if (!playerId && path !== "/catch/create") return json({ error: "playerId required" }, 400);

  if (path === "/catch/create") {
    const words = Array.isArray(body.words) ? body.words.slice(0, 200) : [];
    if (words.length < 10) return json({ error: "词表不足 10 个单词" }, 400);
    const deck = shuffle(words).slice(0, 10).map((w) => ({
      en: String(w.en || ""), pos: String(w.pos || ""), zh: String(w.zh || ""),
    }));
    let newCode = roomCode();
    for (let i = 0; i < 5; i++) {
      if (!(await getRoom(env, newCode))) break;
      newCode = roomCode();
    }
    const room = {
      code: newCode, host: playerId, createdAt: Date.now(), words: deck,
      players: [{ id: playerId, name, avatar: "🙋", human: true, role: "", word: "", hint: "", caught: false, score: 0, dodges: 0 }],
      started: false, finished: false, deadline: 0, targetId: -1, aiDeadline: 0,
      phase: "lobby", feedback: "", nextAt: 0, caught: 0,
    };
    await putRoom(env, room);
    return json({ room });
  }

  if (path === "/catch/join") {
    const room = await getRoom(env, code);
    if (!room) return json({ error: "房间不存在或已过期" }, 404);
    if (room.started) return json({ error: "已经开局" }, 409);
    if (room.players.length >= 10) return json({ error: "房间已满" }, 409);
    const existing = room.players.find((p) => p.id === playerId);
    if (existing) existing.name = name;
    else room.players.push({ id: playerId, name, avatar: "🙋", human: true, role: "", word: "", hint: "", caught: false, score: 0, dodges: 0 });
    await putRoom(env, room);
    return json({ room });
  }

  if (path === "/catch/start") {
    const room = await getRoom(env, code);
    if (!room) return json({ error: "房间不存在或已过期" }, 404);
    if (room.host !== playerId) return json({ error: "只有房主可以开局" }, 403);
    if (room.started) return json({ room });

    const need = 10 - room.players.length;
    for (let i = 0; i < need; i++) {
      const [aiName, avatar] = CATCH_AI[i % CATCH_AI.length];
      room.players.push({
        id: `ai-${room.code}-${i}`, name: `${aiName}${need > 1 ? i + 1 : ""}`, avatar,
        human: false, role: "", word: "", hint: "", caught: false, score: 0, dodges: 0,
      });
    }
    const catchers = new Set(shuffle(room.players.map((p) => p.id)).slice(0, 2));
    room.players.forEach((p, i) => {
      p.role = catchers.has(p.id) ? "catcher" : "evader";
      const w = room.words[i % room.words.length];
      p.word = w.en;
      p.hint = `${w.pos} ${w.zh}`.trim();
    });
    room.started = true;
    room.deadline = Date.now() + 60000;
    room.phase = "playing";
    room.feedback = "";
    const evaders = activeEvaders(room);
    const target = evaders[Math.floor(Math.random() * evaders.length)];
    room.targetId = target.id;
    room.aiDeadline = Date.now() + 4200;
    await putRoom(env, room);
    return json({ room });
  }

  if (path === "/catch/act") {
    const room = await getRoom(env, code);
    if (!room) return json({ error: "房间不存在或已过期" }, 404);
    const changed = settleRoom(room);
    const actor = room.players.find((p) => p.id === playerId);
    if (!actor) return json({ error: "你不在房间里" }, 403);
    if (room.phase !== "playing" || room.finished || actor.caught) {
      if (changed) await putRoom(env, room);
      return json({ room });
    }
    const pickId = String(body.pickId || "");
    const target = room.players.find((p) => p.id === room.targetId);
    if (!target || target.caught) {
      if (changed) await putRoom(env, room);
      return json({ room });
    }

    if (pickId === room.targetId) {
      if (actor.role === "catcher") {
        target.caught = true;
        room.caught += 1;
        actor.score += 15;
        room.feedback = `✅ ${actor.name} 抓到了 ${target.name}（${target.word}）！+15`;
      } else if (actor.id === room.targetId) {
        actor.dodges += 1;
        actor.score += 10;
        room.feedback = `🛡 ${actor.name} 闪避成功！+10`;
      } else {
        actor.score += 5;
        room.feedback = `✅ ${actor.name} 干扰成功，${target.name} 暂时安全！+5`;
      }
    } else {
      actor.score = Math.max(0, actor.score - 3);
      if (room.targetId === actor.id && actor.role === "evader") {
        actor.caught = true;
        room.caught += 1;
        room.feedback = `❌ ${actor.name} 选错，被抓到了！`;
      } else {
        target.caught = true;
        room.caught += 1;
        room.feedback = `❌ ${actor.name} 选错，AI 抓人者抓到了 ${target.name}（${target.word}）`;
      }
    }
    room.phase = "feedback";
    room.nextAt = Date.now() + 900;
    finishIfDone(room);
    await putRoom(env, room);
    return json({ room });
  }

  return json({ error: "not found" }, 404);
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });

    const url = new URL(request.url);
    if (url.pathname === "/study") {
      const deviceId = url.searchParams.get("deviceId") || "";
      if (!deviceId || deviceId.length > 100) return json({ error: "deviceId required" }, 400);
      const key = `study:${deviceId}`;

      if (request.method === "GET") {
        const raw = await env.STUDY_KV.get(key);
        return new Response(raw || "null", {
          headers: { ...CORS, "Content-Type": "application/json" },
        });
      }

      if (request.method === "POST") {
        let body;
        try { body = await request.json(); } catch { return json({ error: "invalid json" }, 400); }
        if (typeof body !== "object" || body === null) return json({ error: "bad request" }, 400);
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
    }

    if (url.pathname.startsWith("/catch/")) return handleCatch(request, env, url);
    return json({ error: "not found" }, 404);
  },
};
