import type { TeamId } from '@/game/types';
import type { Language } from '@/i18n/index';
import { ART_XML } from '@/theme/art.generated';
import { puppet } from '@/theme/tokens';

/** Katmanlı çizimlerde ayrı hareket eden gruplar (bkz. scripts/build-art.mjs MOVING). */
export type ScenePart = 'far' | 'mid' | 'near' | 'bats' | 'mist' | 'rope' | 'blades' | 'bat';

/** Hareket için katmanlara bölünmüş çizim: katmanlar çizim sırasıyla; `chain` katmanı hareket ettiren parçalar (dıştan içe). */
export type LayeredArt = {
  size: readonly number[];
  layers: readonly { chain: readonly ScenePart[]; xml: string }[];
  pivots: Readonly<Partial<Record<ScenePart, readonly number[]>>>;
};

/** Sahneler (390×844): menü, gece ve gündüz. Alt %40 koyu; yazı ve butonlar oraya gelir. */
export type SceneId = keyof typeof ART_XML.scenes;
/** Dramatik anlar (320×240): ölüm, kimse ölmedi, asılma, beraberlik, kazananlar. */
export type MomentId = keyof typeof ART_XML.moments;

export const NIGHT_SCENES = ['night-1', 'night-2', 'night-3', 'night-4', 'night-5', 'night-6'] as const satisfies readonly SceneId[];
export const DAY_SCENES = ['day-1', 'day-2', 'day-3'] as const satisfies readonly SceneId[];

export const WIN_MOMENT: Record<TeamId, MomentId> = { village: 'win-village', vampire: 'win-vampire', neutral: 'win-neutral' };

export const SCENES: Record<SceneId, LayeredArt> = ART_XML.scenes;
export const MOMENTS = ART_XML.moments;
export const EMBLEMS: Record<TeamId, string> = ART_XML.emblems;
/** Dile göre logo: kandil perdesinde koyu siluet (yarasası kanat çırpar). Ad değişirse: scripts/art/logo.py. */
export const LOGOS: Record<Language, { art: LayeredArt; label: string }> = {
  tr: { art: ART_XML.logoSilhouette, label: 'Vampir Köylü' },
  en: { art: ART_XML.logoSilhouetteEn, label: 'Vampires vs Villagers' },
};

/** `#TEAM` yer tutucusunu gerçek renkle değiştirir (portreler, anlar, amblemler). */
export function paintTeam(xml: string, color: string): string {
  return xml.replaceAll('#TEAM', color);
}

/** Takım rengi; `hidden` ise takımı ele vermeyen nötr deri. */
export function teamInlay(team: TeamId | undefined, hidden = false): string {
  return hidden || !team ? puppet.hidden : puppet.team[team];
}

const AVATAR_COUNT = ART_XML.avatars.length;

/** İsimden kararlı avatar sırası (djb2). */
function avatarHash(name: string): number {
  let hash = 5381;
  for (const ch of name.toLocaleLowerCase('tr')) hash = ((hash * 33) ^ ch.charCodeAt(0)) >>> 0;
  return hash % AVATAR_COUNT;
}

/**
 * Oyuncu listesine avatar dağıtır: herkes isminden çıkan kuklayı alır; o kukla daha önce birine verildiyse sıradaki boş
 * kukla seçilir. Böylece aynı oyunda (10 kişiye kadar) iki oyuncu aynı kuklayla görünmez; liste sırası değişmedikçe sonuç aynıdır.
 */
export function assignAvatars(names: readonly string[]): Map<string, number> {
  const taken = new Set<number>();
  const result = new Map<string, number>();
  for (const name of names) {
    if (result.has(name)) continue;
    if (taken.size >= AVATAR_COUNT) taken.clear();
    let index = avatarHash(name);
    while (taken.has(index)) index = (index + 1) % AVATAR_COUNT;
    taken.add(index);
    result.set(name, index);
  }
  return result;
}

/** Oyuncunun avatarı: listede varsa dağıtılan kukla, yoksa isminden çıkan. */
export function avatarXml(name: string, roster?: Map<string, number>): string {
  return ART_XML.avatars[roster?.get(name) ?? avatarHash(name)];
}

export function randomOf<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}
