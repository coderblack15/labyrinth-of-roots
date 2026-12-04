// Charlie "the Hesk" Hesker (NEWS v192): a level-14 adventurer sent straight to Ashgate (Part XXXV), so the
// bot plays the Corrach Three with Hesker in it: the board, the gate, the scree, Skarrit, Thrumhold and the
// Long Drum, then the count. Then it meets him once on the roads back.
//   node tools/playtest.js --setup tools/playtest-setups/hesker.js --stop 41 --steps 6000 \
//     --prefer "let's make it worth|Offer to hunt with him|man lying very still|Beat him to them|Warn them off|Keep still|Skarrit|lamp on the third tier|Stand between|Talk him down|Step aside|Take it anyway"
{ const askCalling0 = askCalling;
askCalling = async function () {
  askCalling = askCalling0;
  await askCalling0();
  S.part = 34; S.axe = true; S.lv = 14; S.maxHp = 70; S.hp = 70; S.coins += 60;
  save(); renderSheet();
  const was = S.hsk;
  S.hsk = { met: true, deal: "wager", you: 3, him: 2, crest: "", slope: "", ledge: "", korr: "", end: "rival", road: 0, roadWon: 0, paid: true };
  for (const r of ["corrach", "desert", "rime"]) await hskRoad(r);
  await mech("HSKTEST road " + JSON.stringify(S.hsk));
  S.hsk = was;
};
}
