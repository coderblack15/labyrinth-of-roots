// The rope ring: a Kithcaller with three kith, sent from town to town on market days, so the bot can
// play kith bouts against the seven keepers, the Warden, the handlers' bout and the Unbridled.
//   node tools/playtest.js --setup tools/playtest-setups/rope-ring.js --steps 4000 \
//     --prefer "The rope ring|Challenge|Face the Rope Warden|Tell him no|Look in his|Show the keepers|Go after"
askCalling = async function () {
  S.cl = { k: "kith", b: {}, rk: clRank(), uses: 0, heard: [] };
  S.lv = 30; S.coins += 400; S.cl.feed = 6; S.part = 40; S.roamEnd = 40;
  kithList().push({ u: "kA", id: "hound", nm: "Ash", bond: 5, wins: 6, day: 0, g: { h: 4, f: 3, a: 3, w: 5 }, taught: ["flank", "speak"] },
    { u: "kB", id: "crab", nm: "Brack", bond: 4, wins: 4, day: 0, taught: ["stay"] }, { u: "kC", id: "brackray", nm: "Spark", bond: 3, wins: 2, day: 0 });
  save(); renderSheet();
  const towns = Object.values(TOWNS).flat().filter(T => T.kind === "town");
  for (let i = 0; i < 60; i++) {
    while (!calMarket()) calDawn(1);
    await townVisit(towns[i % towns.length]);
    calDawn(1);
  }
  await roamHub();
};
"the calling card sends a Kithcaller from market to market";
