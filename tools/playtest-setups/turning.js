// The Turning House (NEWS v220): checks that turning keeps HP, kit and talents straight, then knocks at the
// door for real so the bot can take the card. Each check prints a TURNTEST line (OK or BAD) on the page and
// in S.__tt (final.json).
//   node tools/playtest.js --setup tools/playtest-setups/turning.js --stop 141 --steps 300
{ const askCalling0 = askCalling;
askCalling = async function () {
  askCalling = askCalling0;
  await askCalling0();
  S.cl = { k: "axe", b: {}, rk: clRank(), uses: 0, heard: [] };
  S.lv = 40; S.maxHp = 160; S.hp = 160; S.axe = true; S.axeSpent = true;
  S.gear = (S.gear || []).filter(g => !Object.values(CALLINGS).some(C => C.gear === g)); S.gear.push(CALLINGS.axe.gear);
  const M = S.maxHp;
  S.cl.tal = { axe_00: 2 }; S.maxHp += ctFx("hp"); S.hp = S.maxHp;
  const note = (ok, t) => { (S.__tt = S.__tt || []).push((ok ? "OK " : "BAD ") + t); return mech("TURNTEST " + (ok ? "OK " : "BAD ") + t); };
  const kit = (k) => S.gear.includes(CALLINGS[k].gear);
  await note(S.maxHp === M + 6, "talent HP paid in: " + S.maxHp);
  clSwitch("kith");
  await note(S.cl.k === "kith" && S.maxHp === M - 6 && !kit("axe") && kit("kith") && S.clKept.axe, "axe -> kith: " + S.maxHp + " (want " + (M - 6) + ")");
  clSwitch("bloom");
  await note(S.cl.k === "bloom" && S.maxHp === M - 2 && kit("bloom") && !kit("kith") && S.clKept.kith, "kith -> bloom: " + S.maxHp + " (want " + (M - 2) + ")");
  clSwitch("axe");
  await note(S.cl.k === "axe" && S.maxHp === M + 6 && S.cl.tal.axe_00 === 2 && !S.clKept.axe && kit("axe") && !kit("bloom"), "bloom -> axe (back): " + S.maxHp + " (want " + (M + 6) + ") talents " + JSON.stringify(S.cl.tal));
  clSwitch("axe");
  await note(S.maxHp === M && !Object.keys(S.cl.tal).length && !S.cl.path, "axe again: " + S.maxHp + " (want " + M + ")");
  await note((S.cl.was || []).join() === "axe,kith,bloom" && S.cl.turns === 4, "was " + (S.cl.was || []).join() + " turns " + S.cl.turns);
  clSwitch("voice");
  await note(S.cl.k === "voice" && String(S.wpn).startsWith("L"), "axe -> voice holds a stone: " + S.wpn);
  clSwitch("axe");
  await note(S.wpn === "axe" && S.maxHp === M, "voice -> axe takes up the axe: " + S.wpn + ", " + S.maxHp);
  await note(S.hp >= 1 && S.hp <= S.maxHp, "HP in range: " + S.hp + "/" + S.maxHp);
  // and for real, from a town on the roads back
  S.coins = 1200; S.part = 140; S.roam = true; S.roamEnd = 140;
  const T = townsOpen().find(t => t.kind === "town");
  await note(!!T, "a town to knock in: " + (T && T.name));
  if (T) await clTurnDo(T);
  await note(S.coins === 1200 || S.coins === 700, "paid: " + S.coins + " gold left, now a " + CALLINGS[S.cl.k].name);
  S.part = 0; S.roam = false;
};
}
