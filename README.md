# Vampir Köylü

Tek telefonda, elden ele oynanan bir sosyal çıkarım oyunu (Wolvesville / Werewolf benzeri). Expo + React Native + Expo Router.

## Çalıştırma

```bash
npm install
npx expo start
```

Telefonda **Expo Go** ile QR kodu okut (telefon ve bilgisayar aynı Wi-Fi'da olmalı; olmuyorsa `npx expo start --tunnel`).
Değişiklikler görünmüyorsa önbelleği temizle: `npx expo start --clear`.

## Testler

Oyun kurallarının (karakterler, oylama, kazanma, kurulum, çeviriler) doğru çalıştığını kontrol eden birim testleri ve
bütün ekranların gerçek oyun durumlarıyla hatasız açıldığını kontrol eden ekran testleri.

```bash
npm test             # tüm testleri bir kez çalıştırır
npm run test:watch   # dosya değiştikçe testleri tekrar çalıştırır
```

Tek bir dosyayı ya da tek bir testi çalıştırmak için:

```bash
npx jest __tests__/roles-test.ts      # sadece bu dosya
npx jest -t "Şifacı"                   # adında "Şifacı" geçen testler
```

| Dosya | Ne kontrol eder |
|---|---|
| `__tests__/roles-test.ts` | Her karakterin yetenekleri (Vampir, Şifacı, Büyücü, İntikamcı, Köylü) |
| `__tests__/flow-test.ts` | İlk gece ayarı, gündüz oylaması, kazanma koşulları, ölenin rolünün açıklanması |
| `__tests__/events-test.ts` | Oyun sonu özetindeki olay kaydı |
| `__tests__/setup-test.ts` | Rol dağılımı (rastgele / sabit / karışık) ve kurulum hataları |
| `__tests__/i18n-test.ts` | Her dilde tüm karakter ve yetenek metinlerinin eksiksiz olması |
| `__tests__/portraits-test.ts` | Her karakterin portresinin var olması ve çizim kurallarına uyması |
| `__tests__/avatars-test.ts` | Aynı oyunda oyunculara farklı avatar dağıtılması |
| `__tests__/screens-test.tsx` | Bütün sayfalar, 15 karakterin gece sırası ve oyunun her aşaması render edilir; çökme ya da konsol hatası olmamalı |

Ortak test yardımcıları `test-utils/` içinde: `game.ts` rolleri sırayla dağıtarak (rastgelelik olmadan) oyun kurar,
`render.tsx` bir ekranı uygulamanın sağlayıcılarıyla render eder ve konsol hatasında testi düşürür.

Yeni bir karakter ekledikten sonra `npm test` çalıştır: eski kurallar bozulduysa ya da yeni karakterin çevirisi eksikse testler hata verir.

## Kontroller

```bash
npx tsc --noEmit   # tip kontrolü
npx expo lint      # lint
```

## Yeni karakter eklemek

```bash
npm run new-role -- <id> <village|vampire|neutral>
# örnek: npm run new-role -- hunter village
```

Komut iskeleti kurar; sonra şunları doldur:

1. `src/game/roles/<id>.ts` — kurallar (yetenekler, oy ağırlığı, kazanma koşulu…)
2. `src/i18n/locales/tr.ts` ve `en.ts` — `TODO` metinleri (isim, açıklama, ⓘ detayı, yetenek metinleri)
3. `assets/portraits/<id>.svg` ve `<id>-small.svg` — gölge kukla portresi (komut geçici olarak Köylü'yü kopyalar).
   Kurallar: `design/puppet/PORTRE_KILAVUZU.md`. Çizim kaynağı `scripts/art/portraits.py`
   (`python3 scripts/art/portraits.py assets/portraits`); SVG'ler değişince `npm run portraits`.
   Sahne, an, amblem, avatar ve logo değişince `npm run art`
4. `__tests__/role-<id>-test.ts` — kural testleri
5. `npm test` — metinlerde `TODO` kaldıysa test başarısız olur

Kurulum ekranı, ansiklopedi, gece ekranı, oyun sonu özeti gibi yerler yeni karakteri kendiliğinden gösterir.
Yeni bir **mekanik** gerekiyorsa (mevcut `kill` / `protect` / `protectAll` / `investigate` yetmiyorsa)
`src/game/engine/effects.ts` içine tek bir efekt eklenir.

## Import kuralı

Göreli yol (`./`, `../`) kullanılmaz; her import tam yolu gösterir:

| Kısayol | Klasör |
|---|---|
| `@/…` | `src/…` |
| `@assets/…` | `assets/…` (ör. sesler) |
| `@test-utils/…` | `test-utils/…` (yalnızca testler) |

`src/game` içindeki dosyalar birbirini modül yoluyla alır (`@/game/types`, `@/game/roles`); `@/game` toplu
dosyası yalnızca oyun motorunun dışından kullanılır (döngüsel import olmasın diye).

## Klasörler

| Klasör | İçerik |
|---|---|
| `src/app/` | Ekranlar (Expo Router). `game.tsx` yalnızca oyun akışını yönetir |
| `src/game/` | Oyun motoru: roller, kurallar, kurulum, olaylar (arayüzden bağımsız, testli) |
| `src/components/ui/` | Genel yapı taşları: `AppText`, `Button`, `IconButton`, `Screen`, `ScreenHeader`, `SectionLabel`, `TextField`, `Chip`, `Stepper`, `SettingSwitch`, `SettingsGroup`, `BottomSheet`, `SortableGrid`, `ErrorBox`, `InfoBand`, `ActionBar`, `CountdownRing` |
| `src/components/game/` | Oyun ekranları: `Handoff`, `NightTurn`, `IdleTurn`, `SpellChoice`, `TargetPicker`, `MorningReport`, `Discussion`, `SecretVote`, `OpenVote`, `Verdict`, `Revenge`, `GameOver` ve ortak parçaları |
| `src/components/player/` | Oyuncu avatarı ve oyuncu ızgarası |
| `src/components/role/` | Karakter kartı, madalyon, rol rozeti, takım etiketi |
| `src/components/setup/` | Kurulum parçaları: karakter kartı (`RoleSlotCard`), aralık paneli (`RangeSheet`) |
| `src/feedback/` | Müzik, ses efektleri, titreşim ve uygulama ayarları |
| `src/components/art/` | Ana menü görseli, rastgele gece manzaraları, kukla perdesi ışığı (SVG) |
| `src/components/icons/` | Lucide'da olmayan özel ikonlar (ör. yarasa) |
| `src/i18n/` | Dil desteği: `types.ts` (metin yapısı), `locales/tr.ts`, `locales/en.ts` |
| `src/store/` | Kurulum taslağı ve devam eden oyunun kaydı |
| `src/navigation/` | Gezinme yardımcıları (geri, ana menü, oyunu / kurulumu aç); ana menü yığının dibinde kalır |
| `src/theme/` | Tasarım token'ları, faz bağlamı, takım görselleri, portreler ve çizimler (`*.generated.ts` dosyaları betikle üretilir, elle düzenlenmez) |
| `assets/portraits/` | Karakter portreleri (SVG, `#TEAM` = takım rengi yer tutucusu) |
| `assets/art/` | Sahneler (menü, 6 gece, 3 gündüz), dramatik anlar, takım amblemleri, oyuncu avatarları, logo (SVG) |
| `assets/brand/` | Uygulama ikonu, Android uyarlanabilir ikon, açılış ekranı |
| `design/puppet/` | Gölge Kukla tasarım kaynakları: portre kılavuzu, renk/yazı/hareket tabloları, bileşen tablosu, 13 ekran çizimi ve ölçü notları (`screens/`) |
| `src/hooks/` | Ortak hook'lar (ör. geri sayım) |

## Bağımlılık politikası

Dışarıdan yalnızca yaygın ve köklü kütüphaneler kullanılır; küçük şeyler projede yazılır.

| Paket | Neden |
|---|---|
| `expo-*`, `react-native-*` | Expo'nun kendi modülleri ve Expo Router'ın zorunlu bağımlılıkları |
| `react-native-svg` | SVG çizimler (madalyonlar, sahneler, geri sayım halkası) |
| `@react-native-async-storage/async-storage` | Oyuncu listesi, ayarlar ve devam eden oyunun kaydı |
| `@expo-google-fonts/*` | Cinzel, Karla, Pirata One fontları |
| `lucide-react-native` | İkon seti |
| `react-native-reanimated` | Hareket: kukla parçaları, faz geçişi, basma, giriş animasyonları (hareket azaltma ayarına uyar) |
| `expo-audio` | Müzik ve ses efektleri (kodla üretilen ve CC0 kayıtlarla karıştırılan sesler, bkz. `assets/audio/LICENSES.md`; betikler `scripts/synth-audio.py`, `scripts/build-mixed-audio.py`) |
| `jest`, `jest-expo`, `react-test-renderer` (geliştirme) | Birim ve ekran testleri |

Yeni paket eklemeden önce: bu iş birkaç satırla yazılabiliyorsa yazılır. Paket gerekiyorsa `npx expo install <paket>` ile eklenir.
