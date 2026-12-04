"""Gerçek CC0 kayıtlarla karıştırılan sesler: menü (köy gecesi), gündüz (meydan), sabah vurguları (ölüm var / yok),
oylama başlangıcı (çan), asılma, tartışma sonu ("sessizlik") ve devir (kapı).

Kayıtlar (hepsi Creative Commons 0, kaynaklar assets/audio/LICENSES.md'de) Freesound önizlemelerinden indirilir:

    mkdir -p kayit && cd kayit
    for p in crickets:459/459675_300738 dog:165/165567_197598 owl:326/326350_44431 rooster:435/435506_1196020 \\
             bell:454/454855_8031303 scream:319/319258_989468 angry:395/395583_4298084 commotion:763/763938_11744683 \\
             rope:254/254735_2307999 thud:449/449955_9159316 silence:852/852201_18749599 door:244/244425_2326086; do
      curl -s "https://cdn.freesound.org/previews/${p#*:}-hq.mp3" > "${p%%:*}.mp3"
      afconvert -f WAVE -d LEI16@22050 -c 1 "${p%%:*}.mp3" "${p%%:*}.wav"
    done
    cd .. && python3 scripts/build-mixed-audio.py kayit cikti
    for f in menu day morning-death morning-safe vote hanged silence door cast pass; do afconvert -f m4af -d aac -b 64000 -s 0 cikti/$f.wav assets/audio/$f.m4a; done
"""
import math, os, random, sys

from audiolib import (SR, add, bell, cut, drum, gusts, highpass, howl, loopify, lowpass, normalize, note, pluck,
                      read_wav, reverb, silence, wind, write)

SRC, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
rec = {name: read_wav(os.path.join(SRC, name + '.wav')) for name in
       ('crickets', 'dog', 'owl', 'rooster', 'bell', 'scream', 'angry', 'commotion', 'rope', 'thud', 'silence', 'door')}
random.seed(11)


def mix_into(buf, start, xs, gain):
    add(buf, start, xs, gain)


def scaled(xs, k):
    return [v * k for v in xs]


# 1) Menü: köyde gece. Rüzgâr ara ara sertleşip neredeyse susar; altta cırcır böcekleri, uzakta köpekler havlar,
#    baykuş öter, bir kez uzak çan çalar. Altta çok kısık uyumsuz uğultu ve seyrek piyano. 40 sn döngü.
LOOP, FADE = 40.0, 4.0
TOTAL = LOOP + FADE + 2

# Sentez katmanı (yankılı): uğultu + esintili rüzgâr + seyrek piyano
synth = silence(TOTAL)
for f, g in ((note(38), 0.05), (note(39), 0.04), (note(44), 0.03), (note(50), 0.025)):
    w = 2 * math.pi * f / SR
    for i in range(len(synth)):
        synth[i] += math.sin(w * i) * g * (0.7 + 0.3 * math.sin(2 * math.pi * (i / SR) / 15.0 + f))
gust = gusts(TOTAL, seed=5, low=0.06, high=1.0)
air = howl(TOTAL, gain=0.3, seed=8, center=340, depth=120, period=11.0, floor=0.3)
breeze = wind(TOTAL, gain=0.1, seed=9)
for i in range(len(synth)):
    synth[i] += (air[i] + breeze[i]) * gust[i]
for t, notes in ((7.0, [50, 51]), (24.0, [44, 50])):
    for k, n in enumerate(notes):
        add(synth, t + k * 0.4, pluck(note(n), 3.5, gain=0.06, bright=5))
synth = reverb(synth, 0.5)

# Uzak sesler (hafif yankılı, tizleri kısılmış): köpekler, baykuş, çan
far = silence(TOTAL)
dog = normalize(lowpass(highpass(rec['dog'], 250), 2600))
for t, (a, b) in ((5.5, (7.3, 9.2)), (19.0, (12.1, 14.6)), (32.5, (18.4, 20.4))):
    mix_into(far, t, cut(dog, a, b, 0.15), 0.42)
owl = normalize(highpass(rec['owl'], 280))
for t, (a, b) in ((12.5, (32.9, 35.4)), (27.0, (49.3, 52.0))):
    mix_into(far, t, cut(owl, a, b, 0.2), 0.38)
bell_far = normalize(lowpass(rec['bell'], 1100))
mix_into(far, 35.0, cut(bell_far, 8.5, 11.2, 0.6), 0.22)
far = reverb(far, 0.3)

# Cırcır böcekleri: kaydın sesli bölümü döşenir (üst üste binen geçişlerle)
crickets = normalize(highpass(rec['crickets'], 900))
bed = silence(TOTAL)
piece = cut(crickets, 23.0, 44.0, 1.5)
t = 0.0
while t < TOTAL:
    mix_into(bed, t, piece, 0.16)
    t += 19.5

menu = [a + b + c for a, b, c in zip(synth, far, bed)]
write(OUT, 'menu', loopify(menu, LOOP, FADE))

# 2) Gündüz: köy meydanında öfkeli kalabalık. Kayıtlar biraz uzaktan duyulur (tizleri kısılır) ki kelimeler seçilmesin;
#    ara ara itiş kakış artar. Rüzgâr, uğultu ya da cam kırılması yok. 37 sn döngü.
LOOP, FADE = 37.0, 3.0
crowd = normalize(highpass(lowpass(rec['angry'], 2400), 120))
day = scaled(crowd[:int((LOOP + FADE) * SR)], 0.8)
commotion = normalize(highpass(lowpass(rec['commotion'], 2600), 120))
mix_into(day, 8.0, cut(commotion, 0.5, 15.5, 1.0), 0.5)
mix_into(day, 24.0, cut(commotion, 0.5, 12.0, 1.0), 0.4)
write(OUT, 'day', loopify(reverb(day, 0.15), LOOP, FADE), peak=0.85)

# 3) Sabah vurgusu · biri öldü: ağır vuruş + tek uzak cenaze çanı + uzaktan gelen çığlık (~5 sn, döngü değil).
death = silence(5.5)
add(death, 0.0, drum(1.2, 0.9, f0=80, f1=38))
mix_into(death, 0.05, cut(normalize(lowpass(rec['bell'], 2200)), 8.5, 11.6, 0.9), 0.75)
scream = normalize(lowpass(highpass(rec['scream'], 300), 2800))
mix_into(death, 1.0, cut(scream, 1.4, 4.3, 0.25), 0.45)
write(OUT, 'morning-death', reverb(death, 0.35), peak=0.9)

# 4) Sabah vurgusu · kimse ölmedi: horoz öter, kısa yankıyla söner (~3.5 sn).
safe = silence(3.6)
mix_into(safe, 0.1, normalize(highpass(rec['rooster'], 200)), 0.9)
write(OUT, 'morning-safe', reverb(safe, 0.25), peak=0.85)

# 5) Oylama başlıyor: tek, derin bir çan vuruşu, uzun sönümle (~7 sn). Kayıttaki çan sürekli çaldığı için tek vuruşun
#    yalnız ilk anı (tını ve vuruş) kayıttan alınır; uzun sönüm sentez çandan gelir. Ardından kalabalık yavaşça susar.
vote = silence(7.5)
add(vote, 0.0, bell(note(43), 7.0, gain=0.7, sustain=3.0))
add(vote, 0.0, bell(note(55), 6.0, gain=0.25, sustain=2.5))
mix_into(vote, 0.0, cut(normalize(rec['bell']), 1.5, 2.4, 0.03), 0.35)
write(OUT, 'vote', reverb(vote, 0.4), peak=0.9)

# 6) Biri asıldı: tahta kapak düşer (ağır vuruş), ip gerilip iki kez gıcırdar (~5 sn).
hang = silence(5.2)
add(hang, 0.0, drum(1.0, 0.45, f0=70, f1=35))
mix_into(hang, 0.0, normalize(rec['thud']), 0.55)
# Gıcırtılar seyrek ve kısık kaydedilmiş: bölüm kendi içinde normalize edilir ki kapak vuruşunun altında kalmasın.
mix_into(hang, 0.45, normalize(cut(highpass(rec['rope'], 150), 6.8, 11.0, 0.2)), 1.0)
write(OUT, 'hanged', reverb(hang, 0.25), peak=0.9)

# 7) Tartışma bitmek üzere: biri masaya kalemle vurup "silence please" der (~3 sn). Ardından kalabalık susar.
hush = normalize(highpass(cut(rec['silence'], 0.3, 3.3, 0.05), 120))
write(OUT, 'silence', reverb(hush, 0.15), peak=0.9)

# 8) Telefon devri: telefonu açarken kısık bir kapı gıcırtısı (~1 sn).
write(OUT, 'door', reverb(normalize(highpass(rec['door'], 200)), 0.2), peak=0.6)

# 9) Gizli oylama: oy verildi — net bir tahta "tok" ve üstünde küçük bir çın; pas geçildi — daha boğuk, tek "tuk".
#    Telefon hoparlörü alçak bas sesleri çıkaramadığı için ikisi de orta frekanslarda tutulur.
knock = normalize(highpass(rec['thud'], 350))
cast = silence(1.3)
mix_into(cast, 0.0, knock, 0.9)
add(cast, 0.04, bell(note(88), 1.2, gain=0.5, sustain=0.9))
write(OUT, 'cast', reverb(cast, 0.15), peak=0.9)
pass_ = silence(0.8)
mix_into(pass_, 0.0, lowpass(knock, 1400), 0.9)
write(OUT, 'pass', reverb(pass_, 0.1), peak=0.75)
