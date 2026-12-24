import React from 'react';
import {
  COUNTRY_PHONE_CODES,
  DEFAULT_COUNTRY_ISO,
  getCountryByIso,
  parsePrefixedPhone
} from '../lib/phoneCountries';
import { applyLocalPhoneInput } from '../lib/validation';

/**
 * Combined country dial code selector and local mobile number input.
 */
export default function CountryPhoneInput({
  id = 'contact-mobile',
  label = 'Mobile Number',
  required = true,
  countryIso = DEFAULT_COUNTRY_ISO,
  localNumber = '',
  onChange,
  onBlur,
  onBlockedInput,
  error = ''
}) {
  const selectedCountry = getCountryByIso(countryIso);

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-label text-label-md text-on-surface">
        {label}{required ? ' *' : ''}
      </label>
      <div
        className={`flex items-stretch rounded-xl border bg-surface-container-low overflow-hidden transition-colors ${
          error ? 'border-athletic-red' : 'border-outline focus-within:border-athletic-red'
        }`}
      >
        <select
          aria-label="Country code"
          value={selectedCountry.iso}
          onChange={(e) => {
            onChange?.({
              countryIso: e.target.value,
              localNumber
            });
          }}
          className="w-[132px] sm:w-[156px] shrink-0 border-r border-outline bg-surface px-2.5 py-2.5 text-body-md font-mono text-on-surface focus:outline-none cursor-pointer truncate"
        >
          {COUNTRY_PHONE_CODES.map((c) => (
            <option key={c.iso} value={c.iso}>
              {c.iso} ({c.dial}) — {c.name}
            </option>
          ))}
        </select>

        <input
          id={id}
          type="tel"
          inputMode="tel"
          required={required}
          maxLength={18}
          value={localNumber}
          onChange={(e) => {
            const parsedAutofill = parsePrefixedPhone(e.target.value, selectedCountry.iso);
            if (parsedAutofill) {
              onChange?.(parsedAutofill);
              onBlockedInput?.('');
              return;
            }
            let blockedMsg = '';
            const cleanLocal = applyLocalPhoneInput(e.target.value, (msg) => {
              blockedMsg = msg;
            });
            onChange?.({
              countryIso: selectedCountry.iso,
              localNumber: cleanLocal
            });
            onBlockedInput?.(blockedMsg);
          }}
          onBlur={() => onBlur?.(selectedCountry.iso, localNumber)}
          placeholder={selectedCountry.sample}
          aria-invalid={Boolean(error)}
          className="flex-1 min-w-0 bg-transparent px-3.5 py-2.5 text-body-md font-mono text-on-surface focus:outline-none"
        />
      </div>
      {error && <span className="text-xs text-error font-medium">{error}</span>}
    </div>
  );
}
