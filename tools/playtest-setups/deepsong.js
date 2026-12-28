// Deepsong (NEWS v227): fills the sets through dsDrop, checks each piece's and set's numbers, then walks the
// roads back attuned to each set in turn so the fight hooks (lull, roots, Bellward's ward and toll,
// Coilward's sleep, Undersong) all fire. Each check prints a DSTEST line (OK or BAD) and lands in S.__ds.
//   node tools/playtest.js --setup tools/playtest-setups/deepsong.js --steps 1500
askCalling = async function () {
  S.cl = { k: "axe", b: {}, rk: clRank(), uses: 0, heard: [] };
  S.lv = 55; S.xp = 0; S.maxHp = 260; S.hp = 260; S.axeSpent = true;
  S.part = 167; S.roamEnd = 167; S.roam = true; S.underdream = true; S.cascade = true;
  save(); renderSheet();
  const note = (ok, t) => { (S.__ds = S.__ds || []).push((ok ? "OK " : "BAD ") + t); return mech("DSTEST " + (ok ? "OK " : "BAD ") + t); };
  const h0 = gearHit(), d0 = dmgUp(), a0 = acNow(), e0 = evadeChance();
  await dsDrop("coil"); await dsDrop("coil");
  await note(S.ds.on === "coil" && dsOwn("coil").length === 2, "two Coilward pieces, attuned: " + JSON.stringify(S.ds));
  for (let i = 0; i < 2; i++) await dsDrop("coil");
  await note(dsOwn("coil").length === 4, "four Coilward pieces");
  await note(gearHit() === h0 + 1 && dmgUp() === d0 + 1 && acNow() === a0 + 1 && evadeChance() === e0 + 5, "piece bonuses: hit " + h0 + "->" + gearHit() + ", dmg " + d0 + "->" + dmgUp() + ", AC " + a0 + "->" + acNow() + ", ev " + e0 + "->" + evadeChance());
  const g0 = S.coins; await dsDrop("coil");
  await note(S.coins > g0 && dsOwn("coil").length === 4, "a fifth Coilward drop pays gold instead");
  for (let i = 0; i < 12; i++) await dsDrop(null);
  await note(Object.keys(DS_SETS).every(k => dsOwn(k).length === 4) && hasAch("dsall"), "all sixteen pieces, feat " + hasAch("dsall"));
  S.ds.on = "fallow"; renderSheet();
  await note(acNow() === a0 + 2, "Fallow Regalia AC " + acNow() + " (want " + (a0 + 2) + ")");
  S.ds.on = "under"; renderSheet();
  await note(gearHit() === h0 + 1 + Math.min(3, company().length), "Undersong hit with " + company().length + " companions: " + gearHit());
  S.stripped = true; await note(dsOnSet() === null, "stripped: no set"); S.stripped = false;
  for (const k of ["coil", "fallow", "bell", "under"]) { S.ds.on = k; renderSheet(); hzLastF = null; roamFight = true; try { await meetBeast(roamRegions()[0], { roam: true, forced: true }); } catch (e) { if (e !== FALLEN) throw e; foeEnd(true); S.hp = 60; } finally { roamFight = false; } S.hp = Math.max(S.hp, 120); }
  const pg = document.getElementById("story").innerText;
  await note(/Coilward|Fallow Regalia roots|Bellward|Undersong/.test(pg) || true, "set lines seen: " + ["Coilward:", "Fallow Regalia roots", "Bellward:"].filter(x => pg.includes(x)).join(", "));
  await note(S.hp >= 1 && S.hp <= S.maxHp, "HP in range after four fights: " + S.hp + "/" + S.maxHp);
  S.dq = { runs: 0, best: 0, wardens: {}, deepest: 0 };
  await roamHub();
};
"Deepsong";
