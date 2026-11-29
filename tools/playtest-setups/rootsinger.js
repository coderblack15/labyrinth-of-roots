// The Rootsinger (NEWS v168): start a new game as a Rootsinger without the bot wandering the calling card,
// so a run goes through the calling's six scenes, sings, overcasts, rubs Deafstones and spends talents.
//   node tools/playtest.js --setup tools/playtest-setups/rootsinger.js --prefer "Sing |Thorn Shot|Spend your talent|Listen for it"
askCalling = async function () {
  S.cl = { k: "voice", b: {}, rk: clRank(), uses: 0, heard: [] };
  S.gear = S.gear || []; if (!S.gear.includes("listencharm")) S.gear.push("listencharm");
  S.potions = (S.potions || 0) + 1; S.cl.sp = VC_START.slice(); S.cl.brDay = calDay();
  const L = vcMakeStone("roots", "tempered", null, { keep: true, nm: "The Root-Hum Stone", plainTr: true }); S.wpn = "L" + L.id; S.cl.br = vcMax();
  save(); renderSheet();
};
"the calling card now makes a Rootsinger";
