import { View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { LayeredSvg } from '@/components/art/LayeredSvg';
import { LOGO } from '@/theme/art';

const RATIO = 400 / 591.12;

/**
 * Oyun logosu (Cinzel Black harfleri path olarak; yazı tipine bağlı değil).
 * silhouette: kandil perdesinde koyu siluet, yarasası ara ara kanat çırpar (ana menü) · lamp: koyu zeminde kandil renkli.
 */
export function Logo({ width = 290, variant = 'silhouette' }: { width?: number; variant?: keyof typeof LOGO }) {
  const height = width * RATIO;
  return (
    <View accessible accessibilityRole="header" accessibilityLabel="Vampir Köylü" style={{ width, height }}>
      {variant === 'silhouette' ? (
        <LayeredSvg art={LOGO.silhouette} width={width} height={height} fit="meet" />
      ) : (
        <SvgXml xml={LOGO.lamp} width={width} height={height} />
      )}
    </View>
  );
}
