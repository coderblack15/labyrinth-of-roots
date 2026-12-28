// The Four Who Dreamed It (NEWS v232): a level 60 hero past the Underdream, with Burr, Tyra and a sellsword,
// goes to find all four Wakeless from the hub, so each story runs first, then its fight. The bot makes the choices.
// Whether a watcher solves every puzzle the moment it appears, or leaves them to the bot's random tapping,
// depends on the seed (the line "solve puzzles: true/false" says which).
// Each check prints a WQTEST line (OK or BAD) and lands in S.__wq.
//   node tools/playtest.js --seed 1 --setup tools/playtest-setups/wakeless-arcs.js --steps 900 --prefer "^Wake it|^Find The|^Go down to The"
askCalling = async function () {
  S.cl = { k: "axe", b: {}, rk: clRank(), uses: 0, heard: [] };
  S.lv = 60; S.xp = 0; S.maxHp = 900; S.hp = 900; S.potions = 6; S.axeSpent = true; S.coins += 600;
  S.part = 167; S.roamEnd = 167; S.roam = true; S.underdream = true; S.cascade = true;
  Object.assign(co(), { burr: { bond: 2, name: "Burr" }, merc: "wenna" });
  save(); renderSheet();
  const SOLVE = Math.random() < 0.5;
  const note = (ok, t) => { (S.__wq = S.__wq || []).push((ok ? "OK " : "BAD ") + t); console.info("WQTEST " + (ok ? "OK " : "BAD ") + t); return mech("WQTEST " + (ok ? "OK " : "BAD ") + t); };
  await note(true, "solve puzzles: " + SOLVE);
  if (SOLVE) {
    const click = (b) => b && !b.disabled && b.click();
    const solve = (box) => {
      const what = box.querySelector(".what").textContent, btn = (t) => [...box.querySelectorAll("button")].find(b => b.textContent.includes(t));
      if (what === "The sleepers' verse") { WQ_VERSE.forEach((t, i) => click([...box.querySelectorAll(".wq-lines button")].find(b => b.textContent.includes(i === 5 ? "name me" : t)))); click(btn("Read it back")); }
      else if (what === "Beating the bounds") { const D = S.wq.fallow.deal; [0, 1, 2, 3].filter(i => i !== D.twins[1]).slice(0, 2).forEach(i => click(btn(WQ_BOUNDS[i].walk))); click(btn(WQ_CLAIM[D.holder[0]].pos)); }
      else if (what === "Merewen's lullaby") { WQ_LULLABY.forEach(L => click([...box.querySelectorAll(".wq-lines button")].find(b => b.textContent.includes(L.t.slice(0, 18)) || (b.textContent.includes("only a hum") && !b.classList.contains("on"))))); click(btn("Sing it")); }
      else if (what === "The ringing-lock") {
        const goal = box.querySelector(".hint b").textContent.replace(/\s/g, ""), prev = { "1234": null }, q = ["1234"];
        while (q.length) { const s = q.shift(); if (s === goal) break; WQ_CHANGES.forEach(([, ch], k) => { const n = wqRingFrom(s.split(""), ch).join(""); if (!(n in prev)) { prev[n] = [s, k]; q.push(n); } }); }
        const path = []; for (let s = goal; prev[s]; s = prev[s][0]) path.unshift(prev[s][1]);
        path.forEach(k => click(btn("Swap the " + WQ_CHANGES[k][0])));
      }
    };
    new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1 && n.classList.contains("puzzle")) solve(n); }))).observe(document.getElementById("story"), { childList: true });
  }
  for (let t = 0; t < 12 && !WK_ORDER.every(wkBeat); t++) {
    try { await wkHub(); } catch (e) { if (e !== FALLEN) throw e; foeEnd(true); }
    S.hp = S.maxHp; renderSheet();
  }
  const Q = S.wq || {};
  await note(WK_ORDER.every(wqDone), "stories told: " + WK_ORDER.filter(wqDone).join(","));
  await note(WK_ORDER.every(wkBeat), "all beaten: " + JSON.stringify(S.wk));
  await note(!SOLVE || (Q.lull.verse && Q.fallow.ok && Q.bell.ok && Q.mother.sung), "puzzles: verse " + Q.lull?.verse + " bounds " + Q.fallow?.ok + " ring " + Q.bell?.ok + " lullaby " + Q.mother?.sung);
  await note(!!Q.lull?.way && !!Q.fallow?.give && !!Q.bell?.how && !!Q.mother?.end, "choices: " + [Q.lull?.way, Q.fallow?.give, Q.bell?.how, Q.mother?.end, Q.mother?.gift].join(","));
  await note(Q.lull?.way !== "guide" || Q.lull.corbie === "home" || !wkBeat("mother"), "Corbie: " + (Q.lull?.corbie || "not taken"));
  const lines = wqSixtyLines();
  await note(lines.length === 4 && !lines.some(l => /undefined/.test(l)), "sixty lines: " + lines.join(" | "));
  await note((S.echo?.seen || []).filter(k => k.startsWith("wq")).length >= 3, "echoes: " + (S.echo?.seen || []).filter(k => k.startsWith("wq")).join(","));
  await wkSixty();
  await wqEchoSixty();
  await note(hasAch("wqfour"), "feat wqfour " + hasAch("wqfour") + ", hush " + hasAch("wqhush"));
  for (const id of WK_ORDER) { try { await wkFight(id); } catch (e) { if (e !== FALLEN) throw e; foeEnd(true); } S.hp = S.maxHp; }
  await note(true, "re-wakes done: " + JSON.stringify(S.wk));
  await rwlHub();
  await roamHub();
};
"The Four Who Dreamed It";
