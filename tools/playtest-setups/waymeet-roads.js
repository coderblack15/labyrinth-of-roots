// The Waymeet on the roads back (NEWS v216): a hero who raised the Wanderstone and named the liar, sent to
// the Fold and the Kneeling Stone to check the traces, then out onto the roads back.
//   node tools/playtest.js --setup tools/playtest-setups/waymeet-roads.js --steps 1500
askCalling = async function () {
  S.cl = { k: "axe", b: {}, rk: clRank(), uses: 0, heard: [] };
  S.lv = 45; S.maxHp = 177; S.hp = 177; S.coins += 600; S.axeSpent = true;
  Object.assign(af(), { on: true, done: true, end: "sleep", clues: ["char"] });
  Object.assign(gb(), { on: true, done: true, holder: "maud", sow: "calm", pact: "pact", end: "pact", took: 5, seeds: { v: 6, rt: 4, n: 6 }, adv: "allied", day: calDay() - 40 });
  Object.assign(wm(), { on: true, done: true, liar: "hob", quiet: "wick", hands: { hob: true, teo: true }, hums: true, song: true, names: true, cairns: "true", teeth: 0,
    marks: { ok: true, wrongs: 0 }, turn: { wrong: 1 }, doors: { ok: true, wrong: 0, heard: 2 }, held: ["arne", "corrie", "pim", "lasse", "maddy", "sef"], end: "raised", accused: "hob", liarFate: "mend", day: calDay() - 5 });
  S.gear = S.gear || []; S.gear.push("wmear", "wmlamp");
  S.part = 160; S.roamEnd = 160; S.roam = true;
  save(); renderSheet();
  const T = (n) => townsOpen().find(t => t.name === n);
  await townVisit(T("The Fold"));
  await townVisit(T("The Kneeling Stone"));
  await roamHub();
};
"the Fold and the Kneeling Stone after the chapter";
