// Names on the Road (NEWS v217): a fresh named creature, one carrying old wounds with every ability, a lair on
// the Wandering Board, the world-map pins, and a spared one paying you back.
//   node tools/playtest.js --setup tools/playtest-setups/named.js --stop 2 --steps 2500 --prefer "^Fight|Finish it|Cut it down"
{ const askCalling0 = askCalling;
askCalling = async function () {
  askCalling = askCalling0;
  await askCalling0();
  S.axe = true; S.lv = 30; S.maxHp = 220; S.hp = 220; save(); renderSheet();
  const note = (t) => { (S.__nt = S.__nt || []).push(t); return mech("NMDTEST " + t); };
  // 1. A fresh one (the pity counter forces it).
  S.part = 56; S.nmd = { list: [], dry: 99, seq: 0 };
  await meetBeast("rahdaria");
  let N = S.nmd.list[0];
  await note("fresh " + (N ? N.nm + " " + N.ep + " ab=" + N.ab.join(",") + " st=" + N.st + " hp=" + N.hp + "/" + N.max + " up=" + N.up : "NONE"));
  // 2. Old wounds, every ability, roads back: it must start at 9 HP.
  S.hp = S.maxHp; S.bleed = [];
  S.nmd.list.push({ k: "n9", bid: "brinehound", reg: "rahdaria", nm: "Mordaunt", ep: "Skullcrack", ab: Object.keys(NMD_AB), up: 2, hp: 9, max: 60, st: "alive", met: 1, ttl: ["Who Got Away", "the Twice-Fled"], paid: false, part: 1 });
  S.nmd.seq = 9;
  roamFight = true;
  try { await meetBeast("rahdaria", { roam: true, forced: true, named: "n9" }); } finally { roamFight = false; }
  N = S.nmd.list.find(x => x.k === "n9");
  await note("wounded st=" + N.st + " hp=" + N.hp + " up=" + N.up);
  // 3. A lair on the board and pins on the map.
  S.nmd.list.push({ k: "n10", bid: "rotwreath", reg: "rahdaria", nm: "Lady Murk", ep: "the Dread", ab: ["dread", "venom"], up: 1, hp: 12, max: 50, st: "alive", met: 1, ttl: ["Who Ran You Off"], paid: false, part: 1 });
  const B = wbNew("rahdaria"), lair = B.N.find(n => n.k === "lair");
  await note("lair " + (lair ? lair.name + " layer " + lair.layer : "NONE"));
  if (lair) { const t = nmdBoardMove(B, lair, lair.layer + 1); await note("moved: " + t + " now " + (B.N.find(n => n.k === "lair") || {}).name); }
  wb().cur = null;
  const svg = mapSVG(mapState());
  await note("map pins " + (svg.match(/mp-nmd/g) || []).length + " journal " + (nmdSection(S).includes("Lady Murk") ? "yes" : "no"));
  // 4. A spared one pays you back (retry until the 1 in 5 comes up).
  S.nmd.list.push({ k: "n11", bid: "rotwreath", reg: "rahdaria", nm: "Tibb", ep: "Knitbone", ab: ["knit", "howl"], up: 0, hp: 0, max: 0, st: "spared", met: 1, ttl: [], paid: false, part: 1 });
  S.part = 57;
  let paid = false; for (let i = 0; i < 40 && !paid; i++) paid = await nmdRepay("rahdaria");
  await note("repaid " + paid + " ach " + hasAch("nmdmercy"));
  S.part = 0;
};
}
