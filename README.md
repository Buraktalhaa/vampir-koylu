# Vampir Köylü

Tek telefonla, elden ele oynanan bir saklambaç ve suçlama oyunu (Werewolf / Wolvesville benzeri).
Gece vampirler avlanır, gündüz köy aralarındaki vampirleri bulup asmaya çalışır. Türkçe ve İngilizce.

## Nasıl oynanır

**Amaç**

- **Köy:** bütün vampirleri bulup asmak.
- **Vampirler:** sayıca köylülere eşit ya da fazla olmak.
- **Tarafsızlar:** kendi koşulunun peşindedir (ör. Deli asılmak ister).

**Bir tur**

1. **Kurulum.** Oyuncu adları oturma sırasıyla girilir, karakterler seçilir (sabit sayı, rastgele aralık ya da "Yok"; *Klasik Mod* hazır bir başlangıçtır), ayarlar yapılır.
2. **Gece.** Telefon sırayla herkese gider. Adı yazan kişi telefonu alır, diğerleri bakmaz. Herkes rolünü görür; yeteneği olan hedefini seçer, olmayan kısa bir soruyu cevaplar. Böylece kimse kimseyi ekranda kalma süresinden tanıyamaz.
3. **Sabah.** Telefon ortaya konur; gece kimin öldüğü açıklanır.
4. **Tartışma.** Süre boyunca herkes şüphelerini konuşur. Süre uzatılabilir ya da erken bitirilebilir.
5. **Oylama.** En çok oyu alan asılır; beraberlikte kimse asılmaz. Gizli oylamada telefon elden ele dolaşır, açık oylamada oy sayıları ortada girilir. Sonra yeni gece başlar.

Son vampir ölünce köy, vampirler köylülere eşit olunca vampirler kazanır. Oyun sonunda herkesin rolü ve gece gece neler olduğu gösterilir. Uygulama kapansa da oyun kaldığı yerden devam eder.

**Karakterler (15)**

| Takım | Karakterler |
|---|---|
| Köy | Köylü, Kâhin, Şifacı, İntikamcı, Büyücü, Belediye Başkanı, Fedai, Gece Misafiri, Dedektif, Lanetli, Şaman |
| Vampirler | Vampir, Yalnız Vampir |
| Tarafsız | Deli, Rol Çalan |

Her karakterin ne yaptığı uygulamada **Karakterler** bölümünde ve oyun sırasında ⓘ ile görülür. Kuralların özeti **Nasıl Oynanır** ekranında.

## Çalıştırma

```bash
npm install
npx expo start
```

Telefonda **Expo Go** ile QR kodu okut (telefon ve bilgisayar aynı Wi-Fi'da olmalı; olmuyorsa `npx expo start --tunnel`).
Değişiklikler görünmüyorsa önbelleği temizle: `npx expo start -c`.

## Komutlar

| Komut | Ne yapar |
|---|---|
| `npm test` | Bütün testler (kurallar, metinler, portreler ve her ekranın hatasız açılması) |
| `npx tsc --noEmit` | Tip kontrolü |
| `npx expo lint` | Lint |
| `npm run new-role -- <id> <village\|vampire\|neutral>` | Yeni karakter iskeleti |
| `npm run portraits` / `npm run art` | SVG çizimleri koda gömer (`assets/` değişince) |

Bir işi bitirmeden önce test, tip kontrolü ve lint temiz olmalı.

## Proje yapısı

| Klasör | İçerik |
|---|---|
| `src/app/` | Ekranlar (Expo Router): menü, kurulum, oyun, karakterler, nasıl oynanır, ayarlar |
| `src/game/` | Oyun motoru: roller, kurallar, kurulum, kazanma. Arayüzden bağımsız ve testli |
| `src/components/` | `ui` genel parçalar, `game` oyun ekranları, `role` / `player` / `setup` karakter ve oyuncu parçaları, `art` sahneler ve görseller |
| `src/i18n/` | Metinler: `locales/tr.ts`, `locales/en.ts` (yapısı `types.ts`) |
| `src/theme/` | Renk, yazı ve hareket değerleri; portreler ve çizimler (`*.generated.ts` elle düzenlenmez) |
| `src/feedback/` | Müzik, ses efektleri, titreşim ve uygulama ayarları |
| `src/store/` | Kurulum taslağı ve devam eden oyunun kaydı |
| `assets/` | Portreler, sahneler, sesler, uygulama ikonu |
| `design/puppet/` | Gölge Kukla tasarım kaynakları: portre kılavuzu, renk/yazı/hareket tabloları, ekran çizimleri |
| `scripts/` | Karakter iskeleti, çizimleri ve sesleri üreten betikler |
| `__tests__/` | Testler (yardımcılar `test-utils/` içinde) |

Kod kuralı: göreli import (`./`, `../`) yok; `@/…` (`src/`), `@assets/…`, `@test-utils/…` kısayolları kullanılır.

## Yeni karakter eklemek

```bash
npm run new-role -- hunter village
```

Komut iskeleti kurar; sonra:

1. `src/game/roles/<id>.ts`: kurallar (yetenekler, oy ağırlığı, kazanma koşulu…).
2. `src/i18n/locales/tr.ts` ve `en.ts`: `TODO` metinleri. Doldurulmazsa testler hata verir.
3. `assets/portraits/<id>.svg` ve `<id>-small.svg`: portre (komut geçici olarak Köylü'yü kopyalar). Kurallar `design/puppet/PORTRE_KILAVUZU.md`'de; sonra `npm run portraits`.
4. `__tests__/role-<id>-test.ts`: kural testleri, ardından `npm test`.

Kurulum, karakterler, gece ve oyun sonu ekranları yeni karakteri kendiliğinden gösterir. Yeni bir mekanik gerekiyorsa `src/game/engine/effects.ts` içine bir efekt eklenir.

## Sesler ve görseller

- **Görseller** (portreler, sahneler, logo) projeye özel çizildi; kaynakları `design/puppet/` ve `scripts/art/` içinde.
- **Sesler** kodla üretildi ya da telifsiz (CC0) kayıtlarla karıştırıldı. Kaynaklar ve yeniden üretme adımları: `assets/audio/LICENSES.md`.

## Bağımlılıklar

Yalnızca yaygın ve köklü kütüphaneler kullanılır; küçük işler projede yazılır. Paketler `npx expo install <paket>` ile eklenir.

| Paket | Neden |
|---|---|
| `expo-*`, `react-native-*` | Expo modülleri ve Expo Router |
| `react-native-svg` | Portreler, sahneler, geri sayım halkası |
| `react-native-reanimated` | Kukla ve sahne hareketleri, geçişler (hareket azaltma ayarına uyar) |
| `expo-audio` | Müzik ve ses efektleri |
| `@react-native-async-storage/async-storage` | Oyuncu listesi, ayarlar, devam eden oyun |
| `@expo-google-fonts/*` | Cinzel ve Karla yazı tipleri |
| `lucide-react-native` | Arayüz ikonları |
| `jest`, `jest-expo`, `react-test-renderer` | Testler |
