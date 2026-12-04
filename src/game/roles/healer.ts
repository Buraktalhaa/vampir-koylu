import { defineRole } from '@/game/roles/defineRole';

/** Şifacı: her gece bir oyuncuyu vampir saldırısından korur; aynı kişiyi üst üste koruyabilir, kendini oyunda bir kez. */
export const healer = defineRole({
  id: 'healer',
  team: 'village',
  abilities: [
    {
      id: 'heal',
      trigger: 'night',
      effect: 'protect',
      target: { allowSelf: true, selfLimit: 1 },
    },
  ],
});
