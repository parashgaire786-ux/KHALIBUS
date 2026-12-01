import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { Check, ChevronDown, MapPin } from 'lucide-react';

interface CityDropdownInputProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  cities: readonly string[];
  placeholder?: string;
  ariaLabel?: string;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  variant?: 'inline' | 'boxed';
  leftIcon?: ReactNode;
  rightSlot?: ReactNode;
}

export function CityDropdownInput({
  id,
  value,
  onChange,
  cities,
  placeholder,
  ariaLabel,
  required = false,
  minLength,
  maxLength = 80,
  variant = 'boxed',
  leftIcon,
  rightSlot,
}: CityDropdownInputProps) {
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

  const filteredCities = useMemo(() => {
    const query = value.trim().toLowerCase();
    if (!searchEdited || !query) {
      return cities;
    }
    const matches = cities.filter((city) => city.toLowerCase().includes(query));
    return matches.length > 0 ? matches : cities;
  }, [cities, value, searchEdited]);

  const handleSelectCity = (city: string) => {
    onChange(city);
    setOpen(false);
    setSearchEdited(false);
  };

  const toggleDropdown = () => {
    setOpen((prev) => {
      const next = !prev;
      setSearchEdited(false);
      if (next) {
        requestAnimationFrame(() => inputRef.current?.focus());
      }
      return next;
    });
  };

  const wrapperClass =
    variant === 'inline'
      ? 'relative flex items-center gap-2 w-full'
      : 'relative flex items-center w-full';

  const inputClass =
    variant === 'inline'
      ? 'w-full h-9 text-sm font-medium text-slate-900 placeholder:text-slate-400 bg-transparent focus:outline-none min-w-0'
      : 'w-full h-11 pl-3 pr-10 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700 min-w-0';

  return (
    <div ref={containerRef} className={wrapperClass}>
      {leftIcon}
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
        placeholder={placeholder}
        value={value}
        onFocus={() => {
          setOpen(true);
          setSearchEdited(false);
        }}
        onClick={() => {
          setOpen(true);
          setSearchEdited(false);
        }}
        onChange={(e) => {
          onChange(e.target.value);
          setSearchEdited(true);
          setOpen(true);
        }}
        className={inputClass}
      />

      <button
        type="button"
        onClick={toggleDropdown}
        aria-label={ariaLabel ? `${ariaLabel} list` : 'Choose city'}
        aria-expanded={open}
        className={
          variant === 'inline'
            ? 'w-8 h-8 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-red-700 hover:bg-red-50 transition-colors shrink-0 cursor-pointer'
            : 'absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 inline-flex items-center justify-center rounded-md text-slate-500 hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer'
        }
      >
        <ChevronDown
          className={`w-4 h-4 transition-transform duration-150 ${
            open ? 'rotate-180 text-red-700' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {rightSlot}

      {open && (
        <ul
          id={listboxId}
          role="listbox"
          aria-label={ariaLabel || 'Nepal Cities'}
          className="absolute left-0 right-0 top-full mt-2 z-30 max-h-64 overflow-y-auto rounded-xl bg-white border border-slate-200 shadow-xl shadow-slate-900/15 py-1.5"
        >
          {filteredCities.map((city) => {
            const isSelected =
              city.toLowerCase() === value.trim().toLowerCase();
            return (
              <li key={city} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleSelectCity(city);
                  }}
                  onClick={() => handleSelectCity(city)}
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
                    <span className="truncate">{city}</span>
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
          })}
        </ul>
      )}
    </div>
  );
}
