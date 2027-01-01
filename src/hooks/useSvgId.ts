import { useId } from 'react';

/**
 * Bileşen örneğine özel SVG kimliği (degrade gibi `url(#…)` ile başvurulan tanımlar için).
 * Web'de kimlikler bütün sayfada ortaktır: sabit bir kimlik, yığında gizli duran başka bir ekrandaki aynı adlı tanıma
 * gider ve degrade çizilmez. Yerelde zararsızdır.
 */
export function useSvgId(name: string): string {
  return `${name}-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
}
