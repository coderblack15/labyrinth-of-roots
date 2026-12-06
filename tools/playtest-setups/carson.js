// Taylor's Peace: a level-28 hero on the roads back after the Siege of Rahdaria (Vantry caught), sent
// straight to Holloway Stand again and again, so the bot can meet Troy Taylor, drill, see the farms,
// get the letter and end it one way or another.
//   node tools/playtest.js --setup tools/playtest-setups/carson.js --steps 4000 \
//     --prefer "Ride out to Holloway|Take the clean road|Stand the dawn muster|Go out to|Watch Taylor|Break the Watch|Call Taylor|Kill the light|Press him"
askCalling = async function () {
  S.cl = { k: "kith", b: {}, rk: clRank(), uses: 0, heard: [] };
  S.axe = true; S.lv = 28; S.maxHp = 100; S.hp = 100; S.coins += 300; S.part = 70; S.roamEnd = 70;
  S.rh = S.rh || {}; S.rh.solved = S.rh.solved || {}; S.rh.vantry = "caught";
  save(); renderSheet();
  for (let i = 0; i < 40 && !(S.tc && S.tc.end); i++) {
    S.hp = S.maxHp;
    await tcHub();
    calDawn(1);
  }
  await roamHub();
};
"Holloway Stand, again and again";
