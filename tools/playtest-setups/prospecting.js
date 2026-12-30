// Prospector's Gain (NEWS v236): a level-40 hero on the roads back with a pick, Ennet's ledger, ore in the
// pack, Rank III and Strike-Rich standing, sent to Ennet's cart again and again (deposits, the ledger,
// resonance in the seam), then out onto the roads back for fights with explosive resonance.
//   node tools/playtest.js --setup tools/playtest-setups/prospecting.js --steps 3000
askCalling = async function () {
  S.cl = { k: "axe", b: {}, rk: clRank(), uses: 0, heard: [] };
  S.lv = 40; S.maxHp = 160; S.hp = 160; S.coins += 2000; S.axeSpent = true;
  S.part = 153; S.roamEnd = 153; S.roam = true;
  S.skills = S.skills || []; S.skills.push("gain");
  const M = mn(); M.pick = true; M.seen = 1; M.ore = { emberspar: 8, rimeglass: 6, veinglass: 6, clearstone: 6, seamglass: 4, rootspar: 8, heartspar: 2 };
  const P = pg(); P.xp = 60; P.notice = 450; P.found = ["tap", "twin", "flask", "lattice"]; P.kit = { flask: 1, lattice: 1, salve: 1, whet: 3 }; P.trauma = 30;
  save(); renderSheet();
  console.log("rank " + pgRank() + " stand " + pgStand() + " mult " + pgSellMult().toFixed(2) + " hit pen " + pgTrPen());
  for (let i = 0; i < (window.__pgFights ? 0 : 6); i++) await mnHub();
  await roamHub();
};
"Prospector's Gain at Ennet's cart, then the roads back";
