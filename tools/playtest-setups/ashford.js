// Ashford (NEWS v209): a level-40 Axe-Sworn who has finished the Sowers' Table, sent straight into Part CXLI
// with Burr in the company. The calling card starts the chapter.
//   node tools/playtest.js --setup tools/playtest-setups/ashford.js --steps 8000 --stop 147
// Set AF_BURR to false to play it with no animal (Tinder, Ursel Hode's dog, comes instead).
const AF_BURR = true;
askCalling = async function () {
  S.cl = { k: "axe", b: {}, rk: clRank(), uses: 0, heard: [] };
  S.lv = 40; S.maxHp = 160; S.hp = 160; S.coins += 600; S.axeSpent = true;
  S.lh = { on: true, done: true, side: "friend", gang: ["sable", "ysolde"], help: {}, gerrand: "amber", land: "give", boat: true, accused: "ossel", right: true, grell: "pick", cage: "safe" };
  delete S.ht; Object.assign(ht(), { on: true, done: true, end: "refuse" });
  S.dc = { on: true, done: true, saint: "caught", cases: {}, rep: {}, seen: [], halves: [] };
  Object.assign(tb(), { on: true, done: true, seeds: "sow", agnet: "down", climb: "clean", race: "first" });
  if (!AF_BURR) co().burr = false;
  S.part = 140;
  save(); renderSheet();
};
"the calling card sends a level-40 Axe-Sworn into Part CXLI";
