// Mount Ruhmarra (NEWS v239): a level-46 hero who has finished The Drawn Sea (and The Lost Hand, with the deeds
// given back and Grell square), sent into the last part of the Drawn Sea, which now goes on to Part CLXIX.
// The star chart is dealt by the seed.
//   node tools/playtest.js --setup tools/playtest-setups/ruhmarra.js --steps 8000
//   add --prefer "Take Saffi|Go down to it|Give it to the Guest" to walk the Guest's road
askCalling = async function () {
  S.cl = { k: "axe", b: {}, rk: clRank(), uses: 0, heard: [] };
  S.lv = 46; S.maxHp = 181; S.hp = 181; S.coins += 900; S.axeSpent = true;
  Object.assign(lh(), { on: true, done: true, land: "give", grell: "square" });
  Object.assign(eb(), { on: true, done: true, end: ["open", "take", "give"][d(3) - 1], informer: "jen", accused: "jen", clues: ["pay"], saved: 2, day: calDay() - 6, truth: true });
  S.part = 167;
  save(); renderSheet();
};
"the calling card sends a level-46 hero to the end of the Drawn Sea";
