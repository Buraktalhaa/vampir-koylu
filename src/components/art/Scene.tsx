import { useState } from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { Fade } from '@/components/art/Fade';
import { LayeredSvg } from '@/components/art/LayeredSvg';
import { DAY_SCENES, NIGHT_SCENES, randomOf, SCENES, type SceneId } from '@/theme/art';
import { colors } from '@/theme/tokens';

type Props = {
  /** Sahne; `night` / `day` verilirse o fazın sahnelerinden rastgele biri (ekran açıldığında bir kez seçilir). */
  id: SceneId | 'night' | 'day';
  style?: StyleProp<ViewStyle>;
  /** Değirmen, ip, yarasa, sis ve paralaks katmanları oynasın mı? */
  animated?: boolean;
};

/** Sahne en fazla bu en/boy oranında çizilir; daha geniş ekranda (iPad) ortada durur, yanları zemine kararır. */
const MAX_ASPECT = 0.62;
const EDGE = 96;

/**
 * Sahnede art-y noktasının (sahnenin kendi 390×844 koordinatında) ekrandaki y'si: Scene ile aynı hesap
 * (en/boy sınırlı sahne, alttan hizalı "slice"). Kutunun boyutu verilir.
 */
export function sceneY(artY: number, width: number, height: number, art: readonly number[] = [390, 844]): number {
  const stage = Math.min(width, height * MAX_ASPECT);
  const scale = Math.max(stage / art[0], height / art[1]);
  return height - (art[1] - artY) * scale;
}

/** Tam ekran gölge kukla sahnesi (alttan hizalı, kenarlardan kırpılır); dokunmaları engellemez. */
export function Scene({ id, style, animated = true }: Props) {
  const [scene] = useState<SceneId>(() => (id === 'night' ? randomOf(NIGHT_SCENES) : id === 'day' ? randomOf(DAY_SCENES) : id));
  const [size, setSize] = useState<{ width: number; height: number }>();
  const stage = size ? Math.min(size.width, size.height * MAX_ASPECT) : 0;
  const framed = !!size && stage < size.width;
  return (
    <View
      pointerEvents="none"
      onLayout={(e) => setSize({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })}
      style={[StyleSheet.absoluteFill, styles.wrap, framed && styles.dark, style]}
    >
      {size ? (
        <View style={[styles.stage, { width: stage, height: size.height }]}>
          <LayeredSvg art={SCENES[scene]} width={stage} height={size.height} fit="slice" animated={animated} />
          {framed ? (
            <>
              <View style={[styles.edge, { left: 0 }]}>
                <Fade color={colors.bg0} direction="right" from={0} to={1} opacity={[1, 0]} />
              </View>
              <View style={[styles.edge, { right: 0 }]}>
                <Fade color={colors.bg0} direction="right" from={0} to={1} opacity={[0, 1]} />
              </View>
            </>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { overflow: 'hidden', alignItems: 'center' },
  dark: { backgroundColor: colors.bg0 },
  stage: { overflow: 'hidden' },
  edge: { position: 'absolute', top: 0, bottom: 0, width: EDGE },
});
