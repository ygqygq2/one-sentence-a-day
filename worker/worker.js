/**
 * 英语学习记录同步 Worker（Cloudflare Workers + KV）。
 *
 * 接口：
 *   GET  /study?deviceId=xxx  → 返回该设备的学习记录 JSON，不存在返回 null
 *   POST /study?deviceId=xxx  → body: { store, wrong, levels, game }，保存并返回 { ok, updatedAt }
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

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS });
    }

    const url = new URL(request.url);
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
