"""Vampir Köylü ses betiklerinin ortak yardımcıları: sentez (kodla üretilen sesler) ve kayıt karıştırma.

Telifsiz: sentez parçaları tamamen kodla üretilir; karıştırılan kayıtlar CC0'dır (bkz. assets/audio/LICENSES.md).
"""
import math, random, struct, wave, os

SR = 22050

def note(n):  # MIDI → Hz
    return 440.0 * 2 ** ((n - 69) / 12)

def silence(sec):
    return [0.0] * int(sec * SR)

def add(buf, start, samples, gain=1.0):
    i0 = int(start * SR)
    for i, v in enumerate(samples):
        j = i0 + i
        if j >= len(buf):
            break
        buf[j] += v * gain



def pluck(f, dur=1.2, gain=0.3, bright=6):
    """Klavsen/arp benzeri: harmonikler hızla söner."""
    n = int(dur * SR)
    out = [0.0] * n
    for h in range(1, bright + 1):
        w = 2 * math.pi * f * h / SR
        amp = 1 / h
        decay = 3.0 + h * 1.6
        for i in range(n):
            t = i / SR
            out[i] += amp * math.sin(w * i) * math.exp(-decay * t)
    return [v * gain * 0.5 for v in out]

def bell(f, dur=4.0, gain=0.25, sustain=1.0):
    """Çan: harmonik olmayan kısmi sesler, uzun sönüm. `sustain` > 1 sönümü yavaşlatır (kilise çanı gibi uzun çınlama)."""
    partials = [(1.0, 1.0, 1.1), (2.0, 0.6, 1.6), (2.76, 0.45, 2.2), (5.4, 0.25, 3.5), (8.93, 0.12, 5.0)]
    n = int(dur * SR)
    out = [0.0] * n
    for ratio, amp, decay in partials:
        w = 2 * math.pi * f * ratio / SR
        for i in range(n):
            out[i] += amp * math.sin(w * i) * math.exp(-decay / sustain * i / SR)
    return [v * gain * 0.4 for v in out]

def drum(dur=0.9, gain=0.6, f0=110, f1=45):
    """Düşük davul: aşağı kayan sinüs + kısa gürültü."""
    n = int(dur * SR)
    out = []
    ph = 0.0
    for i in range(n):
        t = i / SR
        f = f1 + (f0 - f1) * math.exp(-t * 18)
        ph += 2 * math.pi * f / SR
        body = math.sin(ph) * math.exp(-t * 5.5)
        noise = (random.random() * 2 - 1) * math.exp(-t * 40) * 0.25
        out.append((body + noise) * gain)
    return out

def wind(dur, gain=0.08, seed=1):
    """Rüzgâr: yavaş dalgalanan, alçak geçirgen gürültü."""
    rnd = random.Random(seed)
    n = int(dur * SR)
    out, y, y2 = [], 0.0, 0.0
    for i in range(n):
        t = i / SR
        # Kesim hiçbir zaman sıfırın altına inmemeli: negatif değerde filtre kararsızlaşıp patlar.
        cutoff = max(0.006, 0.02 + 0.015 * math.sin(2 * math.pi * t / 7.3) + 0.01 * math.sin(2 * math.pi * t / 3.1))
        x = rnd.random() * 2 - 1
        y += cutoff * (x - y)
        y2 += cutoff * (y - y2)
        amp = 0.6 + 0.4 * math.sin(2 * math.pi * t / 9.7)
        out.append(y2 * amp * gain * 8)
    return out

def reverb(buf, mix=0.3):
    """Basit Schroeder yankısı: 4 tarak + 2 tüm geçiren filtre."""
    def comb(x, d, g):
        y = [0.0] * len(x)
        for i in range(len(x)):
            y[i] = x[i] + (g * y[i - d] if i >= d else 0.0)
        return y
    def allpass(x, d, g):
        y = [0.0] * len(x)
        for i in range(len(x)):
            xd = x[i - d] if i >= d else 0.0
            yd = y[i - d] if i >= d else 0.0
            y[i] = -g * x[i] + xd + g * yd
        return y
    wet = [0.0] * len(buf)
    for d, g in ((1116, 0.78), (1188, 0.77), (1277, 0.76), (1356, 0.75)):
        c = comb(buf, d, g)
        for i in range(len(buf)):
            wet[i] += c[i] * 0.25
    wet = allpass(allpass(wet, 225, 0.5), 556, 0.5)
    return [b * (1 - mix) + w * mix for b, w in zip(buf, wet)]

def loopify(buf, loop_sec, fade_sec):
    """Kesintisiz döngü: kuyruğu başa karıştırır, dosya tam loop_sec uzunluğunda olur."""
    L, F = int(loop_sec * SR), int(fade_sec * SR)
    out = buf[:L]
    for i in range(F):
        k = i / F
        out[i] = buf[i] * k + buf[L + i] * (1 - k)
    return out

def write(out_dir, name, buf, peak=0.8):
    """Tepe seviyesine normalize edip 16 bit mono WAV yazar."""
    m = max(1e-9, max(abs(v) for v in buf))
    data = b''.join(struct.pack('<h', int(max(-1, min(1, v / m * peak)) * 32767)) for v in buf)
    path = os.path.join(out_dir, name + '.wav')
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(data)
    print('yazıldı', path, round(len(buf) / SR, 1), 'sn')

def howl(dur, gain=0.3, seed=21, center=420, depth=160, period=9.0, floor=0.05):
    """Uğuldayan rüzgâr: rezonanslı bant geçiren filtreden gürültü; merkez frekansı yavaşça kayar, şiddeti dalgalanır."""
    rnd = random.Random(seed)
    n = int(dur * SR)
    out = []
    y1 = y2 = 0.0
    for i in range(n):
        t = i / SR
        # Merkez frekans 220–620 Hz arasında yavaşça süzülür ("vuuuu" iniş-çıkışları)
        fc = center + depth * math.sin(2 * math.pi * t / period) + 60 * math.sin(2 * math.pi * t / 3.7 + 1.3)
        r = 0.985  # yüksek rezonans: ıslık gibi uğultu
        w = 2 * math.pi * fc / SR
        x = rnd.random() * 2 - 1
        y = x * (1 - r) + 2 * r * math.cos(w) * y1 - r * r * y2
        y2, y1 = y1, y
        gust = 0.45 + 0.35 * math.sin(2 * math.pi * t / 6.5) + 0.2 * math.sin(2 * math.pi * t / 2.3 + 0.7)
        out.append(y * max(floor, gust) * gain * 6)
    return out

def glass(f, dur, gain=0.05):
    """Cam gibi tiz, yavaşça yükselip kaybolan ve hafifçe kayan ürkütücü ton."""
    n = int(dur * SR)
    out = []
    ph = 0.0
    for i in range(n):
        t = i / SR
        env = math.sin(math.pi * t / dur) ** 2
        ph += 2 * math.pi * f * (1 + 0.006 * math.sin(2 * math.pi * t / 1.7)) / SR
        out.append((math.sin(ph) + 0.3 * math.sin(2.01 * ph)) * env * gain)
    return out



# --- Kayıt karıştırma ---

def read_wav(path):
    """22050 Hz mono 16 bit WAV okur (afconvert -f WAVE -d LEI16@22050 -c 1 ile hazırlanır)."""
    w = wave.open(path)
    assert w.getframerate() == SR and w.getnchannels() == 1, f'{path}: 22050 Hz mono olmalı'
    d = w.readframes(w.getnframes())
    return [x / 32768 for x in struct.unpack('<%dh' % (len(d) // 2), d)]

def cut(xs, start, end, fade=0.08):
    """Kaydın [start, end) saniyelik bölümü; uçlarda kısa yumuşatma (tık sesi olmasın)."""
    seg = xs[int(start * SR):int(end * SR)]
    f = max(1, int(fade * SR))
    for i in range(min(f, len(seg))):
        k = i / f
        seg[i] *= k
        seg[-1 - i] *= k
    return seg

def normalize(xs, peak=1.0):
    m = max(1e-9, max(abs(v) for v in xs))
    return [v / m * peak for v in xs]

def lowpass(xs, cutoff_hz):
    """Tek kutuplu alçak geçiren: sesi uzaklaştırır (tiz kısımlar havada kaybolur)."""
    a = 1 - math.exp(-2 * math.pi * cutoff_hz / SR)
    y, out = 0.0, []
    for v in xs:
        y += a * (v - y)
        out.append(y)
    return out

def highpass(xs, cutoff_hz):
    """Alçak uğultuyu (trafik, rüzgâr gürültüsü) atar."""
    low = lowpass(xs, cutoff_hz)
    return [v - l for v, l in zip(xs, low)]

def gusts(dur, seed, low=0.08, high=1.0, min_step=3.0, max_step=9.0):
    """Rüzgâr şiddeti zarfı: rastgele aralıklarla sertleşip neredeyse susan, yumuşak geçişli eğri."""
    rnd = random.Random(seed)
    points, t = [(0.0, rnd.uniform(low, high))], 0.0
    while t < dur:
        t += rnd.uniform(min_step, max_step)
        # Ara ara gerçekten sakinleşsin: düşük değerler daha sık
        points.append((t, low + (high - low) * rnd.random() ** 1.8))
    out, j = [], 0
    for i in range(int(dur * SR)):
        x = i / SR
        while points[j + 1][0] < x:
            j += 1
        (t0, v0), (t1, v1) = points[j], points[j + 1]
        k = (x - t0) / (t1 - t0)
        k = k * k * (3 - 2 * k)
        out.append(v0 + (v1 - v0) * k)
    return out

def loudest(xs, sec):
    """Kaydın en canlı `sec` saniyelik bölümünün başlangıcı (saniye): döngüye en dolu kısım alınsın."""
    per = [math.sqrt(sum(v * v for v in xs[i:i + SR]) / SR) for i in range(0, max(1, len(xs) - SR), SR)]
    n = max(1, int(sec))
    if len(per) <= n:
        return 0.0
    return float(max(range(len(per) - n + 1), key=lambda i: sum(per[i:i + n])))

def loop_bed(xs, start, length, total, gain, fade=1.5):
    """Kaydın bir bölümünü `total` saniye boyunca üst üste binen geçişlerle tekrarlar (kesintisiz zemin sesi)."""
    piece = cut(xs, start, start + length, fade)
    out = [0.0] * int(total * SR)
    t = 0.0
    while t < total:
        add(out, t, piece, gain)
        t += length - fade
    return out

def hum(f, dur, gain=0.2, attack=0.35, release=0.6, vibrato=0.004):
    """Mırıldanma / alçak koro: yumuşak giriş-çıkış, hafif titreşim, birkaç sönük harmonik."""
    n = int(dur * SR)
    out = []
    ph = 0.0
    for i in range(n):
        t = i / SR
        env = min(1.0, t / attack, max(0.0, (dur - t) / release))
        ph += 2 * math.pi * f * (1 + vibrato * math.sin(2 * math.pi * 5.0 * t)) / SR
        out.append((math.sin(ph) + 0.35 * math.sin(2 * ph) + 0.12 * math.sin(3 * ph)) * env * gain)
    return out
