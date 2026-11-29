// The room server for The Understudy (the co-op thriller in index.html).
// Each room is one Durable Object, named by its five-letter code. It holds at most one "host"
// socket and one "guest" socket, passes every message from one to the other, and keeps the
// host's latest {t:"state"} so a player who refreshes or drops out gets the game back.
// Rooms nobody has touched for 7 days are wiped. No accounts, no chat, nothing personal:
// the only things stored are the game state and the heroes' names.
const CODE = /^[A-Z0-9]{5}$/;
const MAX_MSG = 64 * 1024;
const KEEP_MS = 7 * 24 * 60 * 60 * 1000;

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const m = /^\/room\/([A-Za-z0-9]{5})\/?$/.exec(url.pathname);
    if (url.pathname === "/" || url.pathname === "/health") return new Response("Labyrinth of Roots rooms: ok\n", { headers: { "content-type": "text/plain" } });
    if (!m) return new Response("Not found\n", { status: 404 });
    if (req.headers.get("Upgrade") !== "websocket") return new Response("Expected a WebSocket\n", { status: 426 });
    const code = m[1].toUpperCase();
    if (!CODE.test(code)) return new Response("Bad room code\n", { status: 400 });
    const role = url.searchParams.get("role") === "A" ? "A" : "B";
    const stub = env.ROOMS.get(env.ROOMS.idFromName(code));
    const fwd = new URL(req.url); fwd.searchParams.set("role", role);
    return stub.fetch(new Request(fwd, req));
  }
};

export class Room {
  constructor(state) { this.state = state; }

  async fetch(req) {
    const role = new URL(req.url).searchParams.get("role") === "A" ? "A" : "B";
    // A newer connection for the same half replaces the old one (a refresh, or a second tab).
    for (const old of this.state.getWebSockets(role)) { try { old.close(4009, "replaced"); } catch (e) {} }
    const pair = new WebSocketPair();
    this.state.acceptWebSocket(pair[1], [role]);
    const other = this.others(role);
    const saved = await this.state.storage.get("state");
    if (saved) pair[1].send(saved);
    if (other.length) {
      pair[1].send(JSON.stringify({ t: "peer", here: true }));
      for (const ws of other) ws.send(JSON.stringify({ t: "peer", here: true }));
    }
    await this.touch();
    return new Response(null, { status: 101, webSocket: pair[0] });
  }

  others(role) { return this.state.getWebSockets(role === "A" ? "B" : "A"); }
  roleOf(ws) { const t = this.state.getTags(ws); return t && t[0] === "A" ? "A" : "B"; }

  async webSocketMessage(ws, msg) {
    if (typeof msg !== "string" || msg.length > MAX_MSG) return;
    let m;
    try { m = JSON.parse(msg); } catch (e) { return; }
    if (!m || typeof m.t !== "string" || m.t.startsWith("_") || m.t === "peer") return;
    const role = this.roleOf(ws);
    if (m.t === "state") {
      if (role !== "A") return; // only the host's game is the true one
      await this.state.storage.put("state", msg);
    }
    for (const o of this.others(role)) { try { o.send(msg); } catch (e) {} }
    await this.touch();
  }

  async webSocketClose(ws) {
    const role = this.roleOf(ws);
    for (const o of this.others(role)) { try { o.send(JSON.stringify({ t: "peer", here: false })); } catch (e) {} }
  }
  async webSocketError(ws) { await this.webSocketClose(ws); }

  async touch() { await this.state.storage.setAlarm(Date.now() + KEEP_MS); }
  async alarm() { if (!this.state.getWebSockets().length) await this.state.storage.deleteAll(); else await this.touch(); }
}
