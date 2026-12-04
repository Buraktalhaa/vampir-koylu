import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { SvgXml } from 'react-native-svg';

import { useSceneMotion } from '@/components/art/useSceneMotion';
import type { LayeredArt, ScenePart } from '@/theme/art';

type Props = {
  art: LayeredArt;
  width: number;
  height: number;
  /** slice: alanı kaplar, alttan hizalı (sahneler) · meet: tamamı görünür (logo) */
  fit: 'slice' | 'meet';
  animated?: boolean;
};

/**
 * Katmanlara bölünmüş çizimi çizer; her katman, onu hareket ettiren parçaların kapsayıcılarına sarılır.
 * Dönme noktaları (pivot) çizimin kendi koordinatlarından, ekrandaki ölçek ve hizalamaya göre çevrilir.
 */
export function LayeredSvg({ art, width, height, fit, animated = true }: Props) {
  const parts = useSceneMotion(animated);
  const [w, h] = art.size;
  const scale = fit === 'slice' ? Math.max(width / w, height / h) : Math.min(width / w, height / h);
  const offsetX = (width - w * scale) / 2;
  const offsetY = fit === 'slice' ? height - h * scale : (height - h * scale) / 2;
  const aspect = fit === 'slice' ? 'xMidYMax slice' : 'xMidYMid meet';

  const wrap = (chain: readonly ScenePart[], child: ReactNode): ReactNode =>
    chain.reduceRight<ReactNode>((inner, part) => {
      const [px, py] = art.pivots[part] ?? [w / 2, h / 2];
      const origin = { transformOrigin: [offsetX + px * scale, offsetY + py * scale, 0] };
      return <Animated.View style={[StyleSheet.absoluteFill, origin, parts[part]]}>{inner}</Animated.View>;
    }, child);

  return (
    <View style={{ width, height }} pointerEvents="none">
      {art.layers.map((layer, i) => (
        <View key={i} style={StyleSheet.absoluteFill}>
          {wrap(animated ? layer.chain : [], <SvgXml xml={layer.xml} width={width} height={height} preserveAspectRatio={aspect} />)}
        </View>
      ))}
    </View>
  );
}
