# Ses ve müzik lisansları

Bu klasördeki sesler ya **projenin kendisi tarafından kodla sentezlenmiştir** (telif projeye ait, kısıt yok) ya da
**CC0** (kamu malı) lisanslı gerçek kayıtlarla karıştırılmıştır. CC0 ticari kullanım dahil serbesttir, isim vermek
zorunlu değildir; yine de kaynaklar aşağıda yazılıdır.

Yeniden üretmek için:

- Sentez (gece, oylama ezgisi): `python3 scripts/synth-audio.py <çıktı-klasörü>`
- Kayıtlı karışımlar (menü, gündüz, sabah, oylama, asılma, tartışma sonu): `python3 scripts/build-mixed-audio.py <kayıt-klasörü> <çıktı-klasörü>`
  (kayıtların indirilmesi betiğin başında yazılı)
- Ardından macOS'ta: `afconvert -f m4af -d aac -b 64000 -s 0 <ad>.wav <ad>.m4a`

| Dosya | Kullanım | İçerik | Lisans |
|---|---|---|---|
| `menu.m4a` | Giriş / ana menü (40 sn döngü) | Köyde gece: iniş çıkışlı rüzgâr (sentez), cırcır böcekleri, uzak köpek havlamaları, baykuş, uzak çan, kısık uğultu ve seyrek piyano (sentez) | CC0 kayıtlar + Proje |
| `night.m4a` | Gece ambiyansı (30 sn döngü) | Uğuldayan rüzgâr, uyumsuz drone, uzak çan | Proje (sentez) |
| `day.m4a` | Gündüz: sabah ve tartışma (40 sn döngü; 5 sn sonra kısılır) | Köy gündüzü: kuş cıvıltıları, ağaçlarda esinti, tavuklar, uzak koyun ve inek çanları, bir kez uzak köpek; çok uzak, kısık kalabalık uğultusu | CC0 kayıtlar |
| `morning-death.m4a` | Sabah, gece biri öldüyse | Ağır vuruş (sentez), cenaze çanı, uzaktan çığlık | CC0 kayıtlar + Proje |
| `morning-safe.m4a` | Sabah, kimse ölmediyse | Horoz | CC0 kayıt |
| `vote.m4a` | Oylama başlarken | Tek, derin çan vuruşu; uzun sönüm (sentez) | CC0 kayıt + Proje |
| `vote-theme.m4a` | Oylama sürerken (30 sn döngü; köy sesleri susarken yavaşça girer) | Ağır, sade bir denizci havası: alçak uğultu, mırıldanan tek melodi, yumuşak bas. Projeye ait özgün ezgi | Proje (sentez) |
| `hanged.m4a` | Karar: biri asıldıysa | Tahta kapak düşer, ağır vuruş (sentez), ip gıcırdar | CC0 kayıtlar + Proje |
| `silence.m4a` | Tartışmanın son 10 saniyesi | Masaya kalemle vurup "silence please" | CC0 kayıt |
| `cast.m4a` / `pass.m4a` | Gizli oylama: oy verildi / pas geçildi | Tahta vuruşu + küçük çın (sentez) / boğuk vuruş | CC0 kayıt + Proje |

## Kayıt kaynakları (Freesound, hepsi Creative Commons 0)

| Kullanıldığı yer | Kayıt |
|---|---|
| Menü: cırcır böcekleri | [brunoboselli — Night Ambience](https://freesound.org/people/brunoboselli/sounds/459675/) |
| Menü ve gündüz: uzak köpekler | [philippe b — countryside at night with a dog barking afar](https://freesound.org/people/philippe%20b/sounds/165567/) |
| Menü: baykuş | [gadzooks — owl hoot](https://freesound.org/s/326350/) |
| Menü, sabah ve oylama: çan | [SamuelGremaud — TOLLING BELL](https://freesound.org/people/SamuelGremaud/sounds/454855/) |
| Sabah: çığlık | [The_Sound_Side — woman screaming of fear](https://freesound.org/s/319258/) |
| Sabah: horoz | [BenjaminNelan — Rooster Crow 3](https://freesound.org/people/BenjaminNelan/sounds/435506/) |
| Gündüz: uzak kalabalık | [BeeProductive — Angry crowd](https://freesound.org/people/BeeProductive/sounds/395583/) |
| Gündüz: kuşlar | [AshruKumarsEye — Day Morning Bird village Ghughu Ambiance](https://freesound.org/people/AshruKumarsEye/sounds/737615/) |
| Gündüz: tavuklar | [blaukreuz — Tichindeal ChickenYard1](https://freesound.org/people/blaukreuz/sounds/539743/) |
| Gündüz: koyun çanları | [runeble — sheep bells](https://freesound.org/people/runeble/sounds/402638/) |
| Gündüz: inek çanları | [bruno.auzet — salers cowbells](https://freesound.org/people/bruno.auzet/sounds/700525/) |
| Gündüz: ağaçlarda esinti | [dflee4 — Windy Trees at Home](https://freesound.org/people/dflee4/sounds/685594/) |
| Asılma: ip | [jergonda — Hang Man's Rope](https://freesound.org/s/254735/) |
| Asılma ve oylama: tahta vuruşu | [Breviceps — Wooden Thud (Mono)](https://freesound.org/people/Breviceps/sounds/449955/) |
| Tartışma sonu: "silence please" | [V.imp.sounds — silence please](https://freesound.org/people/V.imp.sounds/sounds/852201/) |

## Dışarıdan ses eklerken

Bir dosyayı başka bir kaynaktan değiştirirsen bu tabloya **kaynak bağlantısını, yazarı ve lisansı** yaz.
Güvenli lisanslar: CC0 (Kenney.nl, OpenGameArt CC0, Freesound CC0), Pixabay lisansı.
CC-BY ise yazarın adı uygulama içinde (ör. Ayarlar > Hakkında) belirtilmelidir.
