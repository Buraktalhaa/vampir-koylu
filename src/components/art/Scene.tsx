import { useState } from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { LayeredSvg } from '@/components/art/LayeredSvg';
import { DAY_SCENES, NIGHT_SCENES, randomOf, SCENES, type SceneId } from '@/theme/art';

type Props = {
  /** Sahne; `night` / `day` verilirse o fazın sahnelerinden rastgele biri (ekran açıldığında bir kez seçilir). */
  id: SceneId | 'night' | 'day';
  style?: StyleProp<ViewStyle>;
  /** Değirmen, ip, yarasa, sis ve paralaks katmanları oynasın mı? */
  animated?: boolean;
};

/** Tam ekran gölge kukla sahnesi. Ekranı kaplar (kenarlardan kırpılır, alttan hizalı); dokunmaları engellemez. */
export function Scene({ id, style, animated = true }: Props) {
  const [scene] = useState<SceneId>(() => (id === 'night' ? randomOf(NIGHT_SCENES) : id === 'day' ? randomOf(DAY_SCENES) : id));
  const [size, setSize] = useState<{ width: number; height: number }>();
  return (
    <View
      pointerEvents="none"
      onLayout={(e) => setSize({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })}
      style={[StyleSheet.absoluteFill, styles.wrap, style]}
    >
      {size ? <LayeredSvg art={SCENES[scene]} width={size.width} height={size.height} fit="slice" animated={animated} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { overflow: 'hidden' },
});
