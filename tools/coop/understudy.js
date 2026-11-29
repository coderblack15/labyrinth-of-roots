  // ---------- The Understudy: a thriller for two ----------
  // A co-op campaign from the start screen (Adrian: "I want people to be able to link up on this
  // platform and complete quests together"). Two players each hold half of a torn letter, and the
  // puzzles are split the same way, so neither can solve them alone. Players link up in a live room
  // (CO_RELAY: the small Cloudflare Worker in tools/coop-relay/), in two windows on one device (to
  // try it out), or one plays alone and Tyra holds the other half.
  // The host's game is the true one. Every action runs through coDo() on the host, which sends the
  // whole state to the guest; the guest only sends actions back. The room is kept in localStorage
  // (and on the relay), so a refresh picks the game up again. Record in J.und; per slot in S.und (S.co is the company), across every slot.
  // This block's source lives in tools/coop/understudy.js; tools/coop/build.py copies it in.
  const CO_RELAY = ""; // the deployed room server, e.g. "wss://lor-rooms.example.workers.dev"
  const CO_DAYS = 12, CO_KEY = "lor-co-room";
  const coEl = (id) => document.getElementById(id);
  const coGrant = (id) => { if (!hasAch(id)) achEarn(ACH.filter(a => a.id === id)); };
  function coRelay() {
    let u = "";
    try { u = new URLSearchParams(location.search).get("relay") || localStorage.getItem("lor-co-relay") || ""; } catch (e) {}
    u = u || CO_RELAY;
    return /^wss?:\/\/[^\s"'<>]+$/.test(u) ? u.replace(/\/+$/, "") : "";
  }
  const CO_ABC = "BCDFGHJKLMNPQRSTVWXZ23456789";
  const coNewCode = () => Array.from({ length: 5 }, () => CO_ABC[Math.floor(Math.random() * CO_ABC.length)]).join("");
  const coCleanCode = (s) => String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 5);

  // ---- the line between the two players ----
  // kind "cloud": a WebSocket to the room server, which passes messages to the other player and
  // keeps the host's latest state for anyone who reconnects. kind "local": a BroadcastChannel
  // between two windows of this browser, same messages, no server.
  function coLink(kind, code, role, on) {
    if (kind === "local") {
      const ch = new BroadcastChannel("lor-co-" + code);
      let closed = false;
      const send = (m) => { if (!closed) ch.postMessage(Object.assign({}, m, { _from: role })); };
      ch.onmessage = (e) => {
        const m = e.data;
        if (!m || m._from === role) return;
        if (m.t === "_knock") { send({ t: "_knock_ok" }); on({ t: "peer", here: true }); return; }
        if (m.t === "_knock_ok") { on({ t: "peer", here: true }); return; }
        if (m.t === "_leave") { on({ t: "peer", here: false }); return; }
        on(m);
      };
      setTimeout(() => { on({ t: "_open" }); send({ t: "_knock" }); }, 0);
      return { send, close: () => { send({ t: "_leave" }); closed = true; ch.close(); } };
    }
    let ws = null, closed = false, tries = 0;
    const queue = [];
    const url = coRelay() + "/room/" + code + "?role=" + role;
    function open() {
      try { ws = new WebSocket(url); } catch (e) { on({ t: "_err", why: "That room server address doesn't work." }); return; }
      ws.onopen = () => { tries = 0; on({ t: "_open" }); queue.splice(0).forEach(s => ws.send(s)); };
      ws.onmessage = (e) => { let m = null; try { m = JSON.parse(e.data); } catch (x) {} if (m && typeof m.t === "string") on(m); };
      ws.onclose = (e) => {
        if (closed) return;
        if (e.code === 4009) { on({ t: "_err", why: "Somebody is already playing that half in this room." }); return; }
        on({ t: "_lost" });
        if (tries++ < 8) setTimeout(open, Math.min(8000, 400 * 2 ** tries));
        else on({ t: "_err", why: "The room server can't be reached. Check your connection and try again." });
      };
    }
    open();
    return {
      send: (m) => { const s = JSON.stringify(m); if (ws && ws.readyState === 1) ws.send(s); else queue.push(s); },
      close: () => { closed = true; try { ws && ws.close(1000); } catch (e) {} }
    };
  }

  // ---- Act I: The Ferryman Who Couldn't Swim ----
  // A: the left half (the host, or you when alone). B: the right half (the guest, or Tyra).
  const CO_LETTER = {
    A: ["If you are readi", "Twelve days, then I", "and stand under the th", "evening bell. Ask fo", "He never used to."],
    B: ["ng this, I am already someone else.", "move on. Go to Murrow Staithe", "ird lamp on the quay at the", "r the ferryman. He will smile.", "A friend who was erased."]
  };
  const CO_LEDGER = [
    [1, "7 bells", "1 copper", ""], [2, "6 bells", "1 copper", ""], [3, "7 bells", "1 copper", ""], [4, "7 bells", "1 copper", ""],
    [5, "6 bells", "1 copper", ""], [6, "10 bells", "1 copper", "R.O., river over the weir"], [7, "7 bells", "2 copper", ""],
    [8, "9 bells", "2 copper", ""], [9, "9 bells", "2 copper", ""], [10, "10 bells", "2 copper", ""]
  ];
  const CO_WATCH = [
    { id: "lofts", name: "The net lofts at dawn", tell: "water", txt: "He walks the long way round the slipway, never along the edge, and steps back when a wave slaps the stones. A ferryman who won't stand near water." },
    { id: "oak", name: "The Drowned Oak tavern", tell: "dog", txt: "The ferry dog growls at him from under the bench. He calls it Pike. The potboy laughs: the dog's name is Gudgeon, and has been for nine years." },
    { id: "chapel", name: "The chapel steps", tell: "hand", txt: "He signs the chapel's alms book in a neat, quick hand, with his right hand. He doesn't stop to think about the letters." },
    { id: "lock", name: "The lock at dusk", tell: "lock", txt: "He talks a long while with Nessa Moy, the lock-keeper, who lives alone in the lock-house. He watches her hands the whole time, the way you'd learn a trade." }
  ];
  const CO_SEARCH = [
    { id: "board", name: "The loose board by the stove", find: "medal", txt: "Wrapped in oilcloth under the board: a river guild medal. <i>Eben Sollis, Midsummer Swim, eleven years running.</i>" },
    { id: "coat", name: "His coat on the peg", find: "ticket", txt: "A ticket in the coat, folded small: <i>The Glass Fair at Hollowmere, over the Staithe bridge and up the high road.</i> It's for next week." },
    { id: "ash", name: "The ash in the stove", find: "ash", txt: "A burned page, one corner left: <i>...third lamp... they'll come in halves, the both of them...</i> He knows about the letter. He knows about you." },
    { id: "bed", name: "The bed", find: "bed", txt: "The blanket hasn't been slept under in days. There's lock-mud on the floor by the door, a man's boot, dried in the shape of the lock-house step." },
    { id: "shelf", name: "The shelf above the ledger", find: "scar", txt: "A chalk sketch of Eben, done by his wife years ago. The old scar from a mooring hook runs down his <b>left</b> cheek. The man rowing the ferry has it on the right." },
    { id: "boat", name: "The ferry itself", find: "", txt: "Wet rope and a bailer. Nothing that wasn't there before." }
  ];
  const CO_Q = [
    { id: "river", name: "\"How's the river been?\"", need: "", strong: false },
    { id: "hand", name: "\"Since when can you write, Eben?\"", need: "hand", strong: true },
    { id: "dog", name: "\"Gudgeon doesn't like you much.\"", need: "dog", strong: true },
    { id: "medal", name: "Put the guild medal on the table.", need: "medal", strong: true },
    { id: "scar", name: "\"Your scar's on the wrong side.\"", need: "scar", strong: true },
    { id: "swim", name: "\"Fancy a swim before the bell?\"", need: "water", strong: true }
  ];
  const CO_STAND = [
    { id: "jetty", name: "On the jetty, by the boats" },
    { id: "lane", name: "In the lane up to the market" },
    { id: "bridge", name: "On the Staithe bridge" }
  ];
  const CO_SUSPECTS = ["Nessa Moy, the lock-keeper", "Simeon Garth, the chandler", "Reeve Alda Fyfe", "Kit Mallam, the potboy"];
  const CO_STEPS = {
    letter: {
      title: "The torn letter", kind: "agree",
      intro: "It came under the door with no seal and no name, torn down the middle. Somewhere, somebody else got the other half.",
      ask: "Where are you going, and who do you ask for?",
      opts: ["The third lamp on the quay at Murrow Staithe, at the evening bell. Ask for the ferryman.", "The third house by the mill at Murrow Staithe, at the evening bell. Ask for the miller.",
        "The third lamp on the quay at Murrow Staithe, at the evening bell. Ask for the lock-keeper.", "Under the bridge at Murrow Staithe at dawn. Ask for the ferryman."],
      right: 0,
      ok: "You both stand under the third lamp as the bell goes, two strangers holding two halves of one page. The ferryman rows in, ties up, and smiles at you. A wide, easy smile.",
      half: (r) => '<div class="co-letter">' + CO_LETTER[r].map(l => "<span>" + l + "</span>").join("") + "</div>"
    },
    ledger: {
      title: "The ferry ledger", kind: "agree",
      intro: "The ferryman is Eben Sollis, twenty years on the Murrow crossing. His wife Marged lets you into the ferry house while he's out on the water. \"He's not right,\" she says, and won't say more.",
      ask: "On which day did someone else start rowing the ferry?",
      opts: ["Day 5", "Day 6", "Day 7", "Day 8", "Day 9"], right: 2,
      ok: "Day 7. The fare doubled, and a week later the crossings ran past the bell. Marged sits down very slowly. \"That was the night he came home dry,\" she says. \"In the rain.\"",
      half: (r) => r === "A"
        ? '<p class="pv-note">The ledger, the month of the Thaw. You can read it, but you don\'t know what was normal for Eben.</p><div class="pv-table"><table class="co-ledger"><thead><tr><th>Day</th><th>Last crossing</th><th>A child\'s fare</th><th>Note</th></tr></thead><tbody>' + CO_LEDGER.map(d => "<tr><td>" + d[0] + "</td><td>" + d[1] + "</td><td>" + d[2] + "</td><td>" + d[3] + "</td></tr>").join("") + "</tbody></table></div>"
        : '<p class="pv-note">You never saw the ledger. Marged talks while she makes tea.</p><ul class="co-said"><li>"The evening bell rings at eight bells in the Thaw. Eben never rowed after it. Not once in twenty years, unless the reeve ordered it."</li><li>"When the reeve orders a crossing, it goes in the book as R.O. That only happens in a flood."</li><li>"Children cross for one copper. Always. His mother was a ferry child."</li><li>"He can\'t write, you know. I keep the book for him. I put down what he tells me."</li></ul>'
    },
    split: {
      title: "Two places at once", kind: "split",
      intro: "Somebody has to keep eyes on him, and somebody has to go through the ferry house. One of you follows the ferryman. The other searches.",
      half: (r) => r === "A" ? "<p>You follow the ferryman. Pick up to three places to watch him from. Each one takes a day.</p>" : "<p>You search the ferry house while Marged keeps watch at the window. Pick up to three places. Each one takes a day.</p>"
    },
    confront: {
      title: "The ferry house, after the bell", kind: "confront",
      intro: "He comes in out of the dark, still smiling, and finds the two of you at his table. Marged stands by the stove. One of you does the talking. The other goes outside first, to stand where he'd run.",
      half: (r) => r === "A" ? "<p>You do the talking. Pick two things to say. Only what you saw, or what your partner found, will land.</p>" : "<p>You go out before he gets in. Pick where to stand. If he runs, it'll be one of these ways.</p>"
    },
    vote: {
      title: "The next morning", kind: "vote",
      intro: "The ferry is tied up and the ferryman is gone. But twelve days aren't up, and the Understudy doesn't leave a place empty-handed. Someone in Murrow Staithe isn't themselves this morning.",
      ask: "Whose face is the Understudy wearing now?",
      half: () => ""
    }
  };
  const CO_ORDER = ["letter", "ledger", "split", "confront", "vote", "end"];

  // ---- state ----
  let cq = { s: null, role: "A", kind: "solo", code: "", link: null, peer: false, err: "", hero: null, open: false, timer: 0, pend: null };
  function coHeroes() {
    const list = [];
    SAVE_SLOTS.forEach(n => {
      const v = load(n);
      if (v) list.push({ slot: n, n: v.name || "The hero of slot " + n, lv: v.lv || LV_MIN, cl: v.cl && CALLINGS[v.cl.k] ? CALLINGS[v.cl.k].name : "" });
    });
    list.push({ slot: 0, n: "A stranger", lv: 20, cl: "no save slot" });
    return list;
  }
  const coHeroLine = (h) => "<b>" + esc(h.n) + "</b><small>Level " + h.lv + (h.cl ? " · " + esc(h.cl) : "") + "</small>";
  function coFresh(solo) {
    return { v: 1, act: 1, step: "letter", day: 1, solo: !!solo, joined: !!solo,
      roles: { A: cq.hero, B: solo ? { slot: 0, n: "Tyra Quillon", lv: cq.hero ? cq.hero.lv : 20, cl: "holding the other half" } : null },
      picks: {}, passed: {}, spots: { A: [], B: [] }, done: {}, says: [], stand: "", votes: {}, argue: 0, wrong: 0,
      out: null, log: [], startedAt: Date.now() };
  }
  const coSay = (s, t) => { s.log.unshift(t); s.log.length = Math.min(s.log.length, 30); };
  const coHas = (s, what) => CO_WATCH.some(w => w.tell === what && s.spots.A.includes(w.id)) || CO_SEARCH.some(w => w.find === what && s.spots.B.includes(w.id));
  // What A has learned from B: in a room, only what B passed (or said aloud: we can't hear that,
  // so the game trusts the players). Alone, only what Tyra told you.
  function coNext(s) {
    s.step = CO_ORDER[CO_ORDER.indexOf(s.step) + 1];
    s.picks = {}; s.passed = {}; s.done = {};
    if ((s.step === "confront") && s.day > CO_DAYS) {
      coSay(s, "Day " + s.day + ": too late. The ferry is tied up and the ferryman is gone before you can face him.");
      s.out = Object.assign(s.out || {}, { talk: "late" });
      s.step = "vote";
    }
    if (s.step === "end") coFinish(s);
  }
  function coDay(s, n, why) { s.day += n; if (why) coSay(s, why); }
  // Every action from either player comes through here, on the host.
  function coStep(s, r, a) {
    if (!a || typeof a.k !== "string" || (r !== "A" && r !== "B")) return;
    if (r === "B" && s.solo) return;
    const st = CO_STEPS[s.step];
    if (a.k === "pass" && st && !s.passed[r] && s.step !== "end") {
      s.passed[r] = true; coDay(s, 1, s.solo ? "Tyra read you her half. That took a day." : (r === "A" ? "The left half" : "The right half") + " wrote everything out for their partner. That took a day.");
      return;
    }
    if (!st) return;
    if (st.kind === "agree" && a.k === "pick" && Number.isInteger(a.i) && a.i >= 0 && a.i < st.opts.length) {
      s.picks[r] = a.i;
      const both = s.solo ? [s.picks.A] : [s.picks.A, s.picks.B];
      if (both.some(x => x == null)) return;
      if (!s.solo && s.picks.A !== s.picks.B) { s.argue++; coDay(s, 1, "You didn't agree, and lost a day arguing it out. Pick again."); s.picks = {}; return; }
      if (s.picks.A !== st.right) { s.wrong++; coDay(s, 1, "That was wrong, and it cost a day to find out. Try again."); s.picks = {}; return; }
      coSay(s, st.ok);
      coNext(s);
      return;
    }
    if (st.kind === "split") {
      const pool = r === "A" ? CO_WATCH : CO_SEARCH;
      if (a.k === "spot" && !s.done[r] && pool.some(p => p.id === a.id) && !s.spots[r].includes(a.id) && s.spots[r].length < 3) {
        s.spots[r].push(a.id);
        if (s.spots[r].length >= 3) s.done[r] = true;
      } else if (a.k === "done" && s.spots[r].length) s.done[r] = true;
      else return;
      if (s.solo && s.done.A && !s.done.B) { s.spots.B = ["board", "coat", "shelf"]; s.done.B = true; }
      if (s.done.A && s.done.B) {
        const n = Math.max(s.spots.A.length, s.spots.B.length);
        coDay(s, n, "Day " + (s.day + n) + ": " + n + (n > 1 ? " days" : " day") + " of watching and searching.");
        coNext(s);
      }
      return;
    }
    if (st.kind === "confront") {
      if (a.k === "says" && r === "A" && Array.isArray(a.ids) && a.ids.length === 2 && a.ids[0] !== a.ids[1] && a.ids.every(id => CO_Q.some(q => q.id === id && (!q.need || coHas(s, q.need))))) s.says = a.ids.slice();
      else if (a.k === "stand" && (r === "B" || s.solo) && CO_STAND.some(x => x.id === a.id)) s.stand = a.id;
      else return;
      if (!s.says.length || !s.stand) return;
      const strong = s.says.filter(id => CO_Q.find(q => q.id === id).strong).length;
      const talk = strong >= 2 ? "broken" : strong === 1 ? "shaken" : "bluffed";
      const caught = talk !== "bluffed" && s.stand === "bridge";
      s.out = { talk, caught, strong, medal: s.says.includes("medal") };
      coSay(s, talk === "broken" ? "The smile goes. Not slowly: it simply stops, like a lamp blown out, and the face under it is nobody's. He goes for the door."
        : talk === "shaken" ? "One thing lands. He laughs a beat too late, and then he's up and through the door."
        : "He laughs, pours you both a drink, and talks about the river. By morning he's gone.");
      if (talk !== "bluffed") coSay(s, caught ? "He runs for the bridge, the way to Hollowmere, and straight into your partner. He tears free and is gone over the side, but he leaves his satchel behind: Eben's wedding ring, and a torn page in a hand you know."
        : "He runs for the bridge. Nobody's there. You hear his boots on the boards, then nothing.");
      coNext(s);
      return;
    }
    if (st.kind === "vote" && a.k === "vote" && Number.isInteger(a.i) && a.i >= 0 && a.i < CO_SUSPECTS.length) {
      s.votes[r] = a.i;
      if (s.solo) s.votes.B = a.i === 1 ? 0 : a.i;
      if (s.votes.A == null || s.votes.B == null) return;
      const right = [s.votes.A, s.votes.B].filter(v => v === 0).length;
      s.out = Object.assign(s.out || { talk: "late", caught: false, strong: 0 }, { vote: right === 2 ? "both" : right === 1 ? "split" : "none", votes: [s.votes.A, s.votes.B] });
      coSay(s, right === 2 ? "You both go to the lock-house. Nessa Moy opens the door, and her smile is wide and easy. She's gone by noon, but you see which road she takes."
        : right === 1 ? "You split up. One of you sits outside the wrong door all morning. The other sees Nessa Moy's door open at noon, but by the time you're together again the road is empty."
        : "You watch the wrong house. At noon the lock-house door stands open, and Nessa Moy is nowhere at all.");
      coNext(s);
    }
  }
  function coFinish(s) {
    const o = s.out || {};
    let pts = (o.caught ? 2 : 0) + (o.talk === "broken" ? 2 : o.talk === "shaken" ? 1 : 0) + (o.vote === "both" ? 2 : o.vote === "split" ? 1 : 0) + (s.day <= 8 ? 1 : 0) + (!s.argue && !s.wrong ? 1 : 0);
    o.pts = pts;
    o.grade = pts >= 7 ? "Clean" : pts >= 4 ? "Close" : "Cold";
    o.gold = 40 + 15 * pts;
    o.day = s.day;
    s.out = o;
  }

  // A guest only draws what the host sends, so everything in it is checked first: numbers stay
  // numbers, names are escaped when drawn, and steps and outcomes come from fixed lists.
  function coClean(m) {
    const num = (x, lo, hi) => Math.max(lo, Math.min(hi, Math.floor(+x) || 0));
    const ids = (a, pool) => Array.isArray(a) ? a.filter(id => pool.some(p => p.id === id)).slice(0, 3) : [];
    const hero = (h) => h && typeof h.n === "string" ? { slot: 0, n: h.n.slice(0, 40), lv: num(h.lv, 1, 60), cl: String(h.cl || "").slice(0, 30) } : null;
    const pick = (x, n) => Number.isInteger(x) && x >= 0 && x < n ? x : undefined;
    const o = m.out && typeof m.out === "object" ? m.out : null;
    return { v: 1, act: 1, step: CO_ORDER.includes(m.step) ? m.step : "letter", day: num(m.day, 1, 40), solo: false, joined: !!m.joined,
      roles: { A: hero(m.roles && m.roles.A), B: hero(m.roles && m.roles.B) },
      picks: { A: pick(m.picks && m.picks.A, 6), B: pick(m.picks && m.picks.B, 6) }, passed: { A: !!(m.passed && m.passed.A), B: !!(m.passed && m.passed.B) },
      spots: { A: ids(m.spots && m.spots.A, CO_WATCH), B: ids(m.spots && m.spots.B, CO_SEARCH) }, done: { A: !!(m.done && m.done.A), B: !!(m.done && m.done.B) },
      says: ids(m.says, CO_Q).slice(0, 2), stand: CO_STAND.some(x => x.id === m.stand) ? m.stand : "", votes: { A: pick(m.votes && m.votes.A, 4), B: pick(m.votes && m.votes.B, 4) },
      argue: num(m.argue, 0, 99), wrong: num(m.wrong, 0, 99), startedAt: num(m.startedAt, 0, 9e15),
      out: o ? { talk: ["broken", "shaken", "bluffed", "late"].includes(o.talk) ? o.talk : "late", caught: !!o.caught, medal: !!o.medal, strong: num(o.strong, 0, 2),
        vote: ["both", "split", "none"].includes(o.vote) ? o.vote : undefined, grade: ["Clean", "Close", "Cold"].includes(o.grade) ? o.grade : undefined,
        gold: num(o.gold, 0, 200), day: num(o.day, 1, 40), pts: num(o.pts, 0, 9) } : null,
      log: Array.isArray(m.log) ? m.log.filter(t => typeof t === "string").slice(0, 30).map(t => t.slice(0, 400)) : [] };
  }

  // ---- the host's side: run an action, save it, show it, send it ----
  function coDo(a) {
    if (!cq.s) return;
    if (cq.role === "B") { if (cq.link) cq.link.send({ t: "act", a }); return; }
    coStep(cq.s, "A", a);
    coSync();
  }
  function coSync() {
    const s = cq.s;
    if (cq.role === "A") {
      try { localStorage.setItem(CO_KEY, JSON.stringify({ kind: cq.kind, code: cq.code, role: "A", s })); } catch (e) {}
      if (cq.link) cq.link.send({ t: "state", s });
    }
    if (s && s.step === "end") coReward();
    coRender();
  }
  function coOn(m) {
    if (m.t === "_open") { cq.err = ""; coRender(); return; }
    if (m.t === "_lost") { cq.peer = false; cq.err = "Connection lost. Trying again…"; coRender(); return; }
    if (m.t === "_err") { cq.err = m.why; coRender(); return; }
    if (m.t === "peer") {
      cq.peer = !!m.here;
      if (m.here) cq.err = "";
      if (m.here && cq.role === "B" && cq.hero) cq.link.send({ t: "hello", hero: cq.hero });
      if (m.here && cq.role === "A" && cq.s) cq.link.send({ t: "state", s: cq.s });
      coRender(); return;
    }
    if (cq.role === "A") {
      if (m.t === "hello" && m.hero && typeof m.hero.n === "string") {
        const h = { slot: 0, n: String(m.hero.n).slice(0, 40), lv: Math.max(1, Math.min(60, m.hero.lv | 0)), cl: String(m.hero.cl || "").slice(0, 30) };
        if (!cq.s.roles.B) coSay(cq.s, h.n + " joined, holding the right half of the letter.");
        cq.s.roles.B = h; cq.s.joined = true; coSync(); return;
      }
      if (m.t === "act" && cq.s.joined) { coStep(cq.s, "B", m.a); coSync(); }
      if (m.t === "state" && m.s && !cq.s.log.length && m.s.v === 1) { cq.s = m.s; coSync(); } // a refresh: the server kept it
      return;
    }
    if (m.t === "state" && m.s && m.s.v === 1 && CO_ORDER.includes(m.s.step)) {
      cq.s = coClean(m.s);
      try { localStorage.setItem(CO_KEY, JSON.stringify({ kind: cq.kind, code: cq.code, role: "B", hero: cq.hero })); } catch (e) {}
      if (cq.s.step === "end") coReward();
      coRender();
    }
  }
  function coStart(kind, role, code) {
    if (cq.link) cq.link.close();
    cq.kind = kind; cq.role = role; cq.code = code; cq.peer = false; cq.err = ""; cq.link = null;
    if (kind === "solo") { if (!cq.s) cq.s = coFresh(true); coSync(); return; }
    if (role === "A" && !cq.s) cq.s = coFresh(false);
    if (role === "B") cq.s = null;
    cq.link = coLink(kind, code, role, coOn);
    coSync();
  }
  function coLeave() {
    if (cq.link) cq.link.close();
    cq.link = null; cq.s = null; cq.peer = false; cq.err = "";
    try { localStorage.removeItem(CO_KEY); } catch (e) {}
    coRender();
  }
  // Each player's own game pays out once per room, into the slot they played from.
  function coReward() {
    const s = cq.s, o = s.out;
    if (!o || !o.grade) return;
    const C = J.und = J.und || { runs: [], paid: {} };
    const key = (cq.code || "solo") + ":" + (s.startedAt || "") + ":" + cq.role;
    if (C.paid[key]) return;
    C.paid[key] = Date.now();
    const me = cq.role === "A" ? s.roles.A : cq.hero, mate = cq.role === "A" ? s.roles.B : s.roles.A;
    C.runs.unshift({ act: 1, at: Date.now(), grade: o.grade, day: o.day, with: s.solo ? "Tyra" : mate ? mate.n : "", how: cq.kind, caught: !!o.caught, vote: o.vote });
    C.runs.length = Math.min(C.runs.length, 20);
    if (me && me.slot) {
      try {
        const k = slotKey(me.slot), v = JSON.parse(localStorage.getItem(k) || "null");
        if (v && typeof v.part === "number") {
          v.coins = (v.coins || 0) + o.gold;
          v.und = v.und || {};
          v.und.a1 = { g: o.grade, caught: !!o.caught, vote: o.vote, talk: o.talk, nessa: o.vote === "both", eben: o.caught ? "ring" : "lost", with: s.solo ? "tyra" : "friend" };
          localStorage.setItem(k, JSON.stringify(v));
          o.paidTo = me.slot;
        }
      } catch (e) {}
    }
    jSave();
    coGrant("cofirst");
    if (!s.argue && !s.solo) coGrant("coboth");
    if (o.medal && o.talk === "broken") coGrant("comedal");
    if (o.caught) coGrant("cosatchel");
    if (o.day <= 8) coGrant("coquick");
    if (o.vote === "both") coGrant("covote");
    if (!s.solo) coGrant("colive");
  }

  // ---- drawing it ----
  function coShell() {
    if (coEl("und")) return;
    const d = el("div", "pv co");
    d.id = "und"; d.hidden = true;
    d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-labelledby", "undTitle");
    d.innerHTML = '<div class="pv-in"><div class="pv-top"><h2 id="undTitle">The Understudy</h2><button type="button" class="ghost" id="undClose">Back to the start</button></div><div id="undBody" class="co-body"></div></div>';
    document.body.appendChild(d);
    coEl("undClose").onclick = coClose;
    d.addEventListener("click", coClick);
    d.addEventListener("submit", (e) => {
      e.preventDefault();
      const f = e.target, kind = f.dataset && f.dataset.cojoin;
      if (kind === "cloud" || kind === "local") {
        const c = coCleanCode(f.querySelector("input").value);
        if (c.length !== 5) { cq.err = "A room code is five letters and numbers."; coRender(); return; }
        if (!cq.hero) { cq.err = "Pick who you're playing as first."; cq.joinCode = c; coRender(); return; }
        if (kind === "local" && typeof BroadcastChannel !== "function") { cq.err = "This browser can't link two windows."; coRender(); return; }
        coStart(kind, "B", c);
      }
    });
  }
  function coOpen(code) {
    coShell();
    cq.open = true;
    coEl("und").hidden = false; document.body.classList.add("pv-open");
    if (!cq.s && !cq.link) {
      let r = null;
      try { r = JSON.parse(localStorage.getItem(CO_KEY) || "null"); } catch (e) {}
      cq.pend = r && (r.s || r.role === "B") ? r : null;
    }
    if (code) cq.joinCode = code;
    coRender(); coEl("und").scrollTop = 0; coEl("undClose").focus();
  }
  function coClose() { cq.open = false; coEl("und").hidden = true; document.body.classList.remove("pv-open"); }
  function coClick(e) {
    const b = e.target.closest("button");
    if (!b || b.disabled) return;
    const d = b.dataset;
    if (d.cohero) { cq.hero = coHeroes().find(h => String(h.slot) === d.cohero) || null; coRender(); return; }
    if (d.cogo) {
      if (!cq.hero) { cq.err = "Pick who you're playing as first."; coRender(); return; }
      if (d.cogo === "solo") { cq.s = null; coStart("solo", "A", ""); return; }
      if (d.cogo === "host") { cq.s = null; coStart("cloud", "A", coNewCode()); return; }
      if (d.cogo === "local") { if (typeof BroadcastChannel !== "function") { cq.err = "This browser can't link two windows."; coRender(); return; } cq.s = null; coStart("local", "A", coNewCode()); return; }
      return;
    }
    if (d.coresume) {
      const r = cq.pend; cq.pend = null;
      if (!r) return;
      if (r.role === "A") { cq.s = r.s; cq.hero = r.s.roles.A; coStart(r.kind, "A", r.code); }
      else { cq.hero = r.hero; coStart(r.kind, "B", r.code); }
      return;
    }
    if (d.codrop) { cq.pend = null; try { localStorage.removeItem(CO_KEY); } catch (x) {} coRender(); return; }
    if (d.coleave) { coLeave(); return; }
    if (d.cocopy) { const t = d.cocopy; try { navigator.clipboard.writeText(t); b.textContent = "Copied"; } catch (x) {} return; }
    if (d.copick != null) { coDo({ k: "pick", i: +d.copick }); return; }
    if (d.copass) { coDo({ k: "pass" }); return; }
    if (d.cospot) { coDo({ k: "spot", id: d.cospot }); return; }
    if (d.codone) { coDo({ k: "done" }); return; }
    if (d.coq) {
      cq.qs = cq.qs || [];
      const i = cq.qs.indexOf(d.coq);
      if (i >= 0) cq.qs.splice(i, 1); else if (cq.qs.length < 2) cq.qs.push(d.coq);
      if (cq.qs.length === 2) { coDo({ k: "says", ids: cq.qs.slice() }); cq.qs = []; }
      else coRender();
      return;
    }
    if (d.costand) { coDo({ k: "stand", id: d.costand }); return; }
    if (d.covote != null) { coDo({ k: "vote", i: +d.covote }); return; }
    if (d.coagain) { coLeave(); return; }
  }
  function coSetup() {
    const heroes = coHeroes(), relay = coRelay();
    let h = '<p class="pv-note">A killer is moving through the river towns. They don\'t just kill people: they take each one\'s place for twelve days, then move on. Two strangers get the same letter, torn down the middle. You hold one half. Neither of you can finish this alone.</p>';
    if (cq.pend) h += '<div class="pv-side"><p class="pv-eye">A game in progress</p><p class="pv-note">' + (cq.pend.role === "A" ? "Your room" + (cq.pend.code ? " " + esc(cq.pend.code) : "") + ", " + esc(CO_STEPS[cq.pend.s.step] ? CO_STEPS[cq.pend.s.step].title.toLowerCase() : "the end") + ", day " + cq.pend.s.day + "." : "Room " + esc(cq.pend.code) + ", as the right half.") + '</p><div class="pv-acts"><button type="button" class="primary" data-coresume="1">Pick it up again</button><button type="button" class="ghost" data-codrop="1">Let it go</button></div></div>';
    h += '<div class="pv-side"><p class="pv-eye">Who are you playing as?</p><div class="pv-chips">' + heroes.map(x => '<button type="button" class="map-link pv-pick" data-cohero="' + x.slot + '" aria-pressed="' + (!!cq.hero && cq.hero.slot === x.slot) + '"><span class="pv-hl">' + coHeroLine(x) + "</span></button>").join("") + '</div><p class="pv-note">Your hero keeps the gold and what the town remembers. Nothing is lost.</p></div>';
    h += '<div class="pv-sides"><div class="pv-side"><p class="pv-eye">With a friend, online</p>';
    if (relay) h += '<p class="pv-note">Make a room and send your friend the code. You hold the left half of the letter.</p><div class="pv-acts"><button type="button" class="primary" data-cogo="host">Make a room</button></div>' +
      '<form class="pv-paste" data-cojoin="cloud"><label for="undCode">Or join a friend\'s room</label><span class="pv-row"><input id="undCode" autocomplete="off" spellcheck="false" maxlength="5" placeholder="Five letters" value="' + esc(cq.joinCode || "") + '"><button type="submit">Join</button></span></form>';
    else h += '<p class="pv-note">Live rooms open as soon as the room server is switched on. Until then, try it in two windows on this device, or play alone with Tyra.</p>';
    h += '</div><div class="pv-side"><p class="pv-eye">Alone</p><p class="pv-note">Tyra Quillon holds the other half. Ask her for it when you need it, but every ask costs a day.</p><div class="pv-acts"><button type="button" class="primary" data-cogo="solo">Play alone, with Tyra</button></div></div></div>';
    h += '<details class="co-more"><summary>Two windows on this device</summary><p class="pv-note">To try it out: make a room here, then open the game in a second window, open The Understudy there, and join with the code.</p><div class="pv-acts"><button type="button" data-cogo="local">Make a room on this device</button></div><form class="pv-paste" data-cojoin="local"><label for="undCodeL">Join a room on this device</label><span class="pv-row"><input id="undCodeL" autocomplete="off" spellcheck="false" maxlength="5" placeholder="Five letters"><button type="submit">Join</button></span></form></details>';
    return h;
  }
  function coPips(day) {
    let h = '<span class="co-pips" role="meter" aria-label="Day ' + day + " of " + CO_DAYS + '" aria-valuenow="' + day + '" aria-valuemin="1" aria-valuemax="' + CO_DAYS + '">';
    for (let i = 1; i <= CO_DAYS; i++) h += '<i class="' + (i < day ? "gone" : i === day ? "now" : "") + '"></i>';
    return h + "</span>";
  }
  function coGame() {
    const s = cq.s, r = cq.role, o = r === "A" ? "B" : "A", st = CO_STEPS[s.step];
    const me = s.roles[r], mate = s.roles[o];
    let h = '<div class="co-bar"><span>' + (s.day > CO_DAYS ? "<b>Past the twelfth day</b>" : "<b>Day " + s.day + "</b> of " + CO_DAYS) + "</span>" + coPips(s.day) + "</div>";
    h += '<p class="co-who">' + (r === "A" ? "Left half" : "Right half") + ": <b>" + esc(me ? me.n : "you") + "</b> · " + (s.solo ? "with Tyra" : mate ? "with <b>" + esc(mate.n) + "</b>" : "waiting for your partner") + (cq.kind !== "solo" ? " · room <b>" + esc(cq.code) + "</b>" + (cq.peer ? ' <span class="co-on">connected</span>' : ' <span class="co-off">not here</span>') : "") + "</p>";
    if (cq.err) h += '<p class="pv-err">' + esc(cq.err) + "</p>";
    if (!s.joined) {
      const link = location.origin + location.pathname + "#co-" + cq.code;
      return h + '<div class="pv-side"><p class="pv-eye">Waiting for your partner</p><p class="co-code">' + esc(cq.code) + '</p><p class="pv-note">' + (cq.kind === "local" ? "Open the game in a second window, open The Understudy, and join this code from <i>Two windows on this device</i>." : "Send your friend this code. They open The Understudy and join it, or open this link:") + "</p>" + (cq.kind === "cloud" ? '<div class="pv-acts"><button type="button" data-cocopy="' + esc(cq.code) + '">Copy the code</button><button type="button" data-cocopy="' + esc(link) + '">Copy the link</button></div>' : "") + '<div class="pv-acts"><button type="button" class="ghost" data-coleave="1">Close the room</button></div></div>';
    }
    if (s.step === "end") return h + coEnd();
    h += '<div class="co-step"><p class="pv-eye">Act I · The Ferryman Who Couldn\'t Swim</p><h3>' + st.title + "</h3><p>" + st.intro + "</p></div>";
    h += '<div class="pv-sides"><div class="pv-side co-half co-' + r + '"><p class="pv-eye">Your half</p>' + st.half(r) + coMine(s, r) + "</div>";
    const told = s.passed[o] || (s.solo && s.passed.A);
    if (st.kind === "agree") {
      h += '<div class="pv-side co-half co-' + o + '"><p class="pv-eye">' + (s.solo ? "Tyra's half" : "Your partner's half") + "</p>" + (told ? st.half(o) : '<p class="pv-note">' + (s.solo ? "Tyra has it in her coat. Asking her to read it out takes a day." : "Only your partner can see it. Talk it through, or have them write it out for you, which takes a day.") + "</p>" + (s.solo ? '<div class="pv-acts"><button type="button" data-copass="1">Ask Tyra for her half (1 day)</button></div>' : "")) + "</div>";
    } else h += coMate(s, r);
    h += "</div>";
    if (!s.solo && st.kind === "agree" && !s.passed[r]) h += '<div class="pv-acts"><button type="button" class="ghost" data-copass="1">Write out my half for my partner (1 day)</button></div>';
    h += coActs(s, r, st);
    h += '<ul class="pv-log co-log" aria-live="polite">' + s.log.slice(0, 8).map(t => "<li>" + esc(t) + "</li>").join("") + "</ul>";
    h += '<div class="pv-acts"><button type="button" class="ghost" data-coleave="1">' + (cq.kind === "solo" ? "Give up this run" : "Leave the room") + "</button></div>";
    return h;
  }
  // What you've gathered in the split step, shown on your own half from then on.
  function coMine(s, r) {
    if (s.step === "letter" || s.step === "ledger" || s.step === "split") return "";
    const got = r === "A" ? CO_WATCH.filter(w => s.spots.A.includes(w.id)) : CO_SEARCH.filter(w => s.spots.B.includes(w.id));
    return got.length ? '<details class="co-notes" open><summary>What you ' + (r === "A" ? "saw" : "found") + "</summary><ul>" + got.map(w => "<li><b>" + w.name + ".</b> " + w.txt + "</li>").join("") + "</ul></details>" : "";
  }
  function coMate(s, r) {
    const o = r === "A" ? "B" : "A";
    if (s.step === "split") {
      const n = s.spots[o].length;
      return '<div class="pv-side"><p class="pv-eye">' + (s.solo ? "Tyra" : "Your partner") + "</p><p class=\"pv-note\">" + (s.solo ? "Tyra is going through the ferry house. She'll be done when you are." : s.done[o] ? "Done, after " + n + (n === 1 ? " day." : " days.") : n ? n + " picked so far." : "Picking where to go.") + "</p></div>";
    }
    const told = s.passed[o] || (s.solo && s.passed.A);
    const got = o === "A" ? CO_WATCH.filter(w => s.spots.A.includes(w.id)) : CO_SEARCH.filter(w => s.spots.B.includes(w.id));
    let h = '<div class="pv-side"><p class="pv-eye">' + (s.solo ? "What Tyra found" : "What your partner " + (o === "A" ? "saw" : "found")) + "</p>";
    if (told) h += got.length ? "<ul class=\"co-said\">" + got.map(w => "<li><b>" + w.name + ".</b> " + w.txt + "</li>").join("") + "</ul>" : '<p class="pv-note">Nothing.</p>';
    else h += '<p class="pv-note">' + (s.solo ? "Tyra hasn't told you yet." : "Talk it through, or have them write it out, which takes a day.") + '</p><div class="pv-acts"><button type="button" data-copass="1">' + (s.solo ? "Ask Tyra what she found (1 day)" : "") + "</button></div>";
    if (!s.solo && !s.passed[r] && s.step !== "vote") h += '<div class="pv-acts"><button type="button" class="ghost" data-copass="1">Write out my notes for my partner (1 day)</button></div>';
    return (h + "</div>").replace('<div class="pv-acts"><button type="button" data-copass="1"></button></div>', "");
  }
  function coActs(s, r, st) {
    let h = '<div class="co-acts">';
    if (st.kind === "agree") {
      const mine = s.picks[r];
      h += "<p><b>" + st.ask + "</b>" + (s.solo ? "" : " You both have to pick the same answer.") + "</p><div class=\"co-opts\">" + st.opts.map((t, i) => '<button type="button" data-copick="' + i + '" aria-pressed="' + (mine === i) + '"' + (mine != null ? " disabled" : "") + ">" + t + "</button>").join("") + "</div>";
      if (mine != null && !s.solo) h += '<p class="pv-note">Waiting for your partner to pick.</p>';
    } else if (st.kind === "split") {
      const pool = r === "A" ? CO_WATCH : CO_SEARCH, mine = s.spots[r];
      h += '<div class="co-opts">' + pool.map(p => {
        const got = mine.includes(p.id);
        return '<button type="button" data-cospot="' + p.id + '"' + (got || s.done[r] || mine.length >= 3 ? " disabled" : "") + ' aria-pressed="' + got + '">' + p.name + (got ? "<small>" + p.txt + "</small>" : "") + "</button>";
      }).join("") + "</div>";
      if (!s.done[r] && mine.length) h += '<div class="pv-acts"><button type="button" class="primary" data-codone="1">That\'s enough, ' + mine.length + (mine.length === 1 ? " day" : " days") + "</button></div>";
      if (s.done[r] && !s.solo) h += '<p class="pv-note">Done. Waiting for your partner.</p>';
    } else if (st.kind === "confront") {
      if (r === "A") {
        const qs = CO_Q.filter(q => !q.need || coHas(s, q.need)), picked = cq.qs || [];
        h += '<p><b>Say two things.</b> ' + (s.says.length ? "Said. Waiting for your partner to get into place." : "") + '</p><div class="co-opts">' + qs.map(q => '<button type="button" data-coq="' + q.id + '" aria-pressed="' + (picked.includes(q.id) || s.says.includes(q.id)) + '"' + (s.says.length ? " disabled" : "") + ">" + q.name + "</button>").join("") + "</div>";
      }
      if (r === "B" || s.solo) {
        h += "<p><b>" + (s.solo ? "Where does Tyra wait?" : "Where do you wait?") + "</b> " + (s.stand && !s.solo ? "In place. Waiting for your partner to start talking." : "") + '</p><div class="co-opts">' + CO_STAND.map(x => '<button type="button" data-costand="' + x.id + '" aria-pressed="' + (s.stand === x.id) + '"' + (s.stand && !s.solo ? " disabled" : "") + ">" + x.name + "</button>").join("") + "</div>";
      }
    } else if (st.kind === "vote") {
      const clue = r === "A"
        ? (s.spots.A.includes("lock") ? "At the lock at dusk you saw him talk a long while with Nessa Moy, the lock-keeper, watching her hands." : "You never saw who he spent his evenings with.") + " This morning the lock-house lamp was lit before dawn. The potboy says Nessa never lights it before the bell."
        : (s.spots.B.includes("bed") ? "Eben's bed was never slept in, and there was lock-mud by the door. " : "") + "Simeon Garth the chandler sat the chapel vigil all night; twenty people saw him. The reeve was in Hollowmere till this morning.";
      h += '<div class="co-clue"><p class="pv-eye">What you know</p><p>' + clue + "</p></div><p><b>" + st.ask + "</b>" + (s.solo ? " Tyra will have her own idea." : " You each name someone. If you disagree, you split up.") + '</p><div class="co-opts">' + CO_SUSPECTS.map((t, i) => '<button type="button" data-covote="' + i + '" aria-pressed="' + (s.votes[r] === i) + '"' + (s.votes[r] != null ? " disabled" : "") + ">" + t + "</button>").join("") + "</div>";
      if (s.votes[r] != null && !s.solo) h += '<p class="pv-note">Waiting for your partner.</p>';
    }
    return h + "</div>";
  }
  function coEnd() {
    const s = cq.s, o = s.out || {};
    const talk = { broken: "You broke him", shaken: "You shook him", bluffed: "He bluffed you", late: "You were too late to face him" }[o.talk] || "";
    let h = '<div class="co-step"><p class="pv-eye">Act I · The Ferryman Who Couldn\'t Swim</p><h3>' + (o.grade === "Clean" ? "A clean trail" : o.grade === "Close" ? "A close trail" : "A cold trail") + "</h3>";
    h += "<ul class=\"co-said\"><li>" + talk + (o.caught ? ", and caught his satchel on the bridge." : ".") + "</li><li>" + (o.vote === "both" ? (s.solo ? "You and Tyra" : "You both") + " named Nessa Moy, and saw which road she took." : o.vote === "split" ? (s.solo ? "Tyra named Nessa Moy. You didn't." : "Only one of you named Nessa Moy.") : "Neither of you named Nessa Moy.") + "</li><li>Finished on day " + o.day + (s.argue ? ", after " + s.argue + (s.argue === 1 ? " argument" : " arguments") : "") + ".</li></ul>";
    h += "<p>" + (o.caught ? "Marged buries Eben's wedding ring under the ferry steps, because the river never gave him back. The torn page in the satchel names the next town in a hand you both know: <b>Hollowmere, the Glass Fair</b>."
      : "Marged keeps the ferry house lamp lit, in case. The ticket in the coat is all you have: <b>Hollowmere, the Glass Fair</b>.") + "</p>";
    h += '<p class="pv-note">' + (o.paidTo ? o.gold + " gold went to your hero in slot " + o.paidTo + ", and Murrow Staithe will remember how this went." : "Play from a save slot next time and your hero keeps " + o.gold + " gold.") + " Act II, the glassworks city, is coming.</p></div>";
    h += '<ul class="pv-log co-log">' + s.log.slice(0, 12).map(t => "<li>" + esc(t) + "</li>").join("") + "</ul>";
    h += '<div class="pv-acts"><button type="button" class="primary" data-coagain="1">Back to the room list</button></div>';
    return h;
  }
  function coRender() {
    if (!cq.open || !coEl("undBody")) return;
    const keep = document.activeElement && document.activeElement.closest && document.activeElement.closest("#und") ? document.activeElement.dataset : null;
    coEl("undBody").innerHTML = cq.s ? coGame() : cq.role === "B" && cq.link ? '<div class="pv-side"><p class="pv-eye">Joining room ' + esc(cq.code) + "</p><p class=\"pv-note\">" + (cq.err ? esc(cq.err) : cq.peer ? "Your partner is here. Getting their table ready…" : "Waiting for the host. They need the room open on their screen.") + '</p><div class="pv-acts"><button type="button" class="ghost" data-coleave="1">Stop</button></div></div>' : coSetup() + (cq.err ? '<p class="pv-err">' + esc(cq.err) + "</p>" : "");
    if (keep) { const k = Object.keys(keep)[0]; const b = k && coEl("und").querySelector("[data-" + k.replace(/[A-Z]/g, c => "-" + c.toLowerCase()) + '="' + keep[k] + '"]'); if (b && !b.disabled) b.focus(); }
  }
  function coSection() {
    const C = J.und;
    if (!C || !C.runs || !C.runs.length) return "";
    return "<section><h3>The Understudy</h3><p class=\"j-sub\">The thriller for two, across every journey: " + C.runs.length + (C.runs.length === 1 ? " run" : " runs") + ".</p><table><thead><tr><th>Act</th><th>With</th><th>Trail</th><th>Day</th></tr></thead><tbody>" +
      C.runs.slice(0, 10).map(x => "<tr><td>" + roman(x.act) + "</td><td>" + esc(x.with || "") + "</td><td>" + x.grade + "</td><td>" + x.day + "</td></tr>").join("") + "</tbody></table></section>";
  }
  window.addEventListener("hashchange", () => { const m = /^#co-([A-Z0-9]{5})$/.exec(location.hash); if (m) coOpen(m[1]); });
