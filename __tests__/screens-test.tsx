/**
 * Bütün sayfalar ve oyunun her aşaması gerçek oyun durumlarıyla render edilir; çökme ya da konsol hatası olmamalı.
 * Yerel modüller (ses, gezinme, animasyon, depolama) taklit edilir; görsel doğruluğu değil, ekranların açıldığını test eder.
 */
import { allRandomSetup, classicSetup, DEFAULT_SETTINGS, resolveDayVote, resolveNight, ROLE_IDS, type GameState, type RoleId } from '@/game';
import { newSession, type Session, type Stage } from '@/store/session';
import { everyoneVotes, makeGame } from '@test-utils/game';
import { renderScreen } from '@test-utils/render';

jest.mock('lucide-react-native', () => new Proxy({ __esModule: true }, { get: (t: any, k) => (k in t ? t[k] : () => null) }));
jest.mock('react-native-reanimated', () => {
  const RN = require('react-native');
  const id = (v: unknown) => v;
  const builder = () => {
    const b: Record<string, unknown> = {};
    b.delay = () => b;
    b.duration = () => b;
    return b;
  };
  return {
    __esModule: true,
    default: { View: RN.View },
    useSharedValue: (v: number) => ({ get: () => v, set: () => {} }),
    useAnimatedStyle: () => ({}),
    useReducedMotion: () => false,
    withTiming: id,
    withRepeat: id,
    withSequence: (...a: unknown[]) => a[0],
    withDelay: (_: number, a: unknown) => a,
    cancelAnimation: () => {},
    Easing: { bezier: () => id, out: () => id, inOut: () => id, quad: id, sin: id, linear: id },
    FadeIn: builder(),
    FadeInDown: builder(),
    FadeInUp: builder(),
  };
});
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children }: { children: React.ReactNode }) => children,
  SafeAreaProvider: ({ children }: { children: React.ReactNode }) => children,
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('expo-router', () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), dismiss: jest.fn(), canGoBack: () => true, canDismiss: () => true, dismissTo: jest.fn() },
  useLocalSearchParams: () => (globalThis as any).__params ?? {},
}));
jest.mock('expo-keep-awake', () => ({ useKeepAwake: () => {} }));
jest.mock('expo-haptics', () => new Proxy({ __esModule: true }, { get: () => () => Promise.resolve() }));
jest.mock('expo-audio', () => ({
  setAudioModeAsync: () => Promise.resolve(),
  createAudioPlayer: () => ({ play() {}, pause() {}, seekTo: () => Promise.resolve(), addListener: () => ({ remove() {} }), isLoaded: true, playing: false }),
}));
jest.mock('expo-localization', () => ({ getLocales: () => [{ languageCode: 'tr' }] }));
jest.mock('@/store/GameProvider', () => ({
  useGame: () => (globalThis as any).__game,
  useAvatarRoster: () => undefined,
}));

const g = globalThis as any;

function setStore(session: Session | null, names = ['Ayşe', 'Can', 'Elif', 'Zeynep', 'Mehmet', 'Deniz']) {
  g.__game = {
    session,
    draft: { names, setup: classicSetup(), settings: DEFAULT_SETTINGS },
    updateDraft: () => {},
    startSession: () => {},
    updateSession: () => {},
    endSession: () => {},
  };
}

const page = (path: string) => () => {
  const Page = require(path).default;
  return <Page />;
};
const Game = page('@/app/game');
const session = (game: GameState, flow: Partial<Session['flow']> = {}): Session => {
  const s = newSession(game);
  return { game, flow: { ...s.flow, ...flow } };
};

describe('sayfalar', () => {
  it.each([
    ['ana menü (oyun yok)', '@/app/index', false],
    ['ana menü (devam eden oyun)', '@/app/index', true],
    ['oyuncular', '@/app/new-game/index', false],
    ['karakterler', '@/app/new-game/roles', false],
    ['oyun ayarları', '@/app/new-game/settings', false],
    ['ansiklopedi', '@/app/roles/index', false],
    ['nasıl oynanır', '@/app/how-to-play', false],
    ['uygulama ayarları', '@/app/settings', false],
  ])('%s', async (_, path, withSession) => {
    setStore(withSession ? session(makeGame(['vampire', 'seer', 'villager', 'villager'])) : null);
    await renderScreen(page(path));
  });

  it.each(ROLE_IDS)('karakter detayı: %s', async (id) => {
    setStore(null);
    g.__params = { id };
    await renderScreen(page('@/app/roles/[id]'));
  });

  it('kurulum: hatalı dağılım (kişi az)', async () => {
    setStore(null, ['A', 'B']);
    g.__game.draft.setup = allRandomSetup();
    await renderScreen(page('@/app/new-game/roles'));
  });
});

const ALL: RoleId[] = ['vampire', 'villager', 'seer', 'healer', 'witch', 'avenger', 'mayor', 'jester', 'bodyguard', 'visitor', 'detective', 'loneVampire', 'cursed', 'shaman', 'thief'];
const base = () => makeGame(ALL);
const ids = (game: GameState) => game.players.filter((p) => p.alive).map((p) => p.id);

describe('oyun aşamaları', () => {
  it('devir ekranı', async () => {
    setStore(session(base(), { stage: 'reveal', shown: false }));
    await renderScreen(Game);
  });

  it.each(ALL.map((r, i) => [r, i] as const))('ilk gece (yetenekli): %s', async (_, i) => {
    const game = base();
    setStore(session(game, { stage: 'reveal', shown: true, queue: ids(game), turn: i }));
    await renderScreen(Game);
  });

  it.each(ALL.map((r, i) => [r, i] as const))('rol açılışı (yeteneksiz): %s', async (_, i) => {
    const game = makeGame(ALL, { firstNightActions: false });
    setStore(session(game, { stage: 'reveal', shown: true, queue: ids(game), turn: i }));
    await renderScreen(Game);
  });

  it.each(ALL.map((r, i) => [r, i] as const))('2. gece: %s', async (_, i) => {
    const game = resolveDayVote(resolveNight(base(), [{ actorId: 'p1', abilityId: 'bite', targetId: 'p2' }]), {});
    setStore(session(game, { stage: 'night', shown: true, queue: ids(game), turn: Math.min(i, ids(game).length - 1) }));
    await renderScreen(Game);
  });

  it.each([
    ['sabah: biri öldü', () => resolveNight(base(), [{ actorId: 'p1', abilityId: 'bite', targetId: 'p2' }]), 'morning'],
    ['sabah: kimse ölmedi', () => resolveNight(base(), []), 'morning'],
    ['tartışma (1. gün, oylamasız)', () => resolveNight(makeGame(ALL, { firstNightActions: false }), []), 'discussion'],
    ['tartışma (oylamalı)', () => resolveNight(base(), []), 'discussion'],
    ['açık oylama', () => resolveNight(makeGame(ALL, { voteMode: 'open' }), []), 'vote'],
    ['gizli oylama', () => resolveNight(base(), []), 'vote'],
    ['karar: asıldı', () => resolveDayVote(resolveNight(base(), []), everyoneVotes(base(), 'p3')), 'verdict'],
    ['karar: beraberlik', () => resolveDayVote(resolveNight(base(), []), { p3: 'p4', p4: 'p3' }), 'verdict'],
    ['karar: İntikamcı asıldı', () => resolveDayVote(resolveNight(base(), []), everyoneVotes(base(), 'p6')), 'verdict'],
    ['intikam seçimi', () => resolveDayVote(resolveNight(base(), []), everyoneVotes(base(), 'p6')), 'revenge'],
  ] as const)('%s', async (_, make, stage) => {
    const game = make();
    setStore(session(game, { stage: stage as Stage, shown: true, queue: ids(game), tally: { p3: 4, p4: 4 } }));
    await renderScreen(Game);
  });

  it('lanetini kullanmış Büyücü: tek kalan kalkan kendi düğmesiyle kullanılır (hedef ızgarası açılmaz)', async () => {
    const played = resolveDayVote(resolveNight(base(), [{ actorId: 'p5', abilityId: 'curse', targetId: 'p3' }]), {});
    const witch = played.players.findIndex((p) => p.roleId === 'witch');
    setStore(session(played, { stage: 'night', shown: true, queue: ids(played), turn: ids(played).indexOf(played.players[witch].id) }));
    const text = await renderScreen(Game);
    expect(text).toContain('Bu gece bir büyü kullanacak mısın?');
    expect(text).not.toContain('ONAYLA');
  });

  it('oyun sonu özeti: rolünü çalan oyuncunun yeteneği o anki rolüyle yazılır', async () => {
    // p15 Rol Çalan, p2'yi (Köylü) işaretler; p2 ısırılınca Rol Çalan Köylü olur.
    const played = resolveNight(base(), [
      { actorId: 'p15', abilityId: 'mark', targetId: 'p2' },
      { actorId: 'p1', abilityId: 'bite', targetId: 'p2' },
    ]);
    expect(played.players[14].roleId).toBe('villager');
    setStore(session({ ...played, winner: 'village' }, { stage: 'end' }));
    const text = await renderScreen(Game);
    expect(text).toContain('P15 (Rol Çalan)');
    expect(text).not.toContain(': mark');
  });

  it.each([
    ['köy kazandı', 'village', undefined],
    ['vampirler kazandı', 'vampire', undefined],
    ['Deli tek başına kazandı', 'neutral', ['p8']],
  ] as const)('oyun sonu: %s', async (_, winner, winners) => {
    const played = resolveDayVote(resolveNight(base(), [{ actorId: 'p1', abilityId: 'bite', targetId: 'p2' }]), everyoneVotes(base(), 'p8'));
    setStore(session({ ...played, winner, winners: winners ? [...winners] : undefined }, { stage: 'end' }));
    await renderScreen(Game);
  });
});
