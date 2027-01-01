#!/usr/bin/env node
/**
 * assets/art/**\/*.svg → src/theme/art.generated.ts
 *
 *   npm run art
 *
 * Sahneler, dramatik anlar, takım amblemleri, oyuncu avatarları ve logo (siluet) metin olarak gömülür (SvgXml ile çizilir).
 * Yorumlar atılır; `#TEAM` yer tutucusu korunur. Çizimleri yeniden üretmek için: python3 scripts/art/<betik>.py
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const DIR = join(ROOT, 'assets/art');
const OUT = join(ROOT, 'src/theme/art.generated.ts');

const minify = (xml) =>
  xml
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/>\s+</g, '><')
    .trim();

/** Ayrı katman olarak hareket eden gruplar (sahnelerdeki paralaks, pervane, ip, yarasa, sis; logodaki yarasa). */
const MOVING = new Set(['far', 'mid', 'near', 'bats', 'mist', 'rope', 'blades', 'bat']);

/**
 * SVG'yi çizim sırasıyla katmanlara böler: hareketli her grup (MOVING) ayrı katman olur, `chain` onu hareket ettiren
 * grupları dıştan içe sıralar (ör. ip orta katmanla birlikte: ['mid', 'rope']). Diğer gruplar (ör. menüdeki kuklalar)
 * olduğu gibi kalır. Gradyanlar (<defs>) her katmana eklenir. Pivot, grubun ilk yorumundan okunur: `<!-- pivot: x,y -->`.
 */
function splitLayers(name, xml) {
  const open = xml.match(/^<svg[^>]*>/)[0];
  const viewBox = open.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number);
  let inner = xml.slice(open.length).replace(/<\/svg>\s*$/, '');
  const defs = (inner.match(/<defs>[\s\S]*?<\/defs>/) ?? [''])[0];
  inner = inner.replace(defs, '');
  const layers = [];
  const pivots = {};
  const stack = []; // her açık <g> için: hareketli grubun adı ya da null (olduğu gibi kalan grup)
  let buf = '';
  let last = 0;
  const flush = () => {
    const body = minify(buf);
    if (body) layers.push({ chain: stack.filter(Boolean), xml: `${open}${minify(defs)}${body}</svg>` });
    buf = '';
  };
  for (const m of inner.matchAll(/<g\b([^>]*)>(<!--[\s\S]*?-->)?|<\/g>/g)) {
    buf += inner.slice(last, m.index);
    last = m.index + m[0].length;
    if (m[0] === '</g>') {
      if (stack.length === 0) throw new Error(`${name}: fazladan </g>`);
      if (stack.at(-1)) {
        flush();
        stack.pop();
      } else {
        stack.pop();
        buf += m[0];
      }
      continue;
    }
    const id = m[1].match(/id="([^"]+)"/)?.[1];
    if (id && MOVING.has(id)) {
      flush();
      stack.push(id);
      const pivot = m[2]?.match(/pivot:\s*([\d.]+),\s*([\d.]+)/);
      if (pivot) pivots[id] = [Number(pivot[1]), Number(pivot[2])];
    } else {
      stack.push(null);
      buf += m[0];
    }
  }
  buf += inner.slice(last);
  flush();
  return { size: viewBox.slice(2), layers, pivots };
}

/** Klasördeki SVG'ler: dosya adı (uzantısız) → içerik. */
function folder(name) {
  const files = readdirSync(join(DIR, name)).filter((f) => f.endsWith('.svg')).sort();
  return Object.fromEntries(files.map((f) => [f.replace(/\.svg$/, ''), minify(readFileSync(join(DIR, name, f), 'utf8'))]));
}

const backdropFiles = readdirSync(join(DIR, 'backdrops')).filter((f) => f.endsWith('.svg')).sort();
const scenes = Object.fromEntries(
  backdropFiles.map((f) => [f.replace(/\.svg$/, ''), splitLayers(f, readFileSync(join(DIR, 'backdrops', f), 'utf8'))]),
);
const logoSilhouette = splitLayers('logo-silhouette', readFileSync(join(DIR, 'brand/logo-silhouette.svg'), 'utf8'));
const logoSilhouetteEn = splitLayers('logo-silhouette-en', readFileSync(join(DIR, 'brand/logo-silhouette-en.svg'), 'utf8'));

const art = {
  moments: folder('moments'),
  emblems: folder('emblems'),
  avatars: Object.values(folder('avatars')),
};

const entries = (obj, indent) =>
  Object.entries(obj)
    .map(([k, v]) => `${indent}${JSON.stringify(k)}: ${JSON.stringify(v)},`)
    .join('\n');

writeFileSync(
  OUT,
  `// Bu dosya scripts/build-art.mjs ile üretilir; elle düzenleme. Kaynak: assets/art/**/*.svg
export const ART_XML = {
  scenes: ${JSON.stringify(scenes, null, 2).replace(/\n/g, '\n  ')},
  logoSilhouette: ${JSON.stringify(logoSilhouette, null, 2).replace(/\n/g, '\n  ')},
  logoSilhouetteEn: ${JSON.stringify(logoSilhouetteEn, null, 2).replace(/\n/g, '\n  ')},
  moments: {
${entries(art.moments, '    ')}
  },
  emblems: {
${entries(art.emblems, '    ')}
  },
  avatars: [
${art.avatars.map((v) => `    ${JSON.stringify(v)},`).join('\n')}
  ],
} as const;
`,
);
const count = Object.values(art).reduce((n, v) => n + (Array.isArray(v) ? v.length : Object.keys(v).length), 0) + backdropFiles.length + 1;
console.log(`✔ ${count} çizim → src/theme/art.generated.ts`);
