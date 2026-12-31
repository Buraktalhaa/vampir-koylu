import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';

/**
 * Müzik ve ses efektleri. Uygulama boyunca tek örnek; React'ten bağımsız çalışır.
 * Sesler kodla üretildi ya da CC0 kayıtlarla karıştırıldı (scripts/synth-audio.py, scripts/build-mixed-audio.py) — bkz. assets/audio/LICENSES.md.
 */
const MUSIC = {
  menu: require('@assets/audio/menu.m4a'),
  night: require('@assets/audio/night.m4a'),
  day: require('@assets/audio/day.m4a'),
  /** Oylama sırasında: ağır, sade bir ezgi (çan çaldıktan sonra yavaşça girer). */
  voteTheme: require('@assets/audio/vote-theme.m4a'),
} as const;

const SOUNDS = {
  /** Oylama başlıyor: tek derin çan vuruşu. */
  vote: require('@assets/audio/vote.m4a'),
  /** Biri asıldı: kapak düşer, ip gıcırdar. */
  hanged: require('@assets/audio/hanged.m4a'),
  /** Tartışma bitmek üzere: kalemle masaya vurup "silence please". */
  silence: require('@assets/audio/silence.m4a'),
  /** Gizli oylama: oy verildi / pas geçildi. */
  cast: require('@assets/audio/cast.m4a'),
  pass: require('@assets/audio/pass.m4a'),
  /** Sabah: gece biri öldü (cenaze çanı + uzak çığlık). */
  morningDeath: require('@assets/audio/morning-death.m4a'),
  /** Sabah: kimse ölmedi (horoz). */
  morningSafe: require('@assets/audio/morning-safe.m4a'),
} as const;

export type MusicTrack = keyof typeof MUSIC;
export type SoundName = keyof typeof SOUNDS;

const MUSIC_VOLUME = 0.45;
/** Parçaya özel ses seviyesi (oylama ezgisi konuşmayı bastırmasın diye kısık). */
const TRACK_VOLUME: Partial<Record<MusicTrack, number>> = { voteTheme: 0.28 };
const volumeOf = (track: MusicTrack) => TRACK_VOLUME[track] ?? MUSIC_VOLUME;
/** Parça değişirken eskisinin kısılarak çıkma ve yenisinin yavaşça girme süreleri. */
const FADE_TO_SILENCE_MS = 4000;
const FADE_IN_MS = 2500;
const FADE_STEP_MS = 50;

/**
 * Konuşmayı bastırmasın diye kısılan parçalar: başta `afterMs` boyunca tam seste, sonra `fadeMs` içinde `to` oranına iner.
 * Gündüz köy sesleri ilk 5 sn duyulur, sonra arka planda kalır (tartışanlar birbirini duysun).
 */
const DUCK: Partial<Record<MusicTrack, { afterMs: number; fadeMs: number; to: number }>> = {
  // Birden gitmiş gibi duyulmasın: 4 sn'de yumuşakça %30'a iner; köy sesleri arkada hafifçe sürer.
  day: { afterMs: 5000, fadeMs: 4000, to: 0.3 },
};
const SOUND_VOLUME = 0.9;

const music: Partial<Record<MusicTrack, AudioPlayer>> = {};
const sounds: Partial<Record<SoundName, AudioPlayer>> = {};
/** Açılışta giriş müziği; ayarlar yüklenip müzik açılınca başlar. */
let current: MusicTrack | null = 'menu';
let musicEnabled = false;
let soundsEnabled = true;
let ready: Promise<void> | null = null;

/** Ses modu bir kez ayarlanır; çalma her zaman bu ayar bittikten sonra başlar. */
function audioReady(): Promise<void> {
  // Telefon sessiz modda olsa da çalar (sesi Ayarlar'dan kapatılabilir); başka uygulamanın müziğini kesmez.
  ready ??= setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'mixWithOthers' }).catch(() => {});
  return ready;
}

function musicPlayer(track: MusicTrack): AudioPlayer {
  let player = music[track];
  if (!player) {
    player = createAudioPlayer(MUSIC[track]);
    player.loop = true;
    player.volume = volumeOf(track);
    music[track] = player;
  }
  return player;
}

/**
 * Oynatıcı yüklendiğinde `run` çalışır (yüklüyse hemen). Yüklenmemiş oynatıcıya gelen play() yok sayılabiliyor:
 * gece müziği oyuna girerken ilk kez oluşturulup hemen çalınınca sessiz kalıyordu.
 */
function whenLoaded(player: AudioPlayer, run: () => void) {
  if (player.isLoaded) {
    run();
    return;
  }
  const sub = player.addListener('playbackStatusUpdate', (status) => {
    if (!status.isLoaded) return;
    sub.remove();
    run();
  });
}

/** Ses seviyesi geçişleri ve kısılma zamanlayıcıları; parça değişince iptal edilir. */
const ramps: Partial<Record<MusicTrack, ReturnType<typeof setInterval>>> = {};
const ducks: Partial<Record<MusicTrack, ReturnType<typeof setTimeout>>> = {};
/** Sessizliğe doğru kısılıp duracak parçalar (geri çağrılırsa kurtarılır). */
const stopping = new Set<MusicTrack>();

function cancel(track: MusicTrack) {
  clearInterval(ramps[track]);
  clearTimeout(ducks[track]);
  delete ramps[track];
  delete ducks[track];
  stopping.delete(track);
}

/** Ses seviyesini o anki değerinden `target`'a `ms` içinde yumuşakça götürür; bitince `done` çalışır. */
function ramp(track: MusicTrack, player: AudioPlayer, target: number, ms: number, done?: () => void) {
  clearInterval(ramps[track]);
  const from = player.volume;
  const steps = Math.max(1, Math.round(ms / FADE_STEP_MS));
  let step = 0;
  ramps[track] = setInterval(() => {
    step++;
    player.volume = from + (target - from) * Math.min(1, step / steps);
    if (step < steps) return;
    clearInterval(ramps[track]);
    delete ramps[track];
    done?.();
  }, FADE_STEP_MS);
}

/** Parça bir süre tam seste kalır, sonra konuşmayı bastırmayacak kadar kısılır (bkz. DUCK). */
function scheduleDuck(track: MusicTrack, player: AudioPlayer) {
  const duck = DUCK[track];
  if (!duck) return;
  ducks[track] = setTimeout(() => {
    delete ducks[track];
    if (current === track) ramp(track, player, volumeOf(track) * duck.to, duck.fadeMs);
  }, duck.afterMs);
}

/** Parçayı yavaşça açar (zaten çalıyorsa ve kısılmıyorsa olduğu gibi devam eder; susarken geri çağrılırsa geri yükselir). */
function start(track: MusicTrack) {
  const player = musicPlayer(track);
  whenLoaded(player, () => {
    if (!musicEnabled || current !== track) return;
    // Sabahtan tartışmaya geçişte olduğu gibi aynı parça sürüyorsa kısık haliyle devam eder.
    if (player.playing && !stopping.has(track)) return;
    cancel(track);
    if (!player.playing) {
      player.volume = 0;
      player.play();
    }
    ramp(track, player, volumeOf(track), FADE_IN_MS);
    scheduleDuck(track, player);
  });
}

/** Parçayı o anki seviyesinden `ms` içinde susturur ve durdurur (oylama başlarken kalabalık yavaşça susar). */
function fadeToSilence(track: MusicTrack, ms: number) {
  const player = music[track];
  if (!player?.playing || stopping.has(track)) return;
  cancel(track);
  stopping.add(track);
  ramp(track, player, 0, ms, () => {
    stopping.delete(track);
    player.pause();
    player.volume = volumeOf(track);
  });
}

function sync() {
  audioReady().then(() => {
    // Bütün parçalar önceden yüklenir; faz değişince geçiş beklemeden olur.
    for (const track of Object.keys(MUSIC) as MusicTrack[]) {
      const player = musicPlayer(track);
      if (musicEnabled && track === current) start(track);
      // Geçişler yumuşak: çalan parça birden kesilmez, kısılarak çıkar (yeni parça bu sırada yavaşça girer).
      else if (musicEnabled) fadeToSilence(track, FADE_TO_SILENCE_MS);
      else {
        cancel(track);
        player.pause();
        player.volume = volumeOf(track);
      }
    }
  });
}

/** Arka plan müziğini değiştirir (null = sessiz). Aynı parça zaten çalıyorsa kaldığı yerden devam eder. */
export function setMusicTrack(track: MusicTrack | null) {
  if (track === current) return;
  current = track;
  sync();
}

export function setMusicEnabled(enabled: boolean) {
  musicEnabled = enabled;
  sync();
}

export function setSoundsEnabled(enabled: boolean) {
  soundsEnabled = enabled;
  if (enabled) preloadSounds();
}

function soundPlayer(name: SoundName): AudioPlayer {
  let player = sounds[name];
  if (!player) {
    player = createAudioPlayer(SOUNDS[name]);
    player.volume = SOUND_VOLUME;
    sounds[name] = player;
  }
  return player;
}

/** Ses efektlerini önceden yükler; ilk çalışta gecikme ya da sessizlik olmasın. */
function preloadSounds() {
  audioReady().then(() => (Object.keys(SOUNDS) as SoundName[]).forEach(soundPlayer));
}

/** Kısa ses efekti çalar (ör. oylama başladı, sabah oldu). */
export function playSound(name: SoundName) {
  if (!soundsEnabled) return;
  audioReady().then(() => {
    const player = soundPlayer(name);
    whenLoaded(player, () => {
      player.seekTo(0).then(() => player.play()).catch(() => {});
    });
  });
}
