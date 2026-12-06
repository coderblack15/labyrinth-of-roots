// Waspstill, the demolitions talent: a level-24 Axe-Sworn at a mine-maker's bench with iron and gold, so the
// bot meets Nance Tallow (the wasp), spends talent points on Waspstill, packs mines (3 to 5 at once),
// forges caltrops, makes grenades, the Hornet Sling and stones from every schematic, then goes out
// onto the roads back to throw them.
//   node tools/playtest.js --setup tools/playtest-setups/waspstill.js --steps 1500 \
//     --prefer "Keep still|Open your talent card|Waspstill|^Done|Work from your demolition|^Make |Pack a|Forge a bag|Throw a|Roll in|Sling a|Walk the old roads"
askCalling = async function () {
  S.cl = { k: "axe", b: {}, rk: 3, uses: 0, heard: [], path: null };
  S.axe = true; S.lv = 24; S.maxHp = 90; S.hp = 90;
  S.coins += 900; S.iron = 6; S.part = 40; S.roamEnd = 40;
  save(); renderSheet();
  await mineBench("rahdaria");
  ["pwasp", "swasp", "sling", "nest", "hive", "wflask", "fvial", "bladder", "knot", "quarry"].forEach(k => { if (!demoKnows(k)) { demoPlans().push(k); if (k === "sling") demoPlans().push("stone"); } });
  S.cl.tal = Object.assign(S.cl.tal || {}, { demo: 3 }); S.demo.ok = true;
  S.iron = 14; S.coins += 400;
  await mineBench("fen");
  Object.assign(demoKit(), { iwasp: 2, pwasp: 2, swasp: 1, nest: 1, hive: 1, stone: 6, wflask: 3, fvial: 3, bladder: 3, knot: 3, quarry: 2 }); demoS().sling = true;
  await roamHub();
};
"the calling card sends an Axe-Sworn to a mine-maker's bench, then onto the roads back";
