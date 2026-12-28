// The Deep Levels and the Deep Cascade (NEWS v226): a level 50 hero past the Underdream climbs to 51 (a Deep
// Edge to choose), checks the hooks, then goes down the Deep Cascade and back out onto the roads back.
// Each check prints a DQTEST line (OK or BAD) on the page and in S.__dq (final.json).
//   node tools/playtest.js --setup tools/playtest-setups/deep-cascade.js --steps 1500
askCalling = async function () {
  S.cl = { k: "axe", b: {}, rk: clRank(), uses: 0, heard: [] };
  S.lv = 50; S.xp = 0; S.maxHp = 220; S.hp = 220; S.coins += 500; S.axeSpent = true;
  S.part = 167; S.roamEnd = 167; S.roam = true; S.underdream = true; S.cascade = true;
  save(); renderSheet();
  const note = (ok, t) => { (S.__dq = S.__dq || []).push((ok ? "OK " : "BAD ") + t); return mech("DQTEST " + (ok ? "OK " : "BAD ") + t); };
  await note(LV_MAX === 60 && xpNeed(50) === 740, "cap 60, need at 50: " + xpNeed(50));
  const hp0 = S.maxHp;
  xpGain(xpNeed(50));
  await note(lv() === 51, "level after gain: " + lv());
  await lvNews();
  await note(S.dlv && S.dlv.n === 1, "a Deep Edge taken: " + JSON.stringify(S.dlv));
  await note(S.maxHp >= hp0 + 2, "max HP grew: " + hp0 + " -> " + S.maxHp);
  await note(dqFloor() === 10, "floor at 51: " + dqFloor());
  const P = dqPlan(dqWeek());
  await note(P.om.length === 3 && !!P.dark, "this week " + dqWeek() + ": " + P.om.map(o => o.id).join(","));
  const c = dqEncode({ w: dqWeek(), n: "Tester", f: 7, s: 1234, lv: 51, o: "a,b", dk: 0 }), r = dqDecode(c);
  await note(r.r && r.r.f === 7 && r.r.s === 1234, "code round trip " + c.slice(0, 18) + "…");
  await note(!!dqDecode("LOR-DC-xx-12").err, "a bad code is refused");
  await dqHub();
  await note(!DQ_RUN && S.cascade === true, "run state cleared, cascade " + S.cascade);
  await note(S.dq && S.dq.runs === 1, "a run recorded: " + JSON.stringify(S.dq));
  await note(S.hp >= 1 && S.hp <= S.maxHp, "HP in range " + S.hp + "/" + S.maxHp);
  await roamHub();
};
"The Deep Cascade";
