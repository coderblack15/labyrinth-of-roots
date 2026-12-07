#!/usr/bin/env python3
# "Underground Assault" -- the fight music for the Wickways and the Hollower's nest under Ashford
# (Labyrinth of Roots), written as code (numpy only, no samples), from Adrian's own hummed recording
# (music reference: /mnt/project-files/ashford/underground-assault-reference.m4a). The tune, its timing and its
# shape are his, measured off the recording note by note; the instruments are ours. About 34 seconds, and it loops:
#   0.0-5.0   the dark under the kilns: a root-groan, a drone on low D, a far-off thump
#   5.1-9.0   the advance: a short chanted pulse, every note cut short, sinking E E E E D# D# D D C#,
#             with war-drums between the notes
#   9.0-12.0  the drums alone, coming closer
#   12.0-33.8 the assault: Adrian's long line on low horns, with a male choir on "oh" an octave over the
#             horns' bottom, a drone on D under all of it, and a drum on every step. It climbs by
#             half-steps to A, falls back to D, and ends on F, open, so the loop goes round again.
#
#   python3 underground-assault.py out.wav
#   ffmpeg -i out.wav -c:a libvorbis -q:a 4 underground-assault.ogg
#   ffmpeg -i out.wav -c:a aac -b:a 128k -f ipod -movflags +faststart underground-assault.mp4
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import rootbreaker as C
from rootbreaker import s, SR, taiko, frame, rim, rattle, strings_spic, brass, choir, drone, root_groan, master, write_wav, fft_filter, bp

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

# --- 0-5: the far-off thump
mx.put(taiko(44, 1.2, .5), 1.5, pan=-.2, wet=.7)
mx.put(rattle(.25), 3.2, pan=.5, wet=.8)

# --- 5-9: the advance (Adrian's pulse, as he timed it)
ADV = [(5.14, .38, E3), (5.66, .28, Ds3), (6.08, .26, E3), (6.48, .30, E3), (6.92, .34, Ds3),
       (7.38, .34, Ds3), (7.88, .28, D3), (8.28, .28, D3), (8.72, .20, Cs3)]
for k, (t, d, m) in enumerate(ADV):
    mx.put(choir(m, d, .7, 'oh', 6), t, pan=-.1, wet=.35)
    mx.put(strings_spic(m - 12, d, .8), t, pan=.15, wet=.25)
    mx.put(frame(.35, 160), t, pan=.3, wet=.3)
for t in (6.00, 6.44, 7.34, 8.64, 9.06):            # the low thumps between his notes
    mx.put(taiko(48, .8, .85), t, pan=-.1, wet=.45)

# --- 9-12: the drums alone, coming closer
for k, t in enumerate(np.arange(9.5, 12.0, .45)):
    mx.put(taiko(50, .7, .45 + .1 * k), t, pan=(-.3 if k % 2 else .3), wet=.5)
    if k % 2: mx.put(rim(.25), t + .22, pan=.4, wet=.4)
for t in (11.56, 12.02):
    mx.put(taiko(42, 1.0, 1.0), t, wet=.45)

# --- 12-33.8: the assault (Adrian's line, note for note)
LINE = [(12.08, .36, E3), (12.56, 2.34, E3), (15.52, 1.44, Gs3), (17.06, .16, Cs3), (17.32, .56, Cs3),
        (18.32, .74, Ds3), (19.18, .48, E3), (20.12, .64, G3), (21.08, .70, Gs3), (21.92, .48, A3),
        (22.88, .98, A3), (23.94, .76, G3), (24.84, .36, E3), (25.82, .84, Ds3), (26.74, 1.44, D3),
        (29.50, .36, Fs3), (29.92, .40, Ds3), (30.38, 1.64, D3), (32.14, .72, E3), (33.00, .52, F3)]
for t, d, m in LINE:
    mx.put(brass(m, d, .9), t, pan=-.12, wet=.4)              # the horns carry his pitch
    mx.put(brass(m - 12, d, .7), t, pan=.12, wet=.35)         # and an octave under it, for weight
    mx.put(choir(m, d, .55, 'oh', 7), t + .02, pan=0, wet=.5)
    if d >= .6: mx.put(strings_spic(m - 24, .2, .6), t, pan=.2, wet=.2)
# a drum on every step, and a harder one where a new note lands
step = .45
for k, t in enumerate(np.arange(12.0, 33.6, step)):
    mx.put(taiko(52 if k % 4 else 46, .55, .55 if k % 4 else .8), t, pan=(-.25 if k % 2 else .25), wet=.4)
    if k % 2: mx.put(rattle(.15), t + step / 2, pan=.5, wet=.5)
for t, d, m in LINE:
    mx.put(frame(.4, 150), t, pan=.35, wet=.3)

y = master(mx)
fade = np.ones(N); fade[:s(.05)] = np.linspace(0, 1, s(.05)); fade[-s(.6):] = np.linspace(1, 0, s(.6))
y *= fade
write_wav(sys.argv[1] if len(sys.argv) > 1 else "underground-assault.wav", y)
