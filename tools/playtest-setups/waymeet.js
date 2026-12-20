// The Waymeet (NEWS v216): a level-43 hero who has finished The Green Bough Adventurers (the kind way),
// sent straight into Part CLV. The liar and the quiet labyrinth are dealt by the seed.
//   node tools/playtest.js --setup tools/playtest-setups/waymeet.js --steps 6000
//   add --prefer "Follow the cairns|Listen at the stones|The tents of the lost|Call .* by name|Turn the Waymeet" for the long road
askCalling = async function () {
  S.cl = { k: "axe", b: {}, rk: clRank(), uses: 0, heard: [] };
  S.lv = 43; S.maxHp = 171; S.hp = 171; S.coins += 500; S.axeSpent = true;
  Object.assign(af(), { on: true, done: true, end: "sleep", keeper: "ursel", gorrow: "exposed", brazier: true, clues: ["char"] });
  Object.assign(gb(), { on: true, done: true, clues: ["wax", "yards", "register", "call"], holder: "maud", call: true, race: "first", helped: true, brede: true, order: true,
    seeds: { v: 6, rt: 4, n: 6 }, adv: "allied", sow: "calm", cub: "carry", took: 5, pact: "pact", end: "pact", day: calDay() - 10 });
  S.gear = S.gear || []; S.gear.push("gbcharter", "gbbriar", "gbseal");
  S.part = 154;
  save(); renderSheet();
};
"the calling card sends a level-43 hero into Part CLV";
