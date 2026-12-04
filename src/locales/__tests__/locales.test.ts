import dayjs from 'dayjs';
import faData from '../fa.json';
import {l10n, t, supportedLanguages, languageDisplayNames, initLocale} from '../index';

describe('Persian-only localization', () => {
  it('exposes Persian as the only supported language', () => {
    expect(supportedLanguages).toEqual(['fa']);
    expect(Object.keys(l10n)).toEqual(['fa']);
    expect(languageDisplayNames).toEqual({fa: 'فارسی'});
  });

  it('uses the bundled Persian translation data without English fallback', () => {
    expect(l10n.fa).toBe(faData);
    expect(Object.keys(l10n.fa)).toEqual(Object.keys(faData));
  });

  it('interpolates template parameters', () => {
    expect(t('مدل {{name}} آماده است', {name: 'Qwen'})).toBe(
      'مدل Qwen آماده است',
    );
  });

  it('initializes Persian date formatting', () => {
    initLocale('fa');
    expect(dayjs.locale()).toBe('fa');
  });

  it('does not expose other locale keys', () => {
    expect((l10n as any).en).toBeUndefined();
    expect((l10n as any).ar).toBeUndefined();
    expect((l10n as any).zh).toBeUndefined();
  });
});
