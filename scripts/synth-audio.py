"""Vampir Köylü için kodla sentezlenen sesler (dış kayıt yok): gece ambiyansı.

    python3 scripts/synth-audio.py <çıktı-klasörü>
    afconvert -f m4af -d aac -b 64000 -s 0 <ad>.wav assets/audio/<ad>.m4a

Menü, gündüz, sabah, oylama başlangıcı ve asılma sesleri CC0 kayıtlarla karıştırılır: scripts/build-mixed-audio.py
"""
import math, random, sys

from audiolib import SR, add, bell, glass, howl, loopify, note, reverb, silence, wind, write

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
