// The Rewalk (NEWS v229): a level 60 hero Rewalks to 40, climbs back to 60, and Rewalks again.
// Each check prints a RWTEST line (OK or BAD) and lands in S.__rw.
//   node tools/playtest.js --setup tools/playtest-setups/rewalk.js --steps 400 --prefer "^Rewalk, and keep|Take the title"
askCalling = async function () {
  S.cl = { k: "axe", b: {}, rk: clRank(), uses: 0, heard: [] };
  S.lv = 60; S.xp = 0; S.maxHp = 600; S.hp = 600; S.axeSpent = true;
  S.part = 167; S.roamEnd = 167; S.roam = true; S.underdream = true;
  S.dlv = { hit: 3, hp: 3, dread: 2, ev: 2, last: "ev", n: 10 };
  save(); renderSheet();
  const note = (ok, t) => { (S.__rw = S.__rw || []).push((ok ? "OK " : "BAD ") + t); return mech("RWTEST " + (ok ? "OK " : "BAD ") + t); };
  await note(rwlOpen(), "open at 60");
  const hp0 = S.maxHp, hit0 = gearHit();
  await rwlHub();
  await note(lv() === LV_GATE, "level after rewalk: " + lv());
  await note(S.maxHp < hp0 && S.maxHp > 100, "max HP " + hp0 + " to " + S.maxHp);
  await note(S.rw && S.rw.n === 1 && S.rw.marks.length === 1, "marks " + JSON.stringify(S.rw));
  await note(dlvN("hit") === 0, "Deep Edges reset");
  await note(!rwlOpen(), "closed below 60");
  xpGain(40000);
  await note(lv() === LV_MAX, "back to 60: " + lv());
  S.lvNews = (S.lvNews || []).filter(x => x[0] !== "fifty");
  await lvNews();
  await rwlHub();
  await note(S.rw.n === 2 && new Set(S.rw.marks).size === 2, "second mark " + S.rw.marks.join(","));
  co().burr = { bond: 2 };
  await note(bondOf("burr") === 2 + rwlMark("kindred"), "bond " + bondOf("burr"));
  await note(S.title === "Thricewalked", "title " + S.title);
  return "axe";
};
