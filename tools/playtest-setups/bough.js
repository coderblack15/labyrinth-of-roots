// The Last Green Bough (NEWS v213): a level-41 hero who has finished Ashford (the Hollower asleep, set
// OB_END to "led" to meet the thing from Smeath on the trail), sent to Hearthwatch for Prudence Loame's
// mission and then to Braidwater again and again until it ends one way or another.
//   node tools/playtest.js --setup tools/playtest-setups/bough.js --steps 4000 \
//     --prefer "Take the mission|Jump the stones|Drink at|Read the Historic|Follow the sap|Take a core|Watch the Moot|Call a Moot|Acquire Old Marrow"
const OB_END = "sleep";
askCalling = async function () {
  S.cl = { k: "axe", b: {}, rk: clRank(), uses: 0, heard: [] };
  S.lv = 41; S.maxHp = 165; S.hp = 165; S.coins += 400; S.axeSpent = true; S.dress = 3;
  Object.assign(af(), { on: true, done: true, end: OB_END, keeper: "ursel", gorrow: "exposed", brazier: OB_END === "sleep", caches: 3, clues: ["char", "shards", "ledger"] });
  S.part = 146; S.roamEnd = 146; S.roam = true;
  save(); renderSheet();
  const T = (n) => townsOpen().find(t => t.name === n);
  for (let i = 0; i < 30 && !(S.ob && S.ob.end); i++) {
    S.hp = S.maxHp;
    await townVisit(T("Hearthwatch"));
    if (S.ob && S.ob.on && !S.ob.end) await townVisit(T("Braidwater"));
    await obTick();
    calDawn(1);
  }
  if (S.ob && S.ob.end) { await townVisit(T("Hearthwatch")); await townVisit(T("Braidwater")); }
  await roamHub();
};
"Hearthwatch and Braidwater, again and again";
