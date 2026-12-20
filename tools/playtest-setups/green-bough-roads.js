// The Green Bough Adventurers on the roads back (NEWS v215): a hero who finished the chapter the kind way
// (Bough-Holder named, the Sow calmed, the pact made, the Charter granted), sent to Furrowgate, Green Bough and
// Hearthwatch to check the town traces and the Charter price, then out onto the roads back.
//   node tools/playtest.js --setup tools/playtest-setups/green-bough-roads.js --steps 1500
askCalling = async function () {
  S.cl = { k: "axe", b: {}, rk: clRank(), uses: 0, heard: [] };
  S.lv = 43; S.maxHp = 171; S.hp = 171; S.coins += 600; S.axeSpent = true;
  Object.assign(af(), { on: true, done: true, end: "sleep", keeper: "ursel", gorrow: "exposed", brazier: true, clues: ["char"] });
  Object.assign(gb(), { on: true, done: true, clues: ["wax", "yards", "register", "call"], holder: "maud", call: true, race: "first", helped: true, brede: true, order: true,
    seeds: { v: 6, rt: 4, n: 6 }, adv: "allied", sow: "calm", cub: "carry", took: 5, pact: "pact", end: "pact", day: calDay() - 70 });
  S.gear = S.gear || []; S.gear.push("gbcharter", "gbbriar", "gbseal");
  S.part = 153; S.roamEnd = 153; S.roam = true;
  save(); renderSheet();
  const T = (n) => townsOpen().find(t => t.name === n);
  console.log("charter price at Furrowgate x" + townMul(T("Furrowgate")) + ", Hearthwatch x" + townMul(T("Hearthwatch")) + ", Green Bough x" + townMul(T("Green Bough")));
  await townVisit(T("Furrowgate"));
  await townVisit(T("Green Bough"));
  await townVisit(T("Hearthwatch"));
  await roamHub();
};
"Furrowgate, Green Bough and Hearthwatch after the chapter";
