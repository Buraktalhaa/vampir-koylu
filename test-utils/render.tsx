import { act, create, type ReactTestRenderer, type ReactTestRendererJSON } from 'react-test-renderer';

import { AppSettingsProvider } from '@/feedback/AppSettingsProvider';
import { LanguageProvider } from '@/i18n/LanguageProvider';

/**
 * Ekranı uygulamanın sağlayıcılarıyla render edip kapatır; render sırasında konsola düşen her hata testi düşürür.
 * Ekrandaki bütün metni döner (ör. bir düğmenin göründüğünü kontrol etmek için).
 * Yerel modüllerin taklitleri test dosyasında (jest.mock) tanımlanır, bkz. __tests__/screens-test.tsx.
 */
export async function renderScreen(Screen: () => React.ReactNode): Promise<string> {
  const errors: unknown[][] = [];
  const spy = jest.spyOn(console, 'error').mockImplementation((...args) => {
    errors.push(args);
  });
  let renderer: ReactTestRenderer | undefined;
  await act(async () => {
    renderer = create(
      <LanguageProvider>
        <AppSettingsProvider>
          <Screen />
        </AppSettingsProvider>
      </LanguageProvider>,
    );
  });
  const text = textOf(renderer?.toJSON() ?? null);
  await act(async () => renderer?.unmount());
  spy.mockRestore();
  if (errors.length) throw new Error(errors.map((e) => String(e[0])).join('\n'));
  return text;
}

function textOf(node: ReactTestRendererJSON | ReactTestRendererJSON[] | string | null): string {
  if (node === null) return '';
  if (typeof node === 'string') return node;
  if (Array.isArray(node)) return node.map(textOf).join(' ');
  return (node.children ?? []).map((c) => textOf(c)).join(' ');
}
