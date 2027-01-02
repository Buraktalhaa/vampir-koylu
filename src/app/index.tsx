import { router } from 'expo-router';
import { BookOpen, ChevronRight, CircleHelp, Settings } from 'lucide-react-native';
import { useState } from 'react';
import { type LayoutChangeEvent, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Logo } from '@/components/art/Logo';
import { Scene, sceneY } from '@/components/art/Scene';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { alivePlayers } from '@/game';
import { useLanguage } from '@/i18n/LanguageProvider';
import { useGame } from '@/store/GameProvider';
import { colors, radius, space } from '@/theme/tokens';

/** Menü sahnesinde kuklaların baş (şapka) hizası, sahnenin kendi koordinatında (390×844). */
const PUPPET_HEAD_Y = 325;
/** Logo ile kuklaların başı arasında kalacak en az boşluk. */
const HEAD_GAP = 12;
/** Bu yükseklikten kısa ekranlarda (ör. iPhone SE) logo küçülür. */
const SHORT_SCREEN = 760;

/**
 * Sahne ne kadar aşağı kaysın ki kuklaların başı logonun altında kalsın (kısa telefonlar, iPad).
 * Kuklaların altındaki koyu bölge alt çubuğun arkasına kayar; en fazla ekranın dörtte biri.
 */
function sceneSink(width: number, height: number, heroBottom: number): number {
  const max = height * 0.25;
  for (let sink = 0; sink <= max; sink += 4) {
    if (sceneY(PUPPET_HEAD_Y, width, height + sink) >= heroBottom + HEAD_GAP) return sink;
  }
  return max;
}

/** Ana menü: kandil perdesinde köylü ile vampir karşı karşıya; logo üstte, butonlar altta (tek elle). */
export default function MainMenu() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const short = height < SHORT_SCREEN;
  // Logo + slogan bloğunun ekrandaki alt kenarı (ölçülünce sahne yerleşir; ölçülmeden çizilmez ki zıplamasın).
  const [heroBottom, setHeroBottom] = useState<number>();
  const onHeroLayout = (e: LayoutChangeEvent) => {
    const { y, height: h } = e.nativeEvent.layout;
    setHeroBottom(insets.top + y + h);
  };
  const sink = heroBottom === undefined ? 0 : sceneSink(width, height, heroBottom);
  const { t, language, setLanguage } = useLanguage();
  const { session } = useGame();
  const game = session?.game;
  const when = game ? (game.phase === 'night' ? t.game.night(game.round) : t.game.day(game.round)) : '';

  return (
    <Screen
      backdrop={heroBottom === undefined ? <View /> : <Scene id="menu" style={sink ? { bottom: -sink } : undefined} />}
      footer={
        <>
          {game ? (
            <Button
              label={t.menu.resume}
              sublabel={t.menu.resumeInfo(when, alivePlayers(game).length)}
              variant="secondary"
              trailingIcon={ChevronRight}
              onPress={() => router.push('/game')}
            />
          ) : null}
          <Button label={t.menu.newGame} onPress={() => router.push('/new-game')} />
          <Button label={t.howTo.menu} icon={CircleHelp} variant="tertiary" onPress={() => router.push('/how-to-play')} />
          <View style={styles.row}>
            <View style={styles.flex}>
              <Button label={t.menu.roles} icon={BookOpen} variant="tertiary" onPress={() => router.push('/roles')} />
            </View>
            <View style={styles.flex}>
              <Button label={t.menu.settings} icon={Settings} variant="tertiary" onPress={() => router.push('/settings')} />
            </View>
          </View>
        </>
      }
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t.appSettings.language}
        onPress={() => setLanguage(language === 'tr' ? 'en' : 'tr')}
        hitSlop={8}
        style={styles.lang}
      >
        <AppText variant="caption" color={colors.textInverse}>
          {language === 'tr' ? 'TR · en' : 'tr · EN'}
        </AppText>
      </Pressable>
      <View style={[styles.hero, short && styles.heroShort]} onLayout={onHeroLayout}>
        <Logo width={short ? 230 : 290} />
        <AppText color={colors.textInverse} style={styles.tagline}>
          {t.menu.tagline}
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  lang: {
    alignSelf: 'flex-end',
    paddingHorizontal: space[4],
    paddingVertical: space[2],
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.lamp.edge,
    backgroundColor: 'rgba(248, 207, 140, 0.35)',
  },
  hero: { paddingTop: space[6], alignItems: 'center', gap: space[3] },
  heroShort: { paddingTop: 0, gap: space[2] },
  tagline: { textAlign: 'center', lineHeight: 22, maxWidth: 260 },
  row: { flexDirection: 'row', gap: space[3] },
  flex: { flex: 1 },
});
