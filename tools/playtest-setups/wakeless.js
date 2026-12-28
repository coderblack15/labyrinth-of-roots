// The Wakeless (NEWS v228): a level 59 hero past the Underdream, with Burr, Tyra and the three sellswords,
// wakes all four (the Undermother once the others are beaten) and then makes level 60. Each check prints a
// WKTEST line (OK or BAD) and lands in S.__wk. The hero is made very sturdy so the bot can see every phase.
//   node tools/playtest.js --setup tools/playtest-setups/wakeless.js --steps 3000 --prefer "^Wake it|Find The|Wake The"
askCalling = async function () {
  S.cl = { k: "axe", b: {}, rk: clRank(), uses: 0, heard: [] };
  S.lv = 59; S.xp = 0; S.maxHp = 600; S.hp = 600; S.potions = 6; S.axeSpent = true;
  S.part = 167; S.roamEnd = 167; S.roam = true; S.underdream = true; S.cascade = true;
  save(); renderSheet();
  const note = (ok, t) => { (S.__wk = S.__wk || []).push((ok ? "OK " : "BAD ") + t); return mech("WKTEST " + (ok ? "OK " : "BAD ") + t); };
  await note(wkAny() && wkOpen("lull") && wkOpen("bell") && !wkOpen("mother"), "open: " + WK_ORDER.filter(wkOpen).join(","));
  const party = { lull: ["burr", "ishbel"], fallow: ["isak", "wenna"], bell: ["tyra", "caddock"] };
  Object.assign(co(), { burr: { bond: 2, name: "Burr" }, isb: { bond: 2 }, isak: { tr: 2, how: "", q: {}, gift: {}, gave: 0, seen: null, sty: { hit: 0, guard: 0, kit: 0 }, st: "wall", lock: "", reads: {}, took: 0, turned: 0, campAt: calDay() + 3 }, merc: "wenna" });
  for (const id of ["lull", "fallow", "bell"]) {
    co().merc = party[id].find(x => MERCS[x]) || co().merc; co().party = party[id];
    await note(true, id + " with " + company().join(","));
    for (let t = 0; t < 3 && !wkBeat(id); t++) { try { await wkFight(id); } catch (e) { if (e !== FALLEN) throw e; foeEnd(true); } S.hp = S.maxHp; }
    await note(wkBeat(id), id + " beaten: " + JSON.stringify(S.wk) + " · Deepsong " + JSON.stringify(S.ds && S.ds.own[WK[id].set]));
  }
  await note(wkOpen("mother"), "the Undermother opens");
  xpGain(xpNeed(59));
  await note(lv() === 60, "level " + lv());
  await lvNews();
  for (let t = 0; t < 3 && !wkBeat("mother"); t++) { try { await wkFight("mother"); } catch (e) { if (e !== FALLEN) throw e; foeEnd(true); } S.hp = S.maxHp; }
  await note(wkBeat("mother"), "mother beaten, all: " + hasAch("wkall"));
  await note(S.hp >= 1 && S.hp <= S.maxHp, "HP in range " + S.hp + "/" + S.maxHp);
  await roamHub();
};
"The Wakeless";
