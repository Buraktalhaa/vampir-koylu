import { assignAvatars } from '@/theme/art';

describe('avatar dağıtımı', () => {
  const names = ['Ayşe', 'Can', 'Elif', 'Zeynep', 'Mehmet', 'Deniz', 'Selin', 'Emre', 'Burak', 'Ece'];

  it('10 kişiye kadar herkes farklı kukla alır', () => {
    const roster = assignAvatars(names);
    expect(new Set(roster.values()).size).toBe(names.length);
  });

  it('aynı liste her zaman aynı dağıtımı verir', () => {
    expect([...assignAvatars(names)]).toEqual([...assignAvatars([...names])]);
  });

  it('10 kişiden fazlasında kuklalar yeniden kullanılır ama herkes bir kukla alır', () => {
    const many = [...names, 'Kaan', 'Lale', 'Mert'];
    const roster = assignAvatars(many);
    expect(roster.size).toBe(many.length);
    expect([...roster.values()].every((i) => i >= 0 && i < 10)).toBe(true);
  });
});
