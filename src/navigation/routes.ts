import { router } from 'expo-router';

/**
 * Uygulama içi gezinme. Ana menü yığının dibinde her zaman durur: oyun ve kurulum onun üstüne açılır,
 * böylece "geri" her zaman gidecek bir ekran bulur.
 *
 * Expo Router (SDK 58) gezinme komutlarını sıraya alıp ekran güncellendikten sonra uygular. Bu yüzden art arda
 * gelen komutlar (ör. geri okuna iki kez hızlı basmak) eski yığına göre karar verip "gidilecek ekran yok"
 * hatasına düşebilir; aynı ana denk gelen ikinci komut yok sayılır.
 */
const DEBOUNCE_MS = 500;
let lastNavigation = 0;

function once(run: () => void) {
  const now = Date.now();
  if (now - lastNavigation < DEBOUNCE_MS) return;
  lastNavigation = now;
  run();
}

/**
 * Bir önceki ekrana döner. Karar yığının gerçek uzunluğuna göre verilir (`canDismiss`); dönülecek ekran yoksa
 * (ör. bağlantıyla açıldıysa) ana menüye gider.
 */
export function goBack() {
  once(() => {
    if (router.canDismiss()) router.dismiss();
    else router.replace('/');
  });
}

/** Aradaki ekranları kapatıp ana menüye döner (yığında yoksa ana menüyle değiştirir). */
export function goHome() {
  once(() => router.dismissTo('/'));
}

/** Kurulumu kapatıp oyunu ana menünün üstüne açar: [menü, oyun]. */
export function openGame() {
  once(() => {
    router.dismissTo('/');
    router.push('/game');
  });
}

/** Oyundan çıkıp kurulumu baştan açar: [menü, kurulum]. */
export function openNewGame() {
  once(() => {
    router.dismissTo('/');
    router.push('/new-game');
  });
}
