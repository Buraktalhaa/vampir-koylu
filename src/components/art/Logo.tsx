import { View } from 'react-native';

import { LayeredSvg } from '@/components/art/LayeredSvg';
import { useLanguage } from '@/i18n/LanguageProvider';
import { LOGOS } from '@/theme/art';

/** Oyun logosu (seçili dilde): kandil perdesinde koyu siluet, yarasası ara ara kanat çırpar (harfler path; yazı tipine bağlı değil). */
export function Logo({ width = 290 }: { width?: number }) {
  const { language } = useLanguage();
  const { art, label } = LOGOS[language];
  const height = (width * art.size[1]) / art.size[0];
  return (
    <View accessible accessibilityRole="header" accessibilityLabel={label} style={{ width, height }}>
      <LayeredSvg art={art} width={width} height={height} fit="meet" />
    </View>
  );
}
