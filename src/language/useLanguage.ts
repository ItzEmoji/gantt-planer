import { useEffect, useState } from 'react';
import { currentLanguage, rememberLanguage, setLanguage, t, type Language } from './language';

/**
 * Lets the application change its language. Because the state belongs to the
 * topmost component, everything is drawn again in the new language.
 */
export function useLanguage(): [Language, (language: Language) => void] {
  const [language, setShown] = useState(currentLanguage);

  // Screen readers and browsers need to know the language of the page.
  useEffect(() => {
    document.documentElement.lang = language;
    document.title = t('IPERKA Schedule Planner');
  }, [language]);

  function change(next: Language) {
    setLanguage(next);
    rememberLanguage(next);
    setShown(next);
  }

  return [language, change];
}
