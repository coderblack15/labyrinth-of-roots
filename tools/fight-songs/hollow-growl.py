#!/usr/bin/env python3
# "The Hollower Growls" -- the growl in the burned trunks of Ashford (Labyrinth of Roots), written as code
# (numpy only, no samples), like the fight songs beside it. About 6 seconds:
#   0.0-0.5  a breath drawn in through something very big
#   0.4-2.4  the growl: a slow, rough glottal buzz (20-40 Hz, jittering) through a throat the size of a
#            hollow oak (formants at about 150, 360 and 780 Hz), swelling and rattling
#   2.4-3.3  three clicks, then a fourth after a beat: wet, hard tongue-and-throat clicks, ringing in the
#            hollow (it's counting you)
#   3.2-6.1  then a low bass hum (40-60 Hz, rich in overtones, with a slow throb) whose tone rises and falls
#            differently in each of the three takes, and sinks into the roots
# The whole thing sits in a hollow-trunk reverb: short, woody, with a ring in it.
#
#   python3 hollow-growl.py out.wav
#   ffmpeg -i out.wav -c:a libvorbis -q:a 4 hollow-growl.ogg
#   ffmpeg -i out.wav -c:a aac -b:a 128k -f ipod -movflags +faststart hollow-growl.mp4
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import rootbreaker as C
from rootbreaker import s, fft_filter, lp, hp, bp, SR, write_wav

# Twelve takes, so the warning never sounds quite the same twice: python3 hollow-growl.py out.wav [1-12]
# (1-3 are shaped by hand, 4-12 are dealt from the take's number)
VAR = int(sys.argv[2]) if len(sys.argv) > 2 else 1
V = {
    1: dict(seed=4141, g=(24, 40), clicks=[(0, 1250, 1.0), (.19, 1150, .9), (.19, 1300, .95), (.45, 1050, 1.1)],
            hum=[(0, 46), (.35, 55), (.7, 50), (1, 41)]),                    # rises, then sinks
    2: dict(seed=5252, g=(21, 36), clicks=[(0, 1100, 1.0), (.16, 1250, .95), (.16, 1050, .9)],
            hum=[(0, 58), (.3, 47), (.6, 52), (1, 38)]),                     # three clicks; starts high, drops, catches, falls
    3: dict(seed=6363, g=(27, 44), clicks=[(0, 1350, .95), (.22, 1200, 1.0), (.14, 1400, .9), (.38, 980, 1.15)],
            hum=[(0, 41), (.25, 44), (.55, 62), (.75, 57), (1, 45)]),        # climbs into a moan, then settles
}.get(VAR)
if V is None:   # takes 4-12: dealt from the take's number, so they're the same every time you render them
    r = np.random.default_rng(7000 + VAR)
    lo = int(r.integers(19, 29)); n_cl = int(r.choice([3, 4]))
    gaps = [0] + [float(r.uniform(.14, .23)) for _ in range(n_cl - 2)] + [float(r.uniform(.16, .48))]
    pts = sorted(r.uniform(.15, .85, int(r.integers(1, 4))))
    V = dict(seed=8000 + VAR, g=(lo, lo + int(r.integers(12, 19))),
             clicks=[(g, float(r.uniform(950, 1450)), float(r.uniform(.85, 1.15))) for g in gaps],
             hum=[(0, float(r.uniform(40, 58)))] + [(float(u), float(r.uniform(38, 64))) for u in pts] + [(1, float(r.uniform(36, 46)))])
rng = np.random.default_rng(V["seed"])
C.rng = rng
DUR = 6.4
N = s(DUR)
out = np.zeros((2, N))
wet_send = np.zeros((2, N))

def put(x, at, pan=0.0, gain=1.0, wet=0.4):
    i = s(at)
    if i >= N: return
    x = x[: N - i] * gain
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    out[0, i:i + len(x)] += x * l; out[1, i:i + len(x)] += x * r
    wet_send[0, i:i + len(x)] += x * l * wet; wet_send[1, i:i + len(x)] += x * r * wet

def conv(x, ir):
    M = 1 << int(np.ceil(np.log2(len(x) + len(ir))))
    return np.fft.irfft(np.fft.rfft(x, M) * np.fft.rfft(ir, M), M)[: len(x)]

def smooth_noise(n, fc):
    x = fft_filter(rng.standard_normal(n), lp(fc, 2))
    return x / (np.abs(x).max() + 1e-9)

def formant(f0, q):
    """A resonant peak at f0 (a band of the throat)."""
    return lambda f: 1 / np.sqrt(1 + ((f - f0) / (f0 / q)) ** 2)

THROAT = [(150, 2.2, 1.0), (360, 3.0, .7), (780, 4.0, .3), (1650, 5.0, .1)]   # a very big throat
def throat(x):
    return sum(a * fft_filter(x, formant(f, q)) for f, q, a in THROAT)

def growl(dur, f_lo, f_hi, vel=1.0, fall=1.0):
    """A glottal pulse train with jitter and shimmer, rattling, through the throat."""
    n = s(dur); t = np.arange(n) / SR; u = t / dur
    pitch = f_lo + (f_hi - f_lo) * np.sin(np.pi * np.minimum(1, u * 1.2)) ** 2
    pitch = pitch * (1 - 0.25 * (1 - fall) * u)                     # sinks as it goes
    pitch = pitch * (1 + 0.12 * smooth_noise(n, 9))                    # jitter: it's an animal, not a pipe
    ph = np.cumsum(pitch / SR)
    k = np.nonzero(np.diff(np.floor(ph)) > 0)[0]
    pulses = np.zeros(n)
    pulses[k] = 0.5 + 0.9 * rng.random(len(k))                         # shimmer
    g = np.exp(-np.arange(s(.012)) / SR / .0025)                        # each pulse a soft slap of flesh
    src = conv(pulses, g)
    rasp = fft_filter(rng.standard_normal(n), bp(300, 3000)) * 0.35     # air tearing through it
    rattle = 0.6 + 0.4 * np.sign(np.sin(2 * np.pi * np.cumsum((14 + 6 * smooth_noise(n, 3)) / SR)))
    body = throat(src + rasp * rattle * 0.6)
    sub = np.sin(2 * np.pi * np.cumsum(pitch / SR)) * 0.5                # the chest under it
    env = np.minimum(1, u / .18) * np.minimum(1, (1 - u) / .22) * (0.7 + 0.3 * smooth_noise(n, 2) ** 2)
    y = (body * 1.0 + sub * 0.6) * env * vel
    return np.tanh(y * 2.2) / 2.2

def inhale(dur):
    n = s(dur); t = np.arange(n) / SR; u = t / dur
    x = fft_filter(rng.standard_normal(n), bp(200, 1800))
    return throat(x) * 0.18 * np.sin(np.pi * u) ** 1.5

def click(vel=1.0, f=1700):
    """A hard, wet tongue-and-throat click: a sharp transient ringing a small cavity, with a knock under it."""
    n = s(.18); t = np.arange(n) / SR
    snap = np.zeros(n); snap[0] = 1.0; snap[1] = -0.7; snap[3] = 0.3
    ring = sum(a * np.sin(2 * np.pi * ff * t) * np.exp(-t / d) for ff, a, d in
               [(f, 1.0, .012), (f * 1.73, .6, .008), (f * 0.52, .7, .02), (380, .5, .03)])
    wet = fft_filter(rng.standard_normal(n), bp(1500, 6000)) * np.exp(-t / .004) * 0.5
    knock = np.sin(2 * np.pi * 120 * t) * np.exp(-t / .03) * 0.6
    return (conv(snap, ring)[:n] * 0.9 + wet + knock) * vel

# --- the breath in, the growl, the clicks, the growl going down
put(inhale(0.6), 0.0, pan=-.1, gain=1.0, wet=.5)
put(growl(2.3, V["g"][0], V["g"][1], vel=1.0), 0.35, pan=0.0, wet=.45)
t = 2.42
for k, (gap, f, v) in enumerate(V["clicks"]):
    t += gap
    put(click(v, f), t, pan=(-.15 + .1 * k), gain=0.55, wet=.6)
# after the clicks: a low bass hum, close and steady, with a slow throb in it, that sinks back into the roots
def hum(dur, contour, vel=1.0):
    n = s(dur); t = np.arange(n) / SR; u = t / dur
    us, fs = zip(*contour)
    f = np.interp(u, us, fs)
    f = f * (1 + 0.012 * np.sin(2 * np.pi * 4.5 * t) * np.minimum(1, u * 3))   # a little vibrato: it's alive
    f = f * (1 + 0.006 * smooth_noise(n, 2))
    ph = 2 * np.pi * np.cumsum(f / SR)
    tone = sum(a * np.sin(k * ph) for k, a in [(1, 1.0), (2, .55), (3, .32), (4, .16), (5, .08), (6, .05)])
    throb = 0.8 + 0.2 * np.sin(2 * np.pi * 3.2 * t)                       # a slow pulse, like a chest
    buzz = throat(fft_filter(rng.standard_normal(n), bp(80, 900))) * 0.08   # a little breath through it
    env = np.minimum(1, u / .12) * np.minimum(1, (1 - u) / .4)
    y = (tone * throb + buzz) * env * vel
    return np.tanh(y * 1.4) / 1.4

put(hum(2.9, V["hum"], vel=.9), t + .25, pan=.05, wet=.45)

# --- a hollow trunk: short, woody, with a ring at the trunk's own note
def trunk_ir(sec=1.1):
    m = s(sec); tt = np.arange(m) / SR
    ir = np.zeros((2, m))
    for c in range(2):
        x = fft_filter(rng.standard_normal(m), lp(1800, 2)) * np.exp(-tt / .22)
        x += np.sin(2 * np.pi * (70 + 3 * c) * tt) * np.exp(-tt / .35) * 0.08    # the trunk rings
        x[: s(.005)] = 0
        for k in range(10):
            x[s(.003 + rng.random() * .03)] += (rng.random() - .5) * 2.0
        ir[c] = x / np.sqrt((x ** 2).sum())
    return ir

ir = trunk_ir()
for c in range(2):
    out[c] += conv(wet_send[c], ir[c]) * .8
for c in range(2):
    out[c] = fft_filter(out[c], lambda f: hp(24, 2)(f) * lp(9000, 1)(f))
out = out / np.abs(out).max() * 1.2
out = np.tanh(out) / np.tanh(1.2) * 0.9
fade = np.ones(N); fade[-s(.35):] = np.linspace(1, 0, s(.35))
out *= fade
write_wav(sys.argv[1] if len(sys.argv) > 1 else "hollow-growl.wav", out)
