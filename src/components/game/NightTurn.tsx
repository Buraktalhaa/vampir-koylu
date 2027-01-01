import { Moon } from 'lucide-react-native';
import { useState } from 'react';

import { Idle } from '@/components/game/IdleTurn';
import { PhaseHeader } from '@/components/game/PhaseHeader';
import { RoleSummary } from '@/components/game/RoleSummary';
import { CompareResult } from '@/components/game/CompareResult';
import { SeerResult } from '@/components/game/SeerResult';
import { SpellChoice } from '@/components/game/SpellChoice';
import { TargetPicker } from '@/components/game/TargetPicker';
import { teammateBadge } from '@/components/game/TeammateBadge';
import { nightTargetItems } from '@/components/game/nightTargets';
import {
  availableNightAbilities,
  findPlayer,
  getRole,
  needsTarget,
  seemSameTeam,
  seenTeamOf,
  type Ability,
  type ActionSubmission,
  type GameState,
  type Player,
  type PlayerId,
  type RoleId,
} from '@/game';
import { useLanguage } from '@/i18n/LanguageProvider';

type NightTurnProps = {
  game: GameState;
  player: Player;
  turnLabel: string;
  /** Bu gece şimdiye kadar verilen seçimler (takım oyunda arkadaşların seçimini göstermek için). */
  submissions: ActionSubmission[];
  /** Rol açılışı turu: yeteneksiz oyuncu beklemeden "Anladım" ile geçer. */
  atReveal?: boolean;
  onDone: (sub?: ActionSubmission) => void;
};

/** Gece sırası: üstte rol bilgisi; altta hedef seçimi, büyü seçimi ya da (yetenek yoksa) açıklama. */
export function NightTurn({ game, player, turnLabel, submissions, atReveal, onDone }: NightTurnProps) {
  const { t } = useLanguage();
  const abilities = availableNightAbilities(game, player);
  // Tek yetenek kaldıysa doğrudan hedef seçimine geçilir; hedefsiz yetenek (ör. Büyücü'nün kalkanı) ise seçim ekranında
  // kendi düğmesiyle kullanılır (hedef ızgarası açılsa seçilebilecek kimse olmaz, gece kilitlenirdi).
  const [chosen, setChosen] = useState<Ability | undefined>(abilities.length === 1 && needsTarget(abilities[0]) ? abilities[0] : undefined);
  // Araştırma yeteneği (Kâhin): sonuç hemen, yalnızca bu oyuncuya gösterilir.
  const [seen, setSeen] = useState<PlayerId>();
  // Karşılaştırma yeteneği (Dedektif): iki hedefin sonucu hemen gösterilir.
  const [compared, setCompared] = useState<[PlayerId, PlayerId]>();
  const roleId = player.roleId as RoleId;
  const texts = t.roles[roleId].abilities ?? {};
  const header = <PhaseHeader icon={Moon} phase="night" title={t.game.night(game.round)} subtitle={turnLabel} />;

  const summary = <RoleSummary game={game} player={player} />;
  if (abilities.length === 0) {
    const role = getRole(roleId);
    const hasNightAbility = role.abilities.some((a) => a.trigger === 'night');
    // Yetenekli rol ilk gece (ayar kapalı) beklerse bunu söyle; değilse rolün kendi metni, yoksa genel metin.
    const text =
      atReveal && hasNightAbility ? t.game.firstNightIdle : (t.roles[roleId].idle ?? t.roles[roleId].description);
    // İlk gece yetenekler açıksa yetenekli oyuncular seçim yapar; yeteneksiz olan da beklemeli ki hızından belli olmasın.
    const wait = !atReveal || game.settings.firstNightActions;
    return <Idle header={header} summary={summary} text={text} wait={wait} onDone={() => onDone()} />;
  }

  if (!chosen) {
    return (
      <SpellChoice
        header={header}
        summary={summary}
        player={player}
        available={abilities}
        onSkip={() => onDone()}
        onChoose={(a) => (needsTarget(a) ? setChosen(a) : onDone({ actorId: player.id, abilityId: a.id }))}
      />
    );
  }

  if (compared) {
    const [a, b] = compared.map((id) => findPlayer(game, id));
    return (
      <CompareResult
        header={header}
        summary={summary}
        first={a}
        second={b}
        sameTeam={seemSameTeam(a.roleId, b.roleId)}
        onDone={() => onDone({ actorId: player.id, abilityId: chosen.id, targetId: a.id, secondTargetId: b.id })}
      />
    );
  }

  if (seen) {
    return (
      <SeerResult
        header={header}
        summary={summary}
        target={findPlayer(game, seen)}
        team={seenTeamOf(findPlayer(game, seen).roleId)}
        onDone={() => onDone({ actorId: player.id, abilityId: chosen.id, targetId: seen })}
      />
    );
  }

  const items = nightTargetItems(game, player, chosen, submissions, t, teammateBadge);

  const abilityName = texts[chosen.id]?.name;
  return (
    <TargetPicker
      phase="night"
      header={header}
      pill={<RoleSummary game={game} player={player} abilityName={abilities.length > 1 ? abilityName : undefined} />}
      question={texts[chosen.id]?.prompt ?? ''}
      hint={texts[chosen.id]?.description}
      items={items}
      count={chosen.targets ?? 1}
      onConfirm={(targetId, secondTargetId) => {
        if (chosen.effect === 'investigate') setSeen(targetId);
        else if (chosen.effect === 'compare' && secondTargetId) setCompared([targetId, secondTargetId]);
        else onDone({ actorId: player.id, abilityId: chosen.id, targetId });
      }}
      onPass={chosen.required ? undefined : () => (abilities.length > 1 ? setChosen(undefined) : onDone())}
    />
  );
}
