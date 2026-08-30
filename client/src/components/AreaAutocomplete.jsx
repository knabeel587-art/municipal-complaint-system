import React, { useState, useRef, useEffect } from 'react';
import { CITY_AREAS } from '../constants/locations';

export default function AreaAutocomplete({
  city = 'Quetta',
  value = '',
  onChange,
  disabled = false,
  required = false,
  placeholder = 'Select or type area / road / street...',
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  // Get predefined areas for the selected city (or empty array if not available)
  const availableAreas = CITY_AREAS[city] || [];

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Filter options based on user input
  const query = (value || '').trim().toLowerCase();
  const filteredAreas = availableAreas.filter((area) =>
    area.toLowerCase().includes(query)
  );

  const exactMatch = availableAreas.some(
    (area) => area.toLowerCase() === (value || '').trim().toLowerCase()
  );

  const handleSelect = (selectedArea) => {
    onChange(selectedArea);
    setIsOpen(false);
    inputRef.current?.blur();
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative">
        <input
          ref={inputRef}
          id="area"
          name="area"
          type="text"
          required={required}
          disabled={disabled}
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          onFocus={() => {
            if (availableAreas.length > 0 || (value || '').trim()) {
              setIsOpen(true);
            }
          }}
          placeholder={placeholder}
          autoComplete="off"
          className="w-full pl-3.5 pr-9 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all disabled:bg-slate-50 disabled:cursor-not-allowed text-sm shadow-xs"
        />

        {/* Dropdown toggle / search indicator icon */}
        <button
          type="button"
          tabIndex={-1}
          disabled={disabled}
          onClick={() => {
            if (!disabled) {
              setIsOpen((prev) => !prev);
              if (!isOpen) inputRef.current?.focus();
            }
          }}
          className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 focus:outline-none"
        >
          <svg
            className={`w-4 h-4 transition-transform duration-200 ${
              isOpen ? 'transform rotate-180 text-indigo-600' : ''
            }`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>

      {/* Autocomplete Dropdown Menu */}
      {isOpen && !disabled && (availableAreas.length > 0 || (value && value.trim())) && (
        <div className="absolute z-30 left-0 right-0 mt-1.5 bg-white rounded-xl border border-slate-200 shadow-xl max-h-60 overflow-y-auto divide-y divide-slate-100 text-sm">
          {/* Custom option prompt if typed text does not match predefined area exactly */}
          {value && value.trim() && !exactMatch && (
            <div
              onMouseDown={() => handleSelect(value.trim())}
              className="px-3.5 py-2.5 bg-indigo-50/70 hover:bg-indigo-100 cursor-pointer text-indigo-900 flex items-center justify-between transition group"
            >
              <div className="flex items-center space-x-2 truncate">
                <span className="text-xs text-indigo-600 font-bold">➕</span>
                <span className="font-medium text-xs sm:text-sm truncate">
                  Use "<strong>{value.trim()}</strong>" in {city}
                </span>
              </div>
              <span className="text-[10px] font-semibold text-indigo-600 uppercase tracking-wider bg-white px-2 py-0.5 rounded-full border border-indigo-200 flex-shrink-0 ml-2 shadow-xs">
                Custom Area
              </span>
            </div>
          )}

          {/* Filtered City Areas */}
          {filteredAreas.length > 0 ? (
            filteredAreas.map((area) => {
              const isSelected = area.toLowerCase() === (value || '').trim().toLowerCase();
              return (
                <div
                  key={area}
                  onMouseDown={() => handleSelect(area)}
                  className={`px-3.5 py-2.5 cursor-pointer flex items-center justify-between transition ${
                    isSelected
                      ? 'bg-indigo-50 text-indigo-700 font-semibold'
                      : 'text-slate-800 hover:bg-slate-50 hover:text-indigo-600'
                  }`}
                >
                  <span className="flex items-center space-x-2">
                    <span className="text-xs text-slate-400">📍</span>
                    <span>{area}</span>
                  </span>
                  {isSelected && <span className="text-indigo-600 text-xs font-bold">✓</span>}
                </div>
              );
            })
          ) : (
            !value.trim() && availableAreas.length > 0 && (
              <div className="px-4 py-3 text-xs text-slate-400 text-center">
                Start typing to search {city} areas and roads...
              </div>
            )
          )}

          {filteredAreas.length === 0 && !value.trim() && (
            <div className="px-4 py-3 text-xs text-slate-500 text-center">
              Type custom area or street in {city}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
