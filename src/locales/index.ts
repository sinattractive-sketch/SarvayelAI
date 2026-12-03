import dayjs from 'dayjs';
import faData from './fa.json';
import type {Translations} from './types';

/** Sarvayel intentionally ships one locale: Persian. */
export type AvailableLanguage = 'fa';
export const supportedLanguages: AvailableLanguage[] = ['fa'];
export const languageDisplayNames: Record<AvailableLanguage, string> = {
  fa: 'فارسی',
};

const cache: Record<AvailableLanguage, Translations> = {fa: faData};

export function _testGetCacheKeys(): string[] {
  return Object.keys(cache);
}

export const l10n = {
  get fa(): Translations {
    return faData;
  },
};

export function t(
  template: string,
  params: Record<string, string | number>,
): string {
  return template.replace(/\\{\\{(\\w+)\\}\\}/g, (_match, key) =>
    String(params[key] ?? `{{${key}}}`),
  );
}

export const initLocale = (_locale?: AvailableLanguage): void => {
  require('dayjs/locale/fa');
  dayjs.locale('fa');
};
