import { GERMAN } from './german';

/** The languages of the interface. */
export type Language = 'en' | 'de';

/** A text of the application in English. TypeScript refuses texts without a translation. */
export type Text = keyof typeof GERMAN;

const KEY = 'iperka-schedule-planner.language';

let current: Language = 'en';

/** Returns the language that is used now. */
export function currentLanguage(): Language {
  return current;
}

/** Changes the language of all texts that are created from now on. */
export function setLanguage(language: Language) {
  current = language;
}

/**
 * Returns a text in the current language and fills in the values. For example,
 * t('Delete {name}?', { name: 'Mia' }) gives "Delete Mia?" or "Mia löschen?".
 */
export function t(text: Text, values: Record<string, string | number> = {}): string {
  const translated = current === 'de' ? GERMAN[text] : text;
  return translated.replace(/\{(\w+)\}/g, (_, name: string) => String(values[name] ?? ''));
}

/** Uses the language from the last visit, or else the language of the browser. */
export function startLanguage() {
  let saved: string | null = null;
  try {
    saved = window.localStorage.getItem(KEY);
  } catch {
    // The storage can be blocked. Then the language of the browser is used.
  }
  const wanted = saved ?? navigator.language;
  setLanguage(wanted.startsWith('de') ? 'de' : 'en');
}

/** Remembers the language for the next visit, if the browser allows it. */
export function rememberLanguage(language: Language) {
  try {
    window.localStorage.setItem(KEY, language);
  } catch {
    // The language still changes, but only for this visit.
  }
}
