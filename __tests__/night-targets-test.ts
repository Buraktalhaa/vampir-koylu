import { nightTargetItems } from '@/components/game/nightTargets';
import { findAbility, resolveDayVote, resolveNight } from '@/game';
import { getStrings } from '@/i18n';
import { makeGame } from '@test-utils/game';

const t = getStrings('tr');

describe('gece hedef ızgarası', () => {
  it('Şaman yalnız ölüleri görür ve onları seçebilir', () => {
    let g = makeGame(['vampire', 'shaman', 'villager', 'villager', 'villager']);
    g = resolveDayVote(resolveNight(g, [{ actorId: 'p1', abilityId: 'bite', targetId: 'p3' }]), {});
    const shaman = g.players[1];
    const items = nightTargetItems(g, shaman, findAbility(shaman, 'raise'), [], t, null);
    expect(items.map((i) => i.player.id)).toEqual(['p3']);
    expect(items[0].disabledReason).toBeUndefined();
    expect(items[0].pickDead).toBe(true);
  });

  it('kendini seçemeyen rolde kendi hücresine "hakkını kullandın" yazmaz', () => {
    const g = makeGame(['vampire', 'seer', 'villager', 'villager']);
    const seer = g.players[1];
    const self = nightTargetItems(g, seer, findAbility(seer, 'divine'), [], t, null).find((i) => i.player.id === 'p2');
    expect(self?.disabledReason).toBe('—');
  });

  it('Şifacı kendini bir kez korudu: kendi hücresinde nedeni görünür', () => {
    let g = makeGame(['vampire', 'healer', 'villager', 'villager', 'villager']);
    g = resolveDayVote(resolveNight(g, [{ actorId: 'p2', abilityId: 'heal', targetId: 'p2' }]), {});
    const healer = g.players[1];
    const self = nightTargetItems(g, healer, findAbility(healer, 'heal'), [], t, null).find((i) => i.player.id === 'p2');
    expect(self?.disabledReason).toBe(t.game.selfUsed);
  });
});
