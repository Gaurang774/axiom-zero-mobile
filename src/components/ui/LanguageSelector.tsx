import { GlobeIcon } from './icons';

export type SupportedLanguage = 'en' | 'mr' | 'hi' | 'mixed';

export interface LanguageOption {
  code: SupportedLanguage;
  nativeLabel: string;
  englishLabel: string;
  available?: boolean;
}

export const DEFAULT_COMPLAINT_LANGUAGES: LanguageOption[] = [
  { code: 'en', nativeLabel: 'English', englishLabel: 'English', available: true },
  { code: 'mr', nativeLabel: 'मराठी', englishLabel: 'Marathi', available: true },
  { code: 'hi', nativeLabel: 'हिन्दी', englishLabel: 'Hindi', available: true },
  { code: 'mixed', nativeLabel: 'Minglish', englishLabel: 'Mixed', available: true },
];

export interface LanguageSelectorProps {
  /** Explicitly separates UI chrome language from complaint input language. */
  purpose: 'interface' | 'complaint';
  value: SupportedLanguage;
  onChange: (lang: SupportedLanguage) => void;
  options?: LanguageOption[];
  label?: string;
  helperText?: string;
  /** Compact single-row pill layout without repeated explanatory helper text. */
  compact?: boolean;
}

export function LanguageSelector({
  purpose,
  value,
  onChange,
  options = DEFAULT_COMPLAINT_LANGUAGES,
  label,
  helperText,
  compact = false,
}: LanguageSelectorProps) {
  const defaultLabel =
    purpose === 'interface' ? 'App language' : 'Complaint language';
  const defaultHelper =
    purpose === 'interface'
      ? 'Full Marathi and Hindi interface translations will be added progressively.'
      : 'You may speak or type in English, Marathi, Hindi, or mixed language.';

  if (compact) {
    return (
      <div className="space-y-1.5">
        <span className="text-[13px] font-semibold text-[#526579] inline-flex items-center gap-1.5">
          <GlobeIcon className="w-4 h-4" />
          {label ?? defaultLabel}
        </span>
        <div
          role="radiogroup"
          aria-label={label ?? defaultLabel}
          className="grid grid-cols-4 gap-1.5"
        >
          {options.map((opt) => {
            const selected = opt.code === value;
            return (
              <button
                key={opt.code}
                type="button"
                role="radio"
                aria-checked={selected}
                disabled={opt.available === false}
                onClick={() => onChange(opt.code)}
                className={[
                  'ax-focus ax-press min-h-[44px] px-1.5 py-1.5 rounded-[10px] border text-[13px] leading-[1.35] cursor-pointer text-center',
                  selected
                    ? 'bg-[#e6f4ee] border-[#1f6b56] text-[#175242] font-bold'
                    : 'bg-white border-[#c1cedc] text-[#0f1f30] font-medium hover:bg-[#f4f7fa]',
                ].join(' ')}
              >
                {opt.nativeLabel}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <fieldset className="space-y-2">
      <legend className="text-[14px] font-semibold text-[#0f1f30] inline-flex items-center gap-1.5 leading-[1.45]">
        <GlobeIcon className="w-4 h-4 text-[#526579]" />
        {label ?? defaultLabel}
      </legend>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {options.map((opt) => {
          const selected = opt.code === value;
          const disabled = opt.available === false;
          return (
            <button
              key={opt.code}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={disabled}
              onClick={() => onChange(opt.code)}
              className={[
                'ax-focus ax-press min-h-[48px] px-3 py-2 rounded-[12px] border text-[14px] leading-[1.45] cursor-pointer text-center',
                'disabled:opacity-50 disabled:cursor-not-allowed',
                selected
                  ? 'bg-[#e6f4ee] border-[#1f6b56] text-[#175242] font-bold'
                  : 'bg-white border-[#c1cedc] text-[#0f1f30] font-medium hover:bg-[#f4f7fa]',
              ].join(' ')}
            >
              {opt.nativeLabel}
            </button>
          );
        })}
      </div>
      <p className="text-[12.5px] text-[#526579] leading-[1.45]">
        {helperText ?? defaultHelper}
      </p>
    </fieldset>
  );
}
