#!/usr/bin/env python3
"""Copy The Understudy (tools/coop/understudy.js) into index.html, so the game stays one file.

Run from the repo root after editing understudy.js:  python3 tools/coop/build.py
The first run also wires in the CSS, feats, pursuit, journal section, start-screen button and
NEWS entry; later runs only replace the block between the coop markers.
"""
import pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
html = (ROOT / "index.html").read_text(encoding="utf-8")
js = (ROOT / "tools/coop/understudy.js").read_text(encoding="utf-8").rstrip("\n")
START, END = "  // coop:start (edit tools/coop/understudy.js, then run tools/coop/build.py)\n", "  // coop:end\n"

def once(anchor, add, before=False, tag=None):
    global html
    if tag and tag in html:
        return
    assert html.count(anchor) == 1, ("anchor not unique", anchor[:60], html.count(anchor))
    html = html.replace(anchor, add + anchor if before else anchor + add)

if START in html:
    a, rest = html.split(START, 1)
    _, b = rest.split(END, 1)
    html = a + START + js + "\n" + END + b
else:
    once("  // ---- the Gate: the painting beside the start screen ----\n", START + js + "\n" + END + "\n", before=True)

CSS = """/* The Understudy (co-op) */
.co-bar { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; font-family: var(--label); letter-spacing: .03em; }
.co-pips { display: inline-flex; gap: 3px; flex-wrap: wrap; }
.co-pips i { width: 12px; height: 12px; border-radius: 50%; border: 1px solid var(--line); }
.co-pips i.gone { background: #6b2a22; border-color: #6b2a22; }
.co-pips i.now { background: var(--gold); border-color: var(--gold); }
.co-who { margin: 0; font-size: .92em; color: var(--muted); }
.co-on { color: var(--verdigris); } .co-off { color: var(--ember); }
.co-step h3 { margin: .2em 0 .3em; font-family: var(--display); font-weight: 400; color: var(--gold); }
.co-step p { margin: .3em 0; }
.co-letter { display: flex; flex-direction: column; gap: 3px; font-family: var(--display); font-size: 1.05em; line-height: 1.35; padding: 12px; background: #e9dfc6; color: #2a2116; border-radius: 3px; overflow-wrap: anywhere; }
.co-A .co-letter { text-align: right; padding-right: 22px; clip-path: polygon(0 0, 100% 0, 95% 9%, 100% 18%, 94% 28%, 99% 39%, 93% 50%, 100% 61%, 94% 72%, 99% 84%, 94% 93%, 100% 100%, 0 100%); }
.co-B .co-letter { padding-left: 22px; clip-path: polygon(5% 0, 100% 0, 100% 100%, 0 100%, 6% 92%, 0 83%, 5% 71%, 1% 60%, 7% 49%, 0 37%, 6% 26%, 1% 16%, 6% 7%); }
.co-opts { display: flex; flex-direction: column; gap: 6px; }
.co-opts button { text-align: left; padding: 8px 12px; }
.co-opts button small { display: block; color: var(--muted); margin-top: 4px; font-size: .88em; }
.co-opts button[aria-pressed="true"] { border-color: var(--gold); color: var(--gold); opacity: 1; }
.co-said { margin: 0; padding-left: 1.1em; display: flex; flex-direction: column; gap: 6px; }
.co-ledger th, .co-ledger td { padding: 3px 8px; text-align: left; }
.co-code { font: 600 2em ui-monospace, Menlo, monospace; letter-spacing: .2em; color: var(--gold); margin: 0; }
.co-clue { background: var(--panel-2); border-left: 3px solid var(--gold); padding: 8px 12px; border-radius: 6px; }
.co-clue p { margin: .2em 0; }
.co .pv-sides { align-items: start; }
.co-acts { display: flex; flex-direction: column; gap: 8px; }
.co-acts > p { margin: 0; }
.co-notes summary, .co-more summary { cursor: pointer; color: var(--verdigris); font-family: var(--label); letter-spacing: .03em; }
.co-notes ul { margin: 6px 0 0; padding-left: 1.1em; display: flex; flex-direction: column; gap: 6px; }
.co-more { display: flex; flex-direction: column; gap: 8px; }
"""
once(".pv-top h2 { margin: 0; font-family: var(--display); color: var(--gold); font-weight: 400; }\n", CSS, tag="/* The Understudy (co-op) */")

ACH = """    { id: "cofirst", name: "Two Halves", desc: "Finish Act I of The Understudy.", test: () => false },
    { id: "coboth", name: "On the Same Page", desc: "Finish an act of The Understudy with a friend without a single argument.", test: () => false },
    { id: "comedal", name: "Eleven Years Running", desc: "Break the false ferryman with Eben's guild medal.", test: () => false },
    { id: "cosatchel", name: "Over the Bridge", desc: "Catch the Understudy's satchel on the Staithe bridge.", test: () => false },
    { id: "coquick", name: "Before the Eighth Bell", desc: "Finish Act I of The Understudy by day 8.", test: () => false },
    { id: "covote", name: "Lit Before Dawn", desc: "Both name the face the Understudy wore next.", test: () => false },
    { id: "colive", name: "Company of Two", desc: "Finish an act of The Understudy with a friend in a room.", test: () => false },
"""
once("""    { id: "drfriend", name: "Company on the Road", desc: "Put a friend's Daily Road result on your board.", test: () => false },
""", ACH, tag='id: "cofirst"')

PUR = """    { id: "understudy", name: "The Understudy", ver: "66", desc: "A thriller for two: a torn letter, a killer who wears other people's lives for twelve days, and two halves that only work together.",
      ids: ["cofirst", "coboth", "comedal", "cosatchel", "coquick", "covote", "colive"] },
"""
once("""      ids: ["lldone", "llboth", "llcandle", "llobject", "llroute", "llgrid", "llcipher", "llwatch", "llweld", "llliars", "llroof"] },
""", PUR, tag='id: "understudy"')

once("    h += pvSection();\n", "    h += coSection();\n", tag="h += coSection();")

BTN = """  const cob = el("button", "ghost", "The Understudy, for two");
  cob.type = "button"; cob.id = "coOpenBtn";
  cob.onclick = () => coOpen();
  $("startActions").appendChild(cob);
  { const m = /^#co-([A-Z0-9]{5})$/.exec(location.hash); if (m) coOpen(m[1]); }
"""
once("""  pvb.onclick = () => pvOpen();
  $("startActions").appendChild(pvb);
""", BTN, tag='cob.id = "coOpenBtn"')

NEWS = """    { ver: "172", name: "The Understudy", date: "29 Nov 2026", items: [
      "<b>A thriller for two</b> (Adrian: \\"I want people to be able to link up on this platform and complete quests together\\"). A killer is moving through the river towns, taking each victim's place for twelve days before moving on. Two strangers get the same letter, torn down the middle. Each of you holds one half, and neither can finish it alone.",
      "<b>Live rooms.</b> Make a room on the start screen, send your friend the five-letter code or a link, and play it together, each on your own screen. If either of you drops out, the room keeps your place.",
      "<b>Split puzzles.</b> One of you reads the ferry ledger, and the other hears what the ferryman's wife says was normal. One tails the false ferryman through Murrow Staithe while the other searches his house. You have to talk it through, or write your half out for each other, which costs a day off a twelve-day clock.",
      "<b>Act I, The Ferryman Who Couldn't Swim:</b> the torn letter, the ledger, two places at once, the confrontation (one talks, one waits where he'll run) and a vote on whose face he wears next. If you disagree, you split up.",
      "<b>Alone works too.</b> Tyra Quillon holds the other half, and every time you ask her for it costs a day. Your hero keeps the gold, Murrow Staithe remembers how it went, and there are seven new feats in a new pursuit."
    ] },
"""
once("  const NEWS = [\n", NEWS, tag='ver: "172", name: "The Understudy"')

(ROOT / "index.html").write_text(html, encoding="utf-8")
print("ok", len(html))
