#!/usr/bin/env python3
# Five songs for the newest roads of Labyrinth of Roots (Adrian, 29 Nov 2026: "create some music to fill the
# new content"). All original, written as code; numpy only, no samples. Borrows the instruments from
# rootbreaker.py and thorn-and-cudgel.py.
#
#   vassal   "The Last Turn of the Key"  the Unwound Vassal. E minor with a flat fifth, 7/8 (2+2+3), a gear
#            that's missing a tooth: a clock ticking every eighth, a music box playing the key's tune,
#            anvils, taiko, low strings, brass in the second half and a choir when it overwinds.
#   rival    "The Covet Needle"          Merriel Haverick, the rival on the Other Road. G dorian, 6/8,
#            sly: plucked strings, a whistle that won't play the same grace note twice, a frame drum.
#   daily    "Tomorrow's Road"           the Daily Road. A mixolydian march, 120 bpm: drums, a horn call,
#            plucked strings, a whistle on top. Bright, for a road you only get once.
#   selvaine "Rain Over the Rows"        Selvaine, the planted continent. F lydian, 3/4, 84 bpm: rain,
#            wooden bars, women's voices on "oo", a low drone, a soft heartbeat drum.
#   board    "The Tipped Table"          the battle boards. D minor, 3/4, 112 bpm: measured and deliberate,
#            a piece set down on every bar (a wooden click), timpani, spiccato strings, a horn call.
#
#   python3 road-songs.py vassal intro a.wav     # intro | loop | full ; PK is worked out from a full render
#                                                # unless PK= is set, so intro and loop match
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import rootbreaker as C
from rootbreaker import s, mhz, fft_filter, lp, hp, bp, env_adsr, SR, Mix
import importlib.util
_spec = importlib.util.spec_from_file_location("tc", os.path.join(os.path.dirname(os.path.abspath(__file__)), "thorn-and-cudgel.py"))
TC = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(TC)

rng = np.random.default_rng(2911)
C.rng = rng; TC.rng = rng
pluck, whistle = TC.pluck, TC.whistle

# ---------------------------------------------------------------- a few new voices
def tick(vel=1.0, f=3100):
    """A clock's escapement: a tiny bright click."""
    n = s(0.05); t = np.arange(n) / SR
    y = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.004) + fft_filter(rng.standard_normal(n), bp(4000, 10000)) * np.exp(-t / 0.002) * 0.6
    return y * vel

def ratchet(dur, vel=1.0):
    """A key being wound: clicks speeding up."""
    n = s(dur + 0.1); y = np.zeros(n); tt = 0.0; gap = 0.11
    while tt < dur:
        c = tick(0.6 + rng.random() * 0.3, 1800 + rng.random() * 600)
        i = s(tt); y[i: i + len(c)] += c[: n - i]
        tt += gap; gap = max(0.035, gap * 0.9)
    return y * vel

def musicbox(m, dur, vel=1.0):
    """A comb tine: bright, short, with a slightly wrong upper partial."""
    n = s(min(dur, 1.2) + 1.6); t = np.arange(n) / SR; f = mhz(m)
    y = (np.sin(2 * np.pi * f * t) * np.exp(-t / 1.1) + 0.35 * np.sin(2 * np.pi * f * 3.98 * t) * np.exp(-t / 0.25)
         + 0.15 * np.sin(2 * np.pi * f * 6.9 * t) * np.exp(-t / 0.08))
    return y * vel * 0.5

def woodbar(m, dur, vel=1.0):
    """A wooden bar struck soft: a marimba-like note."""
    n = s(1.4); t = np.arange(n) / SR; f = mhz(m)
    y = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.45) + 0.3 * np.sin(2 * np.pi * f * 4.0 * t) * np.exp(-t / 0.06)
    y += fft_filter(rng.standard_normal(n), bp(600, 2500)) * np.exp(-t / 0.004) * 0.15
    return y * vel * 0.6

def click(vel=1.0):
    """A wooden piece set down on a board."""
    n = s(0.15); t = np.arange(n) / SR
    y = np.sin(2 * np.pi * 900 * t) * np.exp(-t / 0.012) + 0.6 * np.sin(2 * np.pi * 1420 * t) * np.exp(-t / 0.008)
    y += fft_filter(rng.standard_normal(n), bp(1200, 5000)) * np.exp(-t / 0.005) * 0.5
    return y * vel

def rain(dur, vel=1.0):
    """Rain on broad leaves: soft hiss plus scattered drops."""
    n = s(dur); t = np.arange(n) / SR
    y = fft_filter(rng.standard_normal(n), bp(1500, 7000, 1)) * 0.12
    y *= 0.8 + 0.2 * np.sin(2 * np.pi * 0.07 * t + rng.random() * 6)
    drops = int(dur * 14)
    for i in rng.integers(0, max(1, n - s(0.03)), drops):
        k = s(0.02); tt = np.arange(k) / SR
        y[i: i + k] += np.sin(2 * np.pi * (2200 + rng.random() * 2500) * tt) * np.exp(-tt / 0.003) * (0.2 + rng.random() * 0.3)
    return y * vel

def timp(m, vel=1.0):
    """A tuned kettle drum."""
    n = s(2.0); t = np.arange(n) / SR; f = mhz(m)
    y = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.7) + 0.4 * np.sin(2 * np.pi * f * 1.5 * t) * np.exp(-t / 0.35)
    y += fft_filter(rng.standard_normal(n), bp(100, 1500)) * np.exp(-t / 0.02) * 0.5
    return np.tanh(1.4 * y) * vel

def J(x=0.004): return rng.normal(0, x)

# ---------------------------------------------------------------- 1. The Last Turn of the Key (the Vassal)
V = dict(bpb=7, beat=60 / 300)      # eighths at 300/min: a bar of 7/8 is 1.4 s
V_KEY = [76, 79, 78, 76, 74, 70, 71]           # E G F# E D Bb B: the key's tune, flat fifth in the middle
V_KEY2 = [76, 74, 71, 70, 67, 70, 71]
V_ROOTS = [40, 40, 36, 34, 40, 43, 34, 35]     # E E C Bb E G Bb B
def vassal(mx, bars, t0=0.0, ending=False):
    E = V['beat']; BAR = 7 * E
    T = lambda b, k=0.0: t0 + b * BAR + k * E + J()
    for b, (sec, r) in bars:
        root = V_ROOTS[r % 8]
        # the clock, on every eighth, one tooth missing (the 6th eighth is silent)
        for k in range(7):
            if k != 5: mx.add(T(b, k), tick(0.5 if k in (0, 2, 4) else 0.3), 0.35, 0.55, 0.05)
        if sec == 'intro':
            # winding: the music box alone, then the ratchet
            if r < 2:
                tune = V_KEY
                for k, m in enumerate(tune): mx.add(T(b, k), musicbox(m, E), 0.5 * (1 - 0.15 * r), -0.3, 0.5)
            else:
                mx.add(T(b, 0), ratchet(BAR * 0.95), 0.6, 0.2, 0.2)
                mx.add(T(b, 0), C.drone(root - 12, BAR), 0.2, 0, 0.2)
            continue
        # 2+2+3 drums
        for k, v in ((0, 1.0), (2, 0.7), (4, 0.85)):
            mx.add(T(b, k), C.taiko(50 if k == 0 else 58, 0.7, v), 0.75, 0, 0.18)
        mx.add(T(b, 6), C.frame(0.6), 0.35, 0.3, 0.15)
        if r % 2 == 0: mx.add(T(b, 0), C.anvil(0.7, 610), 0.18, -0.4, 0.3)
        # low strings, spiccato, like gears
        for k, d in enumerate((0, 12, 0, 7, 0, 12, 6)):
            mx.add(T(b, k), C.strings_spic(root + d, E * 0.7, 0.9), 0.35, -0.15, 0.12)
        tune = V_KEY if r % 2 == 0 else V_KEY2
        if sec in ('A', 'C'):
            for k, m in enumerate(tune):
                if k != 5: mx.add(T(b, k), musicbox(m, E), 0.45, -0.35, 0.45)
        if sec in ('B', 'C'):
            # brass states the key's tune slowly, two notes a bar
            n1, n2 = tune[(r * 2) % 7] - 24, tune[(r * 2 + 3) % 7] - 24
            mx.add(T(b, 0), C.brass(n1, E * 3.8, 0.8), 0.45, 0.2, 0.3)
            mx.add(T(b, 4), C.brass(n2, E * 2.8, 0.75), 0.45, 0.2, 0.3)
        if sec == 'C':
            # overwound: choir and a doubled clock
            if r % 4 == 0: mx.add(T(b, 0), C.choir(root + 24, BAR * 3.8, 0.8, 'ah', 6), 0.35, 0, 0.5)
            for k in range(7): mx.add(T(b, k + 0.5), tick(0.25, 2600), 0.25, -0.55, 0.05)
    if ending:
        b = bars[-1][0] + 1
        mx.add(T(b, 0), C.taiko(46, 1.4, 1.2), 0.9, 0, 0.3); mx.add(T(b, 0), C.anvil(1.0, 590), 0.3, 0, 0.4)
        for k, m in enumerate(V_KEY[:4]): mx.add(T(b, 2 + k * 1.6), musicbox(m, E), 0.4 * (1 - k * 0.2), -0.3, 0.6)

# ---------------------------------------------------------------- 2. The Covet Needle (Merriel)
R = dict(bpb=6, beat=60 / 216)      # 6/8, eighths at 216/min (dotted quarter 72)
R_TUNE = [(67, 1), (70, 1), (72, 1), (74, 2), (72, 1), (70, 1), (69, 1), (67, 1), (65, 3),
          (67, 1), (70, 1), (74, 1), (77, 2), (76, 1), (74, 1), (72, 1), (69, 1), (70, 3)]   # 4 bars = 24 eighths
R_TUNE2 = [(74, 2), (72, 1), (70, 2), (69, 1), (67, 1), (69, 1), (70, 1), (72, 3),
           (74, 1), (76, 1), (77, 1), (79, 2), (77, 1), (76, 1.5), (74, .5), (72, 1), (74, 3)]
R_ROOTS = [43, 41, 39, 41, 43, 46, 41, 43]     # G F Eb F G Bb F G
def rival(mx, bars, t0=0.0, ending=False):
    E = R['beat']; BAR = 6 * E
    T = lambda b, k=0.0: t0 + b * BAR + k * E + J()
    for b, (sec, r) in bars:
        root = R_ROOTS[r % 8]
        third = 4 if root % 12 in (10, 5, 3) else 3
        # plucked strings, the sly figure: root, fifth, tenth, fifth
        for k, d in enumerate((0, 7, 12 + third, 7, 12, 7)):
            mx.add(T(b, k), pluck(root + 12 + d, E * 0.9, 0.75, 0.6), 0.32, 0.35 if k % 2 else -0.35, 0.18)
        if sec == 'intro': continue
        mx.add(T(b, 0), C.frame(0.8, 150), 0.5, 0, 0.12); mx.add(T(b, 3), C.frame(0.6, 170), 0.4, 0, 0.12)
        mx.add(T(b, 5), C.rim(0.5), 0.25, 0.3, 0.1); mx.add(T(b, 2), C.rim(0.3), 0.2, -0.3, 0.1)
        mx.add(T(b, 0), C.strings_legato(root, BAR * 0.95, 0.7), 0.3, 0, 0.25)
        tune = R_TUNE if sec == 'A' else R_TUNE2
        # four bars of tune; bar r%4 plays its quarter
        acc, start = 0, (r % 4) * 6
        for m, l in tune:
            if start <= acc < start + 6:
                g = m + (2 if rng.random() < 0.5 else 1) if rng.random() < 0.35 else None
                mx.add(T(b, acc - start), whistle(m, l * E * 0.92, 0.7, grace=g), 0.3, 0.1, 0.35)
            acc += l
        if sec == 'B' and r % 2 == 1:
            mx.add(T(b, 0), C.strings_legato(root + 19, BAR, 0.4), 0.15, -0.3, 0.4)
    if ending:
        b = bars[-1][0] + 1
        mx.add(T(b, 0), pluck(55, 1.5, 0.9), 0.4, 0, 0.3); mx.add(T(b, 0), C.frame(1.0, 140), 0.6, 0, 0.2)
        mx.add(T(b, 0.5), whistle(79, 0.3, 0.6, grace=81), 0.3, 0.2, 0.5)

# ---------------------------------------------------------------- 3. Tomorrow's Road (the Daily Road)
D = dict(bpb=8, beat=60 / 240)      # 4/4 at 120, counted in eighths
D_CALL = [(57, 2), (64, 1), (64, 1), (66, 2), (64, 2), (67, 3), (66, 1), (64, 2), (62, 2)]     # 2 bars
D_CALL2 = [(69, 2), (67, 1), (66, 1), (64, 2), (62, 2), (64, 3), (62, 1), (61, 2), (57, 2)]
D_TUNE = [(76, 1), (78, 1), (79, 2), (78, 1), (76, 1), (74, 2), (76, 1), (74, 1), (72, 1), (71, 1), (69, 4),
          (71, 1), (72, 1), (74, 2), (76, 2), (79, 1), (78, 1), (76, 2), (74, 2), (76, 6)]     # 4 bars
D_ROOTS = [45, 45, 43, 45, 50, 43, 45, 45]     # A A G A D G A A
def daily(mx, bars, t0=0.0, ending=False):
    E = D['beat']; BAR = 8 * E
    T = lambda b, k=0.0: t0 + b * BAR + k * E + J()
    for b, (sec, r) in bars:
        root = D_ROOTS[r % 8]
        # march drums: frame on 1 and 3, rim on the off-beats, a little roll into every 4th bar
        for k in (0, 4): mx.add(T(b, k), C.frame(1.0, 140), 0.55, 0, 0.12)
        for k in (2, 6): mx.add(T(b, k), C.rim(0.6), 0.3, 0.2, 0.1)
        if r % 4 == 3:
            for k in range(8): mx.add(T(b, 6 + k * 0.25), C.rim(0.25 + k * 0.05), 0.25, 0.2, 0.1)
        if sec == 'intro': continue
        mx.add(T(b, 0), C.taiko(60, 0.5, 0.7), 0.4, 0, 0.12)
        for k in range(8):
            d = (0, 7, 12, 7)[k % 4]
            mx.add(T(b, k), pluck(root + 12 + d, E * 0.8, 0.6, 0.7), 0.25, -0.3, 0.15)
        if sec == 'A':
            call = D_CALL if (r // 2) % 2 == 0 else D_CALL2
            acc, start = 0, (r % 2) * 8
            for m, l in call:
                if start <= acc < start + 8: mx.add(T(b, acc - start), C.brass(m, l * E * 0.9, 0.85), 0.42, 0.25, 0.3)
                acc += l
        else:
            acc, start = 0, (r % 4) * 8
            for m, l in D_TUNE:
                if start <= acc < start + 8: mx.add(T(b, acc - start), whistle(m, l * E * 0.9, 0.75, grace=m + 2 if l >= 2 and rng.random() < 0.4 else None), 0.3, 0.1, 0.3)
                acc += l
            mx.add(T(b, 0), C.brass(root - 12 + 7, BAR * 0.9, 0.5), 0.2, 0.3, 0.3)
        mx.add(T(b, 0), C.strings_legato(root - 12, BAR, 0.6), 0.25, 0, 0.2)
    if ending:
        b = bars[-1][0] + 1
        mx.add(T(b, 0), C.brass(57, 2.5, 0.9), 0.45, 0, 0.4); mx.add(T(b, 0), C.brass(64, 2.5, 0.8), 0.35, 0.3, 0.4)
        mx.add(T(b, 0), C.taiko(52, 1.2, 1.1), 0.6, 0, 0.3)

# ---------------------------------------------------------------- 4. Rain Over the Rows (Selvaine)
S_ = dict(bpb=3, beat=60 / 84)
S_TUNE = [(65, 1), (69, 1), (71, 1), (72, 2), (69, 1), (67, 3), (65, 1), (67, 1), (69, 1), (64, 3),
          (65, 1), (69, 1), (72, 1), (76, 2), (74, 1), (72, 1), (71, 1), (69, 1), (67, 3), (65, 3)]   # 8 bars
S_ROOTS = [41, 41, 43, 40, 41, 38, 43, 41]   # F F G E F D G F
def selvaine(mx, bars, t0=0.0, ending=False):
    E = S_['beat']; BAR = 3 * E
    T = lambda b, k=0.0: t0 + b * BAR + k * E + J(0.006)
    for b, (sec, r) in bars:
        root = S_ROOTS[r % 8]
        mx.add(T(b, 0), rain(BAR + 0.2), 0.25, rng.uniform(-0.3, 0.3), 0.25)
        # wooden bars in a rocking figure: planted rows, one after another
        chord = [root + 24, root + 31, root + 28 if root % 12 != 2 else root + 27, root + 36]
        for k in range(6):
            mx.add(T(b, k * 0.5), woodbar(chord[(k * 3) % 4], E), 0.38 if k % 2 == 0 else 0.26, -0.4 + 0.16 * k, 0.4)
        if sec == 'intro': continue
        if r % 2 == 0: mx.add(T(b, 0), C.drone(root - 12, BAR * 2), 0.12, 0, 0.3)
        mx.add(T(b, 0), C.frame(0.5, 90), 0.35, 0, 0.2); mx.add(T(b, 0.35), C.frame(0.3, 84), 0.25, 0, 0.2)
        if sec in ('A', 'B'):
            acc, start = 0, (r % 8) * 3
            for m, l in S_TUNE:
                if start <= acc < start + 3:
                    mx.add(T(b, acc - start), C.choir(m + (12 if sec == 'B' else 0), l * E * 0.95, 0.65, 'oo', 5), 0.4, 0.15, 0.55)
                acc += l
        if sec == 'B' and r % 4 == 0:
            mx.add(T(b, 0), C.strings_legato(root + 12, BAR * 3.9, 0.45), 0.2, -0.2, 0.5)
    if ending:
        b = bars[-1][0] + 1
        mx.add(T(b, 0), rain(5.0), 0.4, 0, 0.3)
        mx.add(T(b, 0), C.choir(65, 4, 0.6, 'oo', 5), 0.35, 0, 0.6)
        mx.add(T(b, 0), woodbar(77, 1), 0.3, 0.2, 0.5)

# ---------------------------------------------------------------- 5. The Tipped Table (the battle boards)
B_ = dict(bpb=3, beat=60 / 112)
B_CALL = [(62, 1), (65, 1), (69, 1), (70, 2), (69, 1), (67, 1.5), (65, .5), (64, 1), (62, 3)]   # 4 bars
B_CALL2 = [(69, 1), (70, 1), (72, 1), (74, 2), (72, 1), (70, 1), (69, 1), (67, 1), (69, 3)]
B_ROOTS = [38, 38, 34, 33, 38, 41, 34, 33]   # D D Bb A D F Bb A
def board(mx, bars, t0=0.0, ending=False):
    E = B_['beat']; BAR = 3 * E
    T = lambda b, k=0.0: t0 + b * BAR + k * E + J()
    for b, (sec, r) in bars:
        root = B_ROOTS[r % 8]
        mx.add(T(b, 0), click(0.9), 0.4, rng.uniform(-0.4, 0.4), 0.25)     # a piece set down
        mx.add(T(b, 0), timp(root, 1.0), 0.55, 0, 0.2)
        if sec == 'intro':
            if r == 1: mx.add(T(b, 2), timp(root - 5, 0.6), 0.4, 0, 0.2)
            continue
        mx.add(T(b, 2), timp(root + 7 - 12, 0.55), 0.35, 0, 0.2)
        for k in range(6):
            d = (0, 12, 7, 12, 3 if root % 12 in (2, 7) else 4, 12)[k]
            mx.add(T(b, k * 0.5), C.strings_spic(root + d, E * 0.4, 0.85), 0.3, -0.2, 0.12)
        mx.add(T(b, 1), C.rim(0.35), 0.2, 0.3, 0.1)
        call = B_CALL if sec == 'A' else B_CALL2
        acc, start = 0, (r % 4) * 3
        for m, l in call:
            if start <= acc < start + 3: mx.add(T(b, acc - start), C.brass(m - 12, l * E * 0.92, 0.8), 0.45, 0.2, 0.32)
            acc += l
        if sec == 'B':
            if r % 4 == 0: mx.add(T(b, 0), C.choir(root + 24, BAR * 3.9, 0.6, 'ah', 5), 0.25, 0, 0.5)
            mx.add(T(b, 0), C.taiko(48, 0.9, 0.7), 0.4, 0, 0.2)
    if ending:
        b = bars[-1][0] + 1
        mx.add(T(b, 0), click(1.0), 0.5, 0, 0.3); mx.add(T(b, 0), timp(38, 1.2), 0.7, 0, 0.3)
        mx.add(T(b, 0), C.brass(50, 2.5, 0.8), 0.45, 0, 0.4)

# ---------------------------------------------------------------- plans and rendering
SONGS = {
    'vassal':   (vassal, V, [('intro', 4), ('A', 8), ('B', 8), ('C', 8)]),
    'rival':    (rival, R, [('intro', 2), ('A', 8), ('B', 8)]),
    'daily':    (daily, D, [('intro', 2), ('A', 8), ('B', 8)]),
    'selvaine': (selvaine, S_, [('intro', 2), ('A', 8), ('B', 8)]),
    'board':    (board, B_, [('intro', 2), ('A', 8), ('B', 8)]),
}

def plan(secs):
    bars = []; b = 0
    for name, ln in secs:
        for r in range(ln):
            bars.append((b, (name, r))); b += 1
    return bars

def render(name, mode, out):
    sc, M, secs = SONGS[name]
    BAR = M['bpb'] * M['beat']
    bars = plan(secs)
    nin = sum(ln for nm, ln in secs if nm == 'intro')
    if mode == 'full':
        mx = Mix((len(bars) + 2) * BAR + 6)
        sc(mx, bars, ending=True)
        y = C.master(mx)
        y = y[:, : s((len(bars) + 1) * BAR + 4.5)]
        fade = np.clip((y.shape[1] - np.arange(y.shape[1])) / s(1.0), 0, 1)
        C.write_wav(out, y * fade)
    elif mode == 'intro':
        intro = [(b, sec) for b, sec in bars if sec[0] == 'intro']
        mx = Mix(len(intro) * BAR + 6)
        sc(mx, intro)
        y = C.master(mx)
        C.write_wav(out, y[:, : s(len(intro) * BAR)])
    elif mode == 'loop':
        body = [(b - nin, sec) for b, sec in bars if sec[0] != 'intro']
        L = s(len(body) * BAR); pre = s(1.0)
        mx = Mix(len(body) * BAR + 7)
        sc(mx, body, t0=1.0)
        y = C.master(mx)
        seg = y[:, pre: pre + L].copy()
        seg[:, -pre:] += y[:, :pre]
        tail = y[:, pre + L:]
        seg[:, : tail.shape[1]] += tail
        C.write_wav(out, np.clip(seg, -1, 1))
        print('LOOPLEN', L, file=sys.stderr)

if __name__ == '__main__':
    name, mode, out = sys.argv[1], sys.argv[2], sys.argv[3]
    render(name, mode, out)
