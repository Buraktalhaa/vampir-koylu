import { View } from 'react-native';

import { LayeredSvg } from '@/components/art/LayeredSvg';
import { LOGO } from '@/theme/art';

const RATIO = 400 / 591.12;

/** Oyun logosu: kandil perdesinde koyu siluet, yarasası ara ara kanat çırpar (harfler path; yazı tipine bağlı değil). */
export function Logo({ width = 290 }: { width?: number }) {
  const height = width * RATIO;
  return (
    <View accessible accessibilityRole="header" accessibilityLabel="Vampir Köylü" style={{ width, height }}>
      <LayeredSvg art={LOGO} width={width} height={height} fit="meet" />
    </View>
  );
}
