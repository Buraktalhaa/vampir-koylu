import { Lightbulb, MessagesSquare, Moon, Settings2, Sun, Target, Trophy, Vote } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { Moment } from '@/components/art/Moment';
import type { Icon } from '@/components/icons/types';
import { AppText } from '@/components/ui/AppText';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useLanguage } from '@/i18n/LanguageProvider';
import type { Translation } from '@/i18n/types';
import type { MomentId } from '@/theme/art';
import { colors, radius, space } from '@/theme/tokens';

type SectionKey = keyof Translation['howTo']['sections'];

/** Bölüm sırası, ikonu ve (varsa) üstündeki an görseli. Metinler i18n'den gelir. */
const SECTIONS: { key: SectionKey; icon: Icon; moment?: MomentId }[] = [
  { key: 'goal', icon: Target },
  { key: 'setup', icon: Settings2 },
  { key: 'night', icon: Moon },
  { key: 'morning', icon: Sun, moment: 'no-death' },
  { key: 'discussion', icon: MessagesSquare },
  { key: 'vote', icon: Vote, moment: 'lynch' },
  { key: 'win', icon: Trophy, moment: 'win-village' },
  { key: 'tips', icon: Lightbulb },
];

/** Nasıl Oynanır: oyunun akışı adım adım, kısa maddelerle. */
export default function HowToPlay() {
  const { t } = useLanguage();
  return (
    <Screen>
      <ScreenHeader title={t.howTo.title} />
      <AppText color={colors.text2}>{t.howTo.intro}</AppText>
      {SECTIONS.map(({ key, icon: SectionIcon, moment }, i) => {
        const section = t.howTo.sections[key];
        return (
          <View key={key} style={styles.card}>
            {moment ? <Moment id={moment} variant="bare" style={styles.moment} /> : null}
            <View style={styles.head}>
              <View style={styles.badge}>
                <SectionIcon size={18} color={colors.lamp.core} />
              </View>
              <AppText variant="caption" color={colors.text2}>
                {String(i + 1).padStart(2, '0')}
              </AppText>
              <AppText variant="h2" style={styles.flex1}>
                {section.title}
              </AppText>
            </View>
            {section.items.map((item) => (
              <View key={item} style={styles.item}>
                <View style={styles.bullet} />
                <AppText style={styles.flex1}>{item}</AppText>
              </View>
            ))}
          </View>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex1: { flex: 1 },
  card: { gap: space[3], padding: space[4], borderRadius: radius.md, borderWidth: 2, borderColor: colors.line, backgroundColor: colors.surface1, overflow: 'hidden' },
  moment: { marginHorizontal: -space[4], marginTop: -space[4] },
  head: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  badge: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.lamp.mid,
    alignItems: 'center',
    justifyContent: 'center',
  },
  item: { flexDirection: 'row', gap: space[3], alignItems: 'flex-start' },
  bullet: { width: 6, height: 6, borderRadius: 3, marginTop: 9, backgroundColor: colors.lamp.mid },
});
