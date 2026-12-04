import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { AppSettingsProvider } from '@/feedback/AppSettingsProvider';
import { LanguageProvider } from '@/i18n/LanguageProvider';

/**
 * Ekranı uygulamanın sağlayıcılarıyla render edip kapatır; render sırasında konsola düşen her hata testi düşürür.
 * Yerel modüllerin taklitleri test dosyasında (jest.mock) tanımlanır, bkz. __tests__/screens-test.tsx.
 */
export async function renderScreen(Screen: () => React.ReactNode) {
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
  await act(async () => renderer?.unmount());
  spy.mockRestore();
  if (errors.length) throw new Error(errors.map((e) => String(e[0])).join('\n'));
}
