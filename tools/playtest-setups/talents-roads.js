// Talent tables for every calling (NEWS v168): a level-30 calling (CT_K, default the Dreadbloom Warden) sent
// straight out onto the roads back with gold and 10 talent points, so the bot opens the talent card, spends
// and unlearns, and fights road fights with the talents on.
//   node tools/playtest.js --setup tools/playtest-setups/talents-roads.js --steps 800 --prefer "Your talents|Walk the old roads"
askCalling = async function () {
  const k = (typeof window !== "undefined" && window.CT_K) || "bloom";
  S.cl = { k, b: {}, rk: 4, uses: 0, heard: [], path: "edge", wake1: true };
  S.axe = true; S.lv = 30; S.maxHp = 90; S.hp = 90;
  S.coins += 900; S.part = 40; S.roamEnd = 40;
  save(); renderSheet();
  await vcTalCard();
  await roamHub();
};
"the calling card sends a calling straight out onto the roads back with its talent table open";
