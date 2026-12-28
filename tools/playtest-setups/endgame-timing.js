// Endgame timing (2026-12-28): a level 50 hero past the Underdream with a realistic HP pool and a company
// climbs to 60 the way a player would: road fights (half XP past 50) until 51, then Deep Cascade runs, and
// each Wakeless as soon as it opens. Every run prints a TIME line (level, XP, Falls, clicks, words shown)
// into S.__time and on the console (TIMETEST lines), so you can see what filled the climb.
//   node tools/playtest.js --setup tools/playtest-setups/endgame-timing.js --steps 60000 --prefer "^Go down the stair|^Go down to Fall|^Wake it|^Rest on the landing"
askCalling = async function () {
  S.cl = { k: "axe", b: {}, rk: clRank(), uses: 0, heard: [] };
  S.lv = 50; S.xp = 0; S.maxHp = 232; S.hp = 232; S.potions = 6; S.axeSpent = true; S.coins += 500;
  S.part = 167; S.roamEnd = 167; S.roam = true; S.underdream = true; S.cascade = true;
  Object.assign(co(), { burr: { bond: 2, name: "Burr" }, merc: "wenna" });
  save(); renderSheet();
  const W = window.__tm = window.__tm || { clicks: 0, words: 0 };
  document.addEventListener("click", () => W.clicks++, true);
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1 && !n.closest("button")) W.words += (n.innerText || "").split(/\s+/).filter(Boolean).length; }))).observe(document.getElementById("story"), { childList: true });
  const T = S.__time = [];
  let c0 = 0, w0 = 0, x0 = 0;
  const xpTot = () => { let t = 0; for (let L = 50; L < lv(); L++) t += xpNeed(L); return t + (S.xp || 0); };
  const note = (what, extra) => { const r = { what, lv: lv(), xp: xpTot(), gain: xpTot() - x0, clicks: W.clicks - c0, words: W.words - w0, hp: S.maxHp, ...extra }; T.push(r); c0 = W.clicks; w0 = W.words; x0 = xpTot(); console.info("TIMETEST " + JSON.stringify(r)); return mech("TIME " + JSON.stringify(r)); };
  let guard = 0;
  while (lv() < 51 && guard++ < 200) {
    try { roamFight = true; await meetBeast(roamRegions()[d(roamRegions().length) - 1], { forced: true }); } catch (e) { if (e !== FALLEN) throw e; foeEnd(true); } finally { roamFight = false; }
    S.hp = S.maxHp; await lvNews();
    await note("road");
  }
  while (lv() < 60 && guard++ < 400) {
    const open = WK_ORDER.find(id => wkOpen(id) && !wkBeat(id));
    if (open) {
      try { await wkFight(open); } catch (e) { if (e !== FALLEN) throw e; foeEnd(true); }
      S.hp = S.maxHp; await lvNews();
      await note("wakeless-" + open, { won: wkBeat(open) });
      continue;
    }
    const q = S.dq ? S.dq.deepest || 0 : 0;
    await dqHub();
    S.hp = S.maxHp; await lvNews();
    await note("deep", { deepest: S.dq && S.dq.deepest, runs: S.dq && S.dq.runs, ds: S.ds ? JSON.stringify(S.ds.own) : "" });
  }
  await note("done", { totalClicks: W.clicks, totalWords: W.words });
  await roamHub();
};
"Endgame timing";
