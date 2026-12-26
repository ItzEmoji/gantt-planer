import type { Language } from '../language/language';

interface Props {
  language: Language;
  onChange: (language: Language) => void;
}

/** Changes to the other language. The button names it in that language. */
export function LanguageButton({ language, onChange }: Props) {
  const other = language === 'de' ? 'en' : 'de';
  return (
    <button type="button" className="quiet" lang={other} onClick={() => onChange(other)}>
      {other === 'de' ? 'Deutsch' : 'English'}
    </button>
  );
}
