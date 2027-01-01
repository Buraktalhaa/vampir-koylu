import { StyleSheet } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { useSvgId } from '@/hooks/useSvgId';

type Props = {
  color: string;
  /** down: alta doğru renge karışır (görselin altı zemine geçer) · right: soldan sağa söner (ör. lider satırı ışığı). */
  direction?: 'down' | 'right';
  /** Geçişin başladığı yer (0–1). */
  from?: number;
  /** Geçişin bittiği yer (0–1). */
  to?: number;
  /** Başlangıç ve bitiş saydamlığı. */
  opacity?: [number, number];
};

/** Kapsayıcıyı kaplayan yumuşak renk geçişi; dokunmaları engellemez. */
export function Fade({ color, direction = 'down', from = 0.7, to = 1, opacity = [0, 1] }: Props) {
  const id = useSvgId('fade');
  const [x2, y2] = direction === 'down' ? ['0', '1'] : ['1', '0'];
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 10 10" pointerEvents="none">
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2={x2} y2={y2}>
          <Stop offset={from} stopColor={color} stopOpacity={opacity[0]} />
          <Stop offset={to} stopColor={color} stopOpacity={opacity[1]} />
        </LinearGradient>
      </Defs>
      <Rect width="10" height="10" fill={`url(#${id})`} />
    </Svg>
  );
}
