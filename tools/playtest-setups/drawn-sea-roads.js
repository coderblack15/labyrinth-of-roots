// The Drawn Sea on the roads back (NEWS v223): a hero who opened the sluices, cheated one picker and left
// most of the others, sent to Keelrow (twice) and the reef chapel to check the traces and the pickers.
//   node tools/playtest.js --setup tools/playtest-setups/drawn-sea-roads.js --steps 2000
askCalling = async function () {
  S.cl = { k: "axe", b: {}, rk: clRank(), uses: 0, heard: [] };
  S.lv = 46; S.maxHp = 180; S.hp = 180; S.coins += 900; S.axeSpent = true;
  Object.assign(wm(), { on: true, done: true, liar: "hob", quiet: "wick", hands: {}, end: "raised", held: [], accused: "hob", day: calDay() - 30 });
  Object.assign(eb(), { on: true, done: true, informer: "ker", clues: ["pay", "tide"], accused: "col", ledger: true, survey: true, pans: "true", chart: true, weir: "ok", truth: true,
    end: "open", saved: 2, murl: 2, pickers: { mylor: "fair", austell: "cheated", sib: "later", wrenna: "fair", cask: "fair" }, tw: { mylor: "tell", wrenna: "list", cask: "give" }, bonus: ["murlcup"], given: ["ebjar"], loot: ["saltfang", "anchormaul", "ebglass", "ebjar"], day: calDay() - 5 });
  S.gear = S.gear || []; S.gear.push("ebglass", "ebjar");
  S.part = 167; S.roamEnd = 167; S.roam = true;
  save(); renderSheet();
  const T = (n) => townsOpen().find(t => t.name === n);
  await townVisit(T("Keelrow"));
  calPass(1);
  await townVisit(T("Keelrow"));
  await townVisit(T("The Reef Chapel"));
  await roamHub();
};
"Keelrow and the reef chapel after the chapter";
