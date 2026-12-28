// The Unworn Crown (NEWS v231): a level-30 hero on the roads back with a few mercies and a cruelty
// on the books, sent straight to Saint Ebrel's chapel, then out on the roads.
//   node tools/playtest.js --setup tools/playtest-setups/unworn-crown.js --steps 400
askCalling = async function () {
  S.cl = { k: "axe", b: {}, rk: clRank(), uses: 0, heard: [] };
  S.axe = true; S.lv = 30; S.maxHp = 140; S.hp = 140; S.coins = 500; S.shield = true;
  S.ansel = true; S.freed = true; S.breach = true; S.fixerBad = true;
  S.part = 60; S.roamEnd = 60; S.roam = true;
  save(); renderSheet();
  await ucChapel();
  await roamHub();
};
"The Unworn Crown";
