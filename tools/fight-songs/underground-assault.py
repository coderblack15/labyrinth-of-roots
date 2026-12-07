#!/usr/bin/env python3
# "Underground Assault" -- the fight music for the Wickways and the Hollower's nest under Ashford
# (Labyrinth of Roots), written as code (numpy only, no samples), from Adrian's own hummed recording
# (music reference: /mnt/project-files/ashford/underground-assault-reference.m4a). The tune, its timing and its
# shape are his, measured off the recording note by note; the instruments are ours. About 34 seconds, and it loops:
#   0.0-5.0   the dark under the kilns: a root-groan and a drone on low D
#   5.1-9.0   the advance: a short chanted pulse, every note cut short, sinking E E E E D# D# D D C#
#   9.0-12.0  the drone alone, and a rush of sound rising into the assault (no drums before 12 s)
#   12.0-33.8 the assault: Adrian's long line on low horns (an octave and a fifth under it) and a male choir,
#             over held low-string chords and a bass pulse on the chord's root; war-drums in 3+3+2 that fill
#             out from 20 s, with anvils and a second, lower choir at the top of the climb (20-24 s) and risers
#             into the climb and into the loop. It climbs by half-steps to A, falls back to D, and ends on F,
#             open, so the loop goes round again (loop 12.0-33.6 s).
#
#   python3 underground-assault.py out.wav
#   ffmpeg -i out.wav -c:a libvorbis -q:a 4 underground-assault.ogg
#   ffmpeg -i out.wav -c:a aac -b:a 128k -f ipod -movflags +faststart underground-assault.mp4
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import rootbreaker as C
from rootbreaker import s, SR, taiko, frame, rim, rattle, anvil, strings_spic, brass, choir, drone, root_groan, master, write_wav, fft_filter, bp

C.rng = np.random.default_rng(1414)
DUR = 34.4
N = s(DUR)

class Mix:
    def __init__(self):
        self.dry = np.zeros((2, N)); self.wet = np.zeros((2, N))
    def put(self, x, at, pan=0.0, gain=1.0, wet=0.35):
        i = s(at)
        if i >= N: return
        x = x[: N - i] * gain
        l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        self.dry[0, i:i + len(x)] += x * l; self.dry[1, i:i + len(x)] += x * r
        self.wet[0, i:i + len(x)] += x * l * wet; self.wet[1, i:i + len(x)] += x * r * wet

mx = Mix()
E3, Ds3, D3, Cs3, F3, Fs3, G3, Gs3, A3 = 52, 51, 50, 49, 53, 54, 55, 56, 57

# --- under everything: the roots and a drone on low D
mx.put(root_groan(DUR, .55), 0.0, wet=.5)
mx.put(drone(D3 - 12, 12.4, .9), 0.0, wet=.4)
mx.put(drone(D3 - 12, 22.4, 1.1), 12.0, wet=.4)

# --- 5-9: the advance (Adrian's pulse, as he timed it)
ADV = [(5.14, .38, E3), (5.66, .28, Ds3), (6.08, .26, E3), (6.48, .30, E3), (6.92, .34, Ds3),
       (7.38, .34, Ds3), (7.88, .28, D3), (8.28, .28, D3), (8.72, .20, Cs3)]
for k, (t, d, m) in enumerate(ADV):
    mx.put(choir(m, d, .7, 'oh', 6), t, pan=-.1, wet=.35)
    mx.put(strings_spic(m - 12, d, .8), t, pan=.15, wet=.25)
mx.put(C.strings_legato(D3 - 12, 4.0, .35), 5.0, pan=-.3, wet=.5)
mx.put(C.strings_legato(D3 - 5, 4.0, .25), 5.0, pan=.3, wet=.5)
# (no drums before 12 s: Adrian, 7 Dec, "take the random drums out of the beginning"; a rise into the assault instead)

# --- 12-33.8: the assault (Adrian's line, note for note), with a harmony under it
LINE = [(12.08, .36, E3), (12.56, 2.34, E3), (15.52, 1.44, Gs3), (17.06, .16, Cs3), (17.32, .56, Cs3),
        (18.32, .74, Ds3), (19.18, .48, E3), (20.12, .64, G3), (21.08, .70, Gs3), (21.92, .48, A3),
        (22.88, .98, A3), (23.94, .76, G3), (24.84, .36, E3), (25.82, .84, Ds3), (26.74, 1.44, D3),
        (29.50, .36, Fs3), (29.92, .40, Ds3), (30.38, 1.64, D3), (32.14, .72, E3), (33.00, .52, F3)]
CLIMAX = (20.0, 24.0)
for t, d, m in LINE:
    hot = CLIMAX[0] <= t < CLIMAX[1]
    mx.put(brass(m, d, 1.15 if hot else 1.0), t, pan=-.15, wet=.4)            # the horns carry his pitch
    mx.put(brass(m - 12, d, .8 if hot else .65), t, pan=.15, wet=.35)        # an octave under, for weight
    if d >= .6 or hot: mx.put(brass(m - 7, d, .3), t + .01, pan=.3, wet=.4)  # a fifth under on the held notes
    mx.put(choir(m, d, .6, 'oh', 7), t + .02, pan=-.05, wet=.55)
    if hot: mx.put(choir(m - 12, d, .5, 'ah', 7), t + .03, pan=.05, wet=.55)  # the men's choir an octave down at the top
    if d >= .6: mx.put(strings_spic(m - 24, .2, .7), t, pan=.2, wet=.2)
    if hot and d >= .45: mx.put(anvil(.22, 520 + 40 * (m - 55)), t, pan=.45, wet=.6)

# the chords under the line: low strings, held, (start, end, [notes])
D2, A1, E2, B2, C2, G2, Bb1, F2, A2 = 38, 33, 40, 47, 36, 43, 34, 41, 45
CHORDS = [(12.0, 15.5, [D2, A2]), (15.5, 17.0, [E2, B2]), (17.0, 18.3, [A1, E2]), (18.3, 20.0, [Bb1, F2]),
          (20.0, 22.85, [C2, G2]), (22.85, 23.9, [F2, C2 + 12]), (23.9, 25.8, [C2, G2]), (25.8, 28.3, [D2, A2]),
          (28.3, 29.5, [D2, A2]), (29.5, 32.1, [Bb1, F2]), (32.1, 33.6, [A1, E2])]
for a, b, ns in CHORDS:
    for k, n in enumerate(ns):
        mx.put(C.strings_legato(n, b - a, .5), a, pan=(-.35 if k else .35), wet=.4)   # kept low, under the horns

# the bass pulse: low strings on the chord's root, 3+3+2 on a 0.225 s grid, growing as it goes
G8 = .225
PULSE = [1, 0, 0, 1, 0, 0, 1, 0]
root_at = lambda t: next((ns[0] for a, b, ns in CHORDS if a <= t < b), D2)
for k in range(96):
    t = 12.0 + k * G8
    if PULSE[k % 8]:
        grow = .35 + .25 * min(1, (t - 12.0) / 8.0)
        mx.put(strings_spic(root_at(t), .18, grow), t, pan=.1, wet=.15)

# the drums: 3+3+2, a frame-drum answer, rims and rattles, and a fuller kit from the top of the climb
for k in range(96):
    t = 12.0 + k * G8
    st = k % 8
    full = t >= 20.0
    if st in (0, 3, 6): mx.put(taiko(46 if st == 0 else 52, .55, (.85 if st == 0 else .55) + (.15 if full else 0)), t, pan=(-.2 if st == 3 else .2 if st == 6 else 0), wet=.4)
    if st in (2, 5) and (full or k % 16 >= 8): mx.put(frame(.35, 170), t, pan=.35, wet=.3)
    if st == 7: mx.put(rim(.22 if full else .12), t, pan=-.4, wet=.35)
    if full and st in (1, 4): mx.put(rattle(.12), t, pan=.5, wet=.5)
    if k % 32 == 0: mx.put(taiko(38, 1.4, 1.0), t, wet=.5)                 # the big drum every bar of four

# risers into the climb and into the loop
def riser(dur, vel=1.0):
    n = s(dur); tt = np.arange(n) / SR; u = tt / dur
    x = fft_filter(C.rng.standard_normal(n), bp(300, 6000)) * u ** 2.5
    return x * vel * .35
mx.put(riser(1.2, .9), 18.85, wet=.6)
mx.put(riser(1.6, .8), 10.4, wet=.6)
mx.put(riser(.9, .7), 32.7, wet=.6)
mx.put(taiko(40, 1.0, 1.1), 20.0, wet=.45)

y = master(mx)
fade = np.ones(N); fade[:s(.05)] = np.linspace(0, 1, s(.05)); fade[-s(.6):] = np.linspace(1, 0, s(.6))
y *= fade
write_wav(sys.argv[1] if len(sys.argv) > 1 else "underground-assault.wav", y)
