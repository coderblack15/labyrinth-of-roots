// The Unrolling Country (NEWS v233): a level 30 hero on the roads back, every region open.
// Press the compass to keep walking:
//   node tools/playtest.js --setup tools/playtest-setups/unrolling.js --steps 3000 --prefer "Walk the Unrolling Country|Unroll the ink again|^[↖↑↗←→↙↓↘]$"
askCalling = async function () {
  S.cl = { k: "axe", b: {}, rk: clRank(), uses: 0, heard: [] };
  S.lv = 30; S.maxHp = 150; S.hp = 150; S.coins += 400; S.potions = 4;
  S.part = 120; S.roamEnd = 120; S.roam = true;
  save(); renderSheet();
  await roamHub();
};
"The Unrolling Country";
