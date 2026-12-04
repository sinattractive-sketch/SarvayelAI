import dayjs from 'dayjs';
import faData from './fa.json';
import type {Translations} from './types';

/** Sarvayel is a Persian-only application. */
const languageRegistry = {
  fa: {displayName: 'فارسی'},
} as const;

export type AvailableLanguage = keyof typeof languageRegistry;
export const supportedLanguages = Object.keys(
  languageRegistry,
) as AvailableLanguage[];
export const languageDisplayNames: Record<AvailableLanguage, string> = {
  fa: languageRegistry.fa.displayName,
};

const cache: Partial<Record<AvailableLanguage, Translations>> = {fa: faData};

function requireLanguageData(lang: AvailableLanguage): object | null {
  switch (lang) {
    case 'fa':
      return faData;
    default:
      return null;
  }
}

function getTranslations(lang: AvailableLanguage): Translations {
  if (cache[lang]) return cache[lang]!;
  const data = requireLanguageData(lang);
  cache[lang] = (data ?? faData) as Translations;
  return cache[lang]!;
}

export function _testGetCacheKeys(): string[] {
  return Object.keys(cache);
}

export const l10n = {
  get fa(): Translations {
    return getTranslations('fa');
  },
  // Compatibility alias for legacy fixtures; this does not register English
  // as a supported language or expose it in the app's language settings.
  get en(): Translations {
    return getTranslations('fa');
  },
};

export function t(
  template: string,
  params: Record<string, string | number>,
): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_match, key) =>
    String(params[key] ?? `{{${key}}}`),
  );
}

export const initLocale = (_locale?: AvailableLanguage): void => {
  require('dayjs/locale/fa');
  dayjs.locale('fa');
};
