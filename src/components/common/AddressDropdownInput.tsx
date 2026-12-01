import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, MapPin } from 'lucide-react';
import type { NepalLocalUnitOption } from '../../constants/nepalAdministrativeDivisions';
import type { Language } from '../../types/domain';

interface AddressDropdownInputProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly NepalLocalUnitOption[];
  language: Language;
  placeholder?: string;
  emptyListMessage?: string;
  ariaLabel?: string;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  disabled?: boolean;
  roundedClass?: string;
}

export function AddressDropdownInput({
  id,
  value,
  onChange,
  options,
  language,
  placeholder,
  emptyListMessage,
  ariaLabel,
  required = false,
  minLength,
  maxLength = 100,
  disabled = false,
  roundedClass = 'rounded-xl',
}: AddressDropdownInputProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listboxId = useId();
  const [open, setOpen] = useState(false);
  const [searchEdited, setSearchEdited] = useState(false);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
        setSearchEdited(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setSearchEdited(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const filteredOptions = useMemo(() => {
    const query = value.trim().toLowerCase();
    if (!searchEdited || !query) {
      return options;
    }
    return options.filter(
      (opt) =>
        opt.en.toLowerCase().includes(query) ||
        opt.ne.toLowerCase().includes(query),
    );
  }, [options, value, searchEdited]);

  const handleSelectOption = (opt: NepalLocalUnitOption) => {
    onChange(language === 'ne' ? opt.ne : opt.en);
    setOpen(false);
    setSearchEdited(false);
  };

  const toggleDropdown = () => {
    if (disabled) return;
    setOpen((prev) => {
      const next = !prev;
      setSearchEdited(false);
      if (next) {
        requestAnimationFrame(() => inputRef.current?.focus());
      }
      return next;
    });
  };

  return (
    <div ref={containerRef} className="relative flex items-center w-full">
      <input
        ref={inputRef}
        id={id}
        type="text"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-label={ariaLabel}
        autoComplete="off"
        required={required}
        minLength={minLength}
        maxLength={maxLength}
        disabled={disabled}
        placeholder={placeholder}
        value={value}
        onFocus={() => {
          if (!disabled) {
            setOpen(true);
            setSearchEdited(false);
          }
        }}
        onClick={() => {
          if (!disabled) {
            setOpen(true);
            setSearchEdited(false);
          }
        }}
        onChange={(e) => {
          onChange(e.target.value);
          setSearchEdited(true);
          setOpen(true);
        }}
        className={`w-full h-11 pl-3 pr-10 text-sm bg-white border border-slate-300 ${roundedClass} text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700 disabled:bg-slate-100 disabled:text-slate-500 min-w-0`}
      />

      <button
        type="button"
        disabled={disabled}
        onClick={toggleDropdown}
        aria-label={ariaLabel ? `${ariaLabel} list` : 'Toggle options'}
        aria-expanded={open}
        className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 inline-flex items-center justify-center rounded-md text-slate-500 hover:text-red-700 hover:bg-red-50 disabled:opacity-40 transition-colors cursor-pointer"
      >
        <ChevronDown
          className={`w-4 h-4 transition-transform duration-150 ${
            open ? 'rotate-180 text-red-700' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          id={listboxId}
          role="listbox"
          aria-label={ariaLabel || 'Options'}
          className="absolute left-0 right-0 top-full mt-1.5 z-40 max-h-64 overflow-y-auto rounded-xl bg-white border border-slate-200 shadow-xl shadow-slate-900/15 py-1.5"
        >
          {filteredOptions.length === 0 ? (
            <li className="px-3.5 py-2.5 text-xs text-slate-500">
              {options.length === 0
                ? emptyListMessage ||
                  (language === 'ne'
                    ? 'पहिले माथिल्लो विकल्प छान्नुहोस्।'
                    : 'Please choose the parent option first.')
                : language === 'ne'
                  ? 'सूचीमा मेल खाएन — तपाईं आफैँ लेख्न पनि सक्नुहुन्छ।'
                  : 'No matching item in list — you may type manually.'}
            </li>
          ) : (
            filteredOptions.map((opt) => {
              const normVal = value.trim().toLowerCase();
              const isSelected =
                normVal === opt.en.toLowerCase() ||
                normVal === opt.ne.toLowerCase();
              const primary = language === 'ne' ? opt.ne : opt.en;
              const secondary = language === 'ne' ? opt.en : opt.ne;

              return (
                <li key={opt.en} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleSelectOption(opt);
                    }}
                    onClick={() => handleSelectOption(opt)}
                    className={`w-full px-3.5 py-2.5 text-left text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-red-50 text-red-800 font-semibold'
                        : 'text-slate-800 hover:bg-slate-50 hover:text-red-700'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <MapPin
                        className={`w-3.5 h-3.5 shrink-0 ${
                          isSelected ? 'text-red-700' : 'text-slate-400'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{primary}</span>
                      <span className="text-xs text-slate-400 truncate">
                        {secondary}
                      </span>
                    </span>
                    {isSelected && (
                      <Check
                        className="w-4 h-4 text-red-700 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
}
