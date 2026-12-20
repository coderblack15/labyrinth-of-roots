// The Green Bough Adventurers (NEWS v215): a level-41 hero who has finished Ashford (the Hollower asleep),
// sent straight into Part CXLVIII. Set GB_KITH to true to play it as a Kithcaller (the briarling joins the kith).
//   node tools/playtest.js --setup tools/playtest-setups/green-bough.js --steps 6000
//   add --prefer "Pull them out|Show Pellow|Give her the swine-call|Offer it your hand|Bring her to the Moot" for the kind road
const GB_KITH = false;
askCalling = async function () {
  S.cl = GB_KITH ? { k: "kith", b: {}, rk: clRank(), uses: 0, heard: [], kith: [] } : { k: "axe", b: {}, rk: clRank(), uses: 0, heard: [] };
  S.lv = 41; S.maxHp = 165; S.hp = 165; S.coins += 400; S.axeSpent = true;
  Object.assign(tb(), { on: true, done: true, seeds: "sow", agnet: "down", climb: "clean", race: "first" });
  Object.assign(af(), { on: true, done: true, end: "sleep", keeper: "ursel", gorrow: "exposed", brazier: true, truth: 4, hearths: 3, clues: ["char", "shards", "ledger"] });
  S.part = 147;
  save(); renderSheet();
};
"the calling card sends a level-41 hero into Part CXLVIII";
