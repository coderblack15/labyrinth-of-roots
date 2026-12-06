// Painted at Last (NEWS v208): meets the Unmapped's two new beasts (the Margin-wolf and the Vellum-worm) and fights
// them, a Rahdaria meeting to show the span keeps them out, then a pack beast that now stands on the mat.
//   node tools/playtest.js --setup tools/playtest-setups/unmapped-beasts.js --stop 140 --steps 1500 --prefer "^Fight"
{ const askCalling0 = askCalling;
askCalling = async function () {
  askCalling = askCalling0;
  await askCalling0();
  S.axe = true; S.lv = 30; S.maxHp = 160; S.hp = 160; S.blessing = true; save(); renderSheet();
  for (const [part, reg] of [[84, "rahdaria"], [85, "rahdaria"], [87, "rahdaria"], [57, "rahdaria"], [3, "roots"]]) {
    S.part = part; S.hp = S.maxHp;
    await meetBeast(reg);
    await mech("UBTEST part " + part + " " + reg + " met " + S.met.slice(-1).join(",") + " blessing " + !!S.blessing + " wear " + ((S.arm && S.arm.w) || 0));
  }
  S.part = 0;
};
}
