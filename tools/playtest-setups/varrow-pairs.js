// The Varrow Pairs, dual-wield (NEWS v225): a level-20 hero on the roads back with a shield and all six
// pairs (dropped through pairDrop), the lightning pair in hand, sent to fight on the roads.
//   node tools/playtest.js --setup tools/playtest-setups/varrow-pairs.js --steps 1500 --prefer "Hammer and Edge|Strike|Swing|attack"
askCalling = async function () {
  S.cl = { k: "axe", b: {}, rk: clRank(), uses: 0, heard: [] };
  S.axe = true; S.lv = 20; S.maxHp = 90; S.hp = 90; S.coins += 300; S.shield = true;
  for (let i = 0; i < 6; i++) { pw().dry = 99; add(el("p", "mech loot find", "Found: " + pairDrop() + ".")); }
  const k = "L" + armLoot().find(x => x.pw === "lightning").id;
  wield(k);
  add(el("p", "mech", "AC with the pair in hand: " + acNow() + " (shield on your back). Pairs carried: " + armLoot().filter(x => x.b === "pair").length + "."));
  S.part = 60; S.roamEnd = 60; S.roam = true;
  save(); renderSheet();
  await roamHub();
};
"The Varrow Pairs on the roads back";
