import type { ReactNode } from 'react';

import type { PickerItem } from '@/components/player/PlayerPicker';
import { findPlayer, getValidTargets, isKnownTeammate, type Ability, type ActionSubmission, type GameState, type Player } from '@/game';
import type { Translation } from '@/i18n/types';

/**
 * Gece hedef ızgarasının hücreleri. Diriltme gibi yalnız ölüleri hedefleyen yeteneklerde ölüler listelenir ve seçilebilir;
 * diğerlerinde hayattakiler. Seçilemeyen hücrede nedeni yazar (takım arkadaşı, dün gece korudun, kendini seçme hakkı bitti).
 */
export function nightTargetItems(
  game: GameState,
  player: Player,
  ability: Ability,
  submissions: ActionSubmission[],
  t: Translation,
  teammateBadge: ReactNode,
): PickerItem[] {
  const rule = ability.target === 'none' ? {} : (ability.target ?? {});
  const valid = new Set(getValidTargets(game, player, ability).map((p) => p.id));
  const candidates = game.players.filter((p) => (rule.deadOnly ? !p.alive : p.alive));
  return candidates.map((p) => {
    const teammate = isKnownTeammate(player, p);
    const self = p.id === player.id;
    // Takım oyunda (vampirler) arkadaşların bu geceki seçimi hedefin üstünde görünür.
    const allyPicks = ability.teamVote
      ? submissions
          .filter((s) => s.abilityId === ability.id && s.targetId === p.id && isKnownTeammate(player, findPlayer(game, s.actorId)))
          .map((s) => findPlayer(game, s.actorId).name)
      : [];
    let disabledReason: string | undefined;
    if (!valid.has(p.id)) {
      if (teammate) disabledReason = t.game.teammate;
      // Kendini seçebilen ama hakkı biten rol (ör. Şifacı) nedenini görür; hiç seçemeyende yalnız "Sen" notu kalır.
      else if (self) disabledReason = rule.allowSelf ? t.game.selfUsed : '—';
      else if (p.id === player.abilityState[ability.id]?.lastTarget) disabledReason = t.game.protectedLastNight;
      else disabledReason = '—';
    }
    return {
      player: p,
      disabledReason,
      pickDead: rule.deadOnly,
      badge: teammate ? teammateBadge : undefined,
      count: allyPicks.length || undefined,
      note: allyPicks.length ? t.game.pickedBy(allyPicks.join(', ')) : self ? t.game.self : undefined,
    };
  });
}
