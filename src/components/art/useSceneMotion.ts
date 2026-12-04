import { useEffect } from 'react';
import {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import type { ScenePart } from '@/theme/art';

const sway = (to: number, duration: number) =>
  withRepeat(withTiming(to, { duration, easing: Easing.inOut(Easing.sin) }), -1, true);

/**
 * Sahne ve logo parçalarının sürekli, ağır hareketleri: uzak ve orta katmanlar hafifçe kayar, değirmen döner,
 * darağacı ipi sallanır, yarasalar süzülür, sis akar, logodaki yarasa ara ara kanat çırpar. Hareket azaltma açıksa durur.
 */
export function useSceneMotion(enabled: boolean) {
  const reduced = useReducedMotion();
  const far = useSharedValue(0);
  const mid = useSharedValue(0);
  const rope = useSharedValue(0);
  const blades = useSharedValue(0);
  const batsX = useSharedValue(0);
  const batsY = useSharedValue(0);
  const mistX = useSharedValue(0);
  const mistO = useSharedValue(1);
  const flap = useSharedValue(1);

  useEffect(() => {
    const all = [far, mid, rope, blades, batsX, batsY, mistX, mistO, flap];
    if (!enabled || reduced) return;
    far.set(-3);
    far.set(sway(3, 18000));
    mid.set(-6);
    mid.set(sway(6, 14000));
    rope.set(-4);
    rope.set(sway(4, 2600));
    blades.set(withRepeat(withTiming(360, { duration: 14000, easing: Easing.linear }), -1, false));
    batsX.set(-14);
    batsX.set(sway(14, 7000));
    batsY.set(-5);
    batsY.set(sway(5, 1900));
    mistX.set(-20);
    mistX.set(sway(20, 11000));
    mistO.set(0.65);
    mistO.set(sway(1, 6000));
    // Logo yarasası: her 4 sn'de iki kez kanat çırpar.
    const beat = [withTiming(0.6, { duration: 150 }), withTiming(1, { duration: 150 })];
    flap.set(withRepeat(withSequence(withDelay(3400, withTiming(1, { duration: 0 })), ...beat, ...beat), -1));
    return () => all.forEach((v) => cancelAnimation(v));
  }, [enabled, reduced, far, mid, rope, blades, batsX, batsY, mistX, mistO, flap]);

  return {
    far: useAnimatedStyle(() => ({ transform: [{ translateX: far.get() }] })),
    mid: useAnimatedStyle(() => ({ transform: [{ translateX: mid.get() }] })),
    near: useAnimatedStyle(() => ({})),
    rope: useAnimatedStyle(() => ({ transform: [{ rotate: `${rope.get()}deg` }] })),
    blades: useAnimatedStyle(() => ({ transform: [{ rotate: `${blades.get()}deg` }] })),
    bats: useAnimatedStyle(() => ({ transform: [{ translateX: batsX.get() }, { translateY: batsY.get() }] })),
    mist: useAnimatedStyle(() => ({ transform: [{ translateX: mistX.get() }], opacity: mistO.get() })),
    bat: useAnimatedStyle(() => ({ transform: [{ scaleY: flap.get() }] })),
  } satisfies Record<ScenePart, unknown>;
}
