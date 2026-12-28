// The Varrow forge (NEWS v225): a level-20 hero on the roads back with three pairs and 3,000 gold,
// sent straight to the forge from the first town with a smith.
//   node tools/playtest.js --setup tools/playtest-setups/varrow-forge.js --steps 400
askCalling = async function () {
  S.cl = { k: "axe", b: {}, rk: clRank(), uses: 0, heard: [] };
  S.axe = true; S.lv = 20; S.maxHp = 90; S.hp = 90; S.coins = 3000; S.shield = true;
  ["fire", "ice", "shadow"].forEach(pairMake);
  S.part = 60; S.roamEnd = 60; S.roam = true;
  save(); renderSheet();
  await vfTownDo("vf:forge", townsOpen().find(t => t.has.includes("smith")));
  await roamHub();
};
"The Varrow forge";
