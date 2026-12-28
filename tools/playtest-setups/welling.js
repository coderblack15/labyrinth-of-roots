// The Welling rewrite "The Frozen Hour" (NEWS v224): a level-41 hero who has finished Rimehold
// (Binding or Deep Melt by the dice), sent to Part C. The Hour's place is dealt by the seed.
// The bot cuts the water in the surges by clicking the tongues.
//   node tools/playtest.js --setup tools/playtest-setups/welling.js --steps 6000 --stop 104
//   add --prefer "Search for the Frozen Hour|Keep it for the eye|Give the eye back its hour" to walk the Hour road
askCalling = async function () {
  S.cl = { k: "axe", b: {}, rk: clRank(), uses: 0, heard: [] };
  S.lv = 41; S.maxHp = 160; S.hp = 160; S.coins += 600; S.axeSpent = true;
  Object.assign(rm(), { done: true, ending: d(2) === 1 ? "bind" : "melt" });
  S.part = 99;
  save(); renderSheet();
};
"the calling card sends a level-41 hero to the start of The Welling";
