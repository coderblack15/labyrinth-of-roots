// Five New Beasts (NEWS v206): meets the road beast of each new stretch (Half the East, The Welling, the Heart
// Beneath the Roots) and fights it, then one Rahdaria and one roads-back meeting to show the span keeps them apart.
//   node tools/playtest.js --setup tools/playtest-setups/new-beasts.js --stop 140 --steps 1500 --prefer "^Fight"
{ const askCalling0 = askCalling;
askCalling = async function () {
  askCalling = askCalling0;
  await askCalling0();
  S.axe = true; S.lv = 30; S.maxHp = 160; S.hp = 160; save(); renderSheet();
  for (const [part, reg] of [[77, "rahdaria"], [80, "rahdaria"], [101, "reach"], [103, "rahdaria"], [120, "roots"], [57, "rahdaria"], [3, "roots"]]) {
    S.part = part; S.hp = S.maxHp;
    await meetBeast(reg);
    await mech("NBTEST part " + part + " " + reg + " met " + S.met.slice(-1).join(","));
  }
  S.part = 0;
};
}
