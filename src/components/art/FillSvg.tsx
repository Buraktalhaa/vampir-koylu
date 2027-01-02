import { useState, type ReactNode } from 'react';
import { type LayoutChangeEvent, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import Svg from 'react-native-svg';

type Props = {
  children: ReactNode;
  viewBox?: string;
  preserveAspectRatio?: string;
  style?: StyleProp<ViewStyle>;
};

/**
 * Kapsayıcıyı kaplayan Svg (gradyan zeminler için). Boyut ölçülüp sayı olarak verilir: iOS'ta yüzde genişlikli Svg,
 * kapsayıcı sonradan büyüdüğünde ilk genişlikte kalıp kenarda boşluk bırakıyordu (ör. oyun sonu "Yeni Oyun" düğmesi).
 */
export function FillSvg({ children, viewBox, preserveAspectRatio = 'none', style }: Props) {
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setSize((prev) => (prev && prev.width === width && prev.height === height ? prev : { width, height }));
  };
  return (
    <View style={[StyleSheet.absoluteFill, style]} onLayout={onLayout} pointerEvents="none">
      {size && size.width > 0 && size.height > 0 ? (
        <Svg width={size.width} height={size.height} viewBox={viewBox} preserveAspectRatio={preserveAspectRatio}>
          {children}
        </Svg>
      ) : null}
    </View>
  );
}
