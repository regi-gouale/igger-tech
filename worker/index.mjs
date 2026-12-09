import { timingSafeEqual } from "node:crypto";

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (path === "/health") {
      await env.DB.prepare("SELECT 1 FROM entries LIMIT 1").first();
      return Response.json({ release: env.RELEASE });
    }
    const token = Buffer.from(request.headers.get("authorization") || "");
    const expected = Buffer.from("Bearer " + env.GATEWAY_SECRET);
    if (!env.GATEWAY_SECRET || token.length !== expected.length || !timingSafeEqual(token, expected)) {
      return new Response(null, {status: 403});
    }
    if (path !== "/query" || request.method !== "POST") return new Response(null, {status: 404});
    const { statements } = await request.json();
    const prepared = statements.map(({sql, params}) => env.DB.prepare(sql).bind(...params));
    return Response.json(await env.DB.batch(prepared), {headers: {"Cache-Control":"no-store"}});
  }
};
