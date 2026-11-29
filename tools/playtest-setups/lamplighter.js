// The Lamplighter's Round (NEWS v171): a level-30 Inquirer sent past the siege of Rahdaria onto the roads
// back, who then plays all six cases straight through (each letter accepted), and goes on to the roads back.
//   node tools/playtest.js --setup tools/playtest-setups/lamplighter.js --steps 4000
{ const askCalling0 = askCalling;
askCalling = async function () {
  askCalling = askCalling0;
  S.cl = { k: "axe", b: {}, rk: clRank(), uses: 0, heard: [] };
  S.part = 62; S.roamEnd = 62; S.axe = true; S.roam = true;
  S.lv = 30; S.maxHp = 110; S.hp = 110; S.coins += 400;
  S.detective = true; S.rh = Object.assign(S.rh || {}, { done: true, branch: "flood", rep: 60, eyes: 3 });
  save(); renderSheet();
  const T = { lastwell: { name: "Lastwell", reg: "lastwell" } };
  for (let i = 0; i < 6; i++) await llOffer({ name: "Lastwell", reg: "lastwell" });
  await llTown({ name: "Rahdaria", reg: "rahdaria" });
  await roamHub();
};
}
"an Inquirer past the siege, playing the Lamplighter's Round from the first letter";
