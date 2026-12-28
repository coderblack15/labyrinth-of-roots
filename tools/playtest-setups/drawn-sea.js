// The Drawn Sea (NEWS v223): a level-45 hero who has finished The Waymeet (raised the Wanderstone),
// sent into the last part of the Waymeet, which now goes on down the seventh door into Part CLXII.
// The informer is dealt by the seed.
//   node tools/playtest.js --setup tools/playtest-setups/drawn-sea.js --steps 8000
//   add --prefer "Pay their share|Trade them|Open the sluices" to walk the fair road
askCalling = async function () {
  S.cl = { k: "axe", b: {}, rk: clRank(), uses: 0, heard: [] };
  S.lv = 45; S.maxHp = 177; S.hp = 177; S.coins += 900; S.axeSpent = true;
  Object.assign(af(), { on: true, done: true, end: "sleep", clues: ["char"] });
  Object.assign(gb(), { on: true, done: true, holder: "maud", sow: "calm", pact: "pact", end: "pact", took: 5, seeds: { v: 6, rt: 4, n: 6 }, adv: "allied", day: calDay() - 40 });
  Object.assign(wm(), { on: true, done: true, liar: "hob", quiet: "wick", hands: { hob: true, teo: true }, hums: true, song: true, names: true, cairns: "true", teeth: 0,
    marks: { ok: true, wrongs: 0 }, turn: { wrong: 1 }, doors: { ok: true, wrong: 0, heard: 2 }, held: ["arne", "corrie", "pim", "lasse", "maddy", "sef"], end: ["raised", "slain", "sealed"][d(3) - 1], accused: "hob", liarFate: "mend", day: calDay() - 5 });
  S.gear = S.gear || []; S.gear.push("wmear", "wmlamp");
  S.part = 160;
  save(); renderSheet();
};
"the calling card sends a level-45 hero to the end of the Waymeet";
