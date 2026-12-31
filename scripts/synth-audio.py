"""Vampir Köylü için kodla sentezlenen sesler (dış kayıt yok): gece ambiyansı ve oylama ezgisi.

    python3 scripts/synth-audio.py <çıktı-klasörü>
    afconvert -f m4af -d aac -b 64000 -s 0 <ad>.wav assets/audio/<ad>.m4a

Menü, gündüz, sabah, oylama başlangıcı ve asılma sesleri CC0 kayıtlarla karıştırılır: scripts/build-mixed-audio.py
"""
import math, random, sys

from audiolib import SR, add, bell, glass, howl, hum, loopify, note, pluck, reverb, silence, wind, write

OUT = sys.argv[1]
random.seed(7)

# 2) Gece: karanlık ve rahatsız edici — uğuldayan rüzgâr, uyumsuz drone (La–Si♭–Mi♭, birbirini döver),
#    ara ara cam gibi tiz tonlar ve uzak cenaze çanı. Hoş akor/melodi yok. 30 sn döngü.
LOOP, FADE = 30.0, 4.0
night = silence(LOOP + FADE + 4)
n_len = len(night)
for f, g in ((note(45), 0.10), (note(46), 0.08), (note(51), 0.06), (note(57), 0.05), (note(58), 0.045)):
    w = 2 * math.pi * f / SR
    for i in range(n_len):
        t = i / SR
        night[i] += math.sin(w * i) * g * (0.75 + 0.25 * math.sin(2 * math.pi * t / 13.0 + f))
add(night, 0, howl(LOOP + FADE + 4, gain=0.3, seed=21))
add(night, 0, wind(LOOP + FADE + 4, gain=0.12, seed=3))
for t, f in ((4.0, note(87)), (15.0, note(88)), (24.5, note(86))):
    add(night, t, glass(f, 5.5))
for t in (2.0, 12.0, 22.0):
    add(night, t, bell(note(50), 7.0, gain=0.16))
night = loopify(reverb(night, 0.45), LOOP, FADE)
write(OUT, 'night', night)

# 3) Oylama ezgisi: ağır, sade bir denizci havası (re minör, 3/4, dakikada 66 vuruş; projeye ait özgün ezgi).
#    Altta alçak re–la uğultusu, üstte mırıldanan tek melodi, ölçü başlarında yumuşak bas. Kısık çalar; konuşmayı bastırmaz.
BEAT = 60 / 66
BAR = 3 * BEAT
# (nota, vuruş sayısı); None = susma
MELODY = [
    (57, 2), (53, 1), (55, 2), (57, 1), (62, 3), (60, 2), (57, 1), (55, 3),
    (53, 2), (55, 1), (57, 2), (53, 1), (52, 3), (50, 3), (None, 3), (None, 3),
]
LOOP = sum(b for _, b in MELODY) * BEAT
FADE = 2.0
theme = silence(LOOP + FADE + 2)
for f, g in ((note(38), 0.08), (note(45), 0.05)):
    add(theme, 0.0, hum(f, LOOP + FADE + 1, gain=g, attack=2.0, release=2.0, vibrato=0.002))
t = 0.0
for n, beats in MELODY:
    if n is not None:
        add(theme, t, hum(note(n), beats * BEAT + 0.25, gain=0.12, attack=0.25, release=0.5))
    t += beats * BEAT
bars = int(LOOP / BAR)
for k in range(bars + 1):
    add(theme, k * BAR, pluck(note(38 if k % 4 != 3 else 33), 2.4, gain=0.12, bright=3))
write(OUT, 'vote-theme', loopify(reverb(theme, 0.45), LOOP, FADE), peak=0.6)
