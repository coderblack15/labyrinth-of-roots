// The Rootsinger on the roads back: a level-24 Rootsinger sent straight out onto the roads back (as if the
// story had ended after Mount Corrach), with gold and two raw stones, so the bot can reach the listening
// hub (prospect, attune, feed), the teachers in towns, the talent table and road fights.
//   node tools/playtest.js --setup tools/playtest-setups/rootsinger-roads.js --steps 1500 \
//     --prefer "Listen for singing stones|Go out and listen|Attune|Feed stones|Your talents|Visit a town|Find |Learn |Walk the old roads|^Sing |Thorn Shot"
askCalling = async function () {
  S.cl = { k: "voice", b: {}, rk: 3, uses: 0, heard: [], path: "edge" };
  S.gear = S.gear || []; if (!S.gear.includes("listencharm")) S.gear.push("listencharm");
  S.axe = true; S.lv = 24; S.maxHp = 80; S.hp = 80;
  S.coins += 900; S.part = 40; S.roamEnd = 40; S.cl.sp = VC_START.slice(); S.cl.brDay = calDay();
  const L = vcMakeStone("roots", "tempered", null, { keep: true, nm: "The Root-Hum Stone", plainTr: true }); S.wpn = "L" + L.id;
  vcRaw("desert", "tempered"); vcRaw("glass", "rootbound"); vcRaw("corrach", "rootbound"); vcRaw("mere", "gloaming");
  S.cl.br = vcMax();
  save(); renderSheet();
  await roamHub();
};
"the calling card sends a Rootsinger straight out onto the roads back";
