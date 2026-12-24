import {
  formatInternationalPhone,
  getCountryByIso,
  normalizeLocalPhoneDigits
} from './phoneCountries.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_CHARS_RE = /^[+\d\s()-]+$/;
const LOCAL_PHONE_CHARS_RE = /^[\d\s()-]+$/;
const PERSON_ALLOWED_CHARS_RE = /^[\p{L}\s.'-]+$/u;

/**
 * Strips digits and disallowed symbols from a person's name input cleanly.
 */
export function sanitizePersonNameInput(value) {
  return String(value || '')
    .replace(/[^\p{L}\s.'-]/gu, '')
    .replace(/\s{2,}/g, ' ');
}

/**
 * Strips letters and disallowed symbols from a phone number input cleanly.
 */
export function sanitizePhoneInput(value) {
  return String(value || '').replace(/[^\d+\s()-]/g, '');
}

/**
 * Filters a person's name while returning an immediate feedback message if blocked characters were typed.
 */
export function applyPersonNameInput(rawValue, onFeedback) {
  const raw = String(rawValue || '');
  const sanitized = sanitizePersonNameInput(raw);
  if (/\d/.test(raw)) {
    onFeedback?.('Numbers are not allowed in full name.');
  } else if (sanitized !== raw) {
    onFeedback?.('Only letters, spaces, hyphens, and apostrophes are allowed.');
  } else {
    onFeedback?.('');
  }
  return sanitized;
}

/**
 * Filters a phone number while returning an immediate feedback message if letters/symbols were typed.
 */
export function applyPhoneInput(rawValue, onFeedback) {
  const raw = String(rawValue || '');
  const sanitized = sanitizePhoneInput(raw);
  if (/\p{L}/u.test(raw)) {
    onFeedback?.('Letters are not allowed in phone number.');
  } else if (sanitized !== raw) {
    onFeedback?.('Only digits and +, -, (), spaces are allowed.');
  } else {
    onFeedback?.('');
  }
  return sanitized;
}

/**
 * Filters a local mobile number paired with a country dial code selector.
 * Blocks letters and extra '+' symbols while providing instant inline feedback.
 */
export function applyLocalPhoneInput(rawValue, onFeedback) {
  const raw = String(rawValue || '');
  const sanitized = raw.replace(/[^\d\s()-]/g, '');
  if (/\p{L}/u.test(raw)) {
    onFeedback?.('Letters are not allowed in mobile number.');
  } else if (raw.includes('+')) {
    onFeedback?.('Use the country code dropdown instead of typing +.');
  } else if (sanitized !== raw) {
    onFeedback?.('Only digits, spaces, hyphens, or parentheses are allowed.');
  } else {
    onFeedback?.('');
  }
  return sanitized;
}

/**
 * Prevents scientific notation, decimals, or signs in whole-number quantity inputs.
 */
export function blockNonIntegerKeys(e) {
  if (['e', 'E', '+', '-', '.'].includes(e.key)) {
    e.preventDefault();
  }
}

/**
 * Validates a human full name: requires 2-80 chars, at least 2 letters,
 * starts with a letter, and strictly disallows digits or invalid symbols.
 */
export function validatePersonName(raw, label = 'Full name') {
  const val = String(raw || '').trim();
  if (!val) return `${label} is required.`;
  if (/\d/.test(val)) return `${label} cannot contain numbers.`;
  if (!PERSON_ALLOWED_CHARS_RE.test(val)) {
    return `${label} may only contain letters, spaces, hyphens, or apostrophes.`;
  }
  if (!/^\p{L}/u.test(val)) {
    return `${label} must start with a letter.`;
  }
  const letters = val.match(/\p{L}/gu) || [];
  if (letters.length < 2) {
    return `${label} must contain at least 2 letters.`;
  }
  if (val.length > 80) {
    return `${label} must be 80 characters or fewer.`;
  }
  return '';
}

export function validateEmail(raw, { required = true, label = 'Email address' } = {}) {
  const val = String(raw || '').trim();
  if (!val) return required ? `${label} is required.` : '';
  if (val.length > 254 || val.includes('..') || !EMAIL_RE.test(val)) {
    return `Please enter a valid ${label.toLowerCase()} (e.g. name@domain.com).`;
  }
  return '';
}

export function validatePhone(raw, { required = true, label = 'Phone number' } = {}) {
  const val = String(raw || '').trim();
  if (!val) return required ? `${label} is required.` : '';
  if (/\p{L}/u.test(val) || !PHONE_CHARS_RE.test(val)) {
    return `${label} may only contain digits and +, -, (), spaces.`;
  }
  const digits = val.replace(/\D/g, '');
  if (digits.length < 7 || digits.length > 16) {
    return `${label} must have between 7 and 16 digits.`;
  }
  if (/^(\d)\1+$/.test(digits)) {
    return `Please enter a real ${label.toLowerCase()}.`;
  }
  return '';
}

/**
 * Validates a country dial code paired with a local mobile number.
 */
export function validateCountryPhone(countryIso, localRaw, { required = true, label = 'Mobile number' } = {}) {
  const val = String(localRaw || '').trim();
  if (!val) return required ? `${label} is required.` : '';
  if (/\p{L}/u.test(val) || !LOCAL_PHONE_CHARS_RE.test(val)) {
    return `${label} may only contain digits, spaces, or hyphens.`;
  }

  const effectiveLocal = normalizeLocalPhoneDigits(countryIso, val);
  if (effectiveLocal.length < 6 || effectiveLocal.length > 14) {
    return `${label} must be between 6 and 14 digits for ${getCountryByIso(countryIso).name}.`;
  }
  if (/^(\d)\1+$/.test(effectiveLocal)) {
    return `Please enter a real ${label.toLowerCase()}.`;
  }

  const fullPhone = formatInternationalPhone(countryIso, val);
  return validatePhone(fullPhone, { required: true, label });
}

export function validateEmailOrPhone(raw, label = 'Email or WhatsApp') {
  const val = String(raw || '').trim();
  if (!val) return `${label} is required.`;
  if (val.includes('@')) {
    return validateEmail(val, { required: true, label: 'Email address' });
  }
  const phoneErr = validatePhone(val, { required: true, label: 'WhatsApp / phone number' });
  if (phoneErr) {
    return 'Please enter a valid email address or WhatsApp number (7–16 digits).';
  }
  return '';
}

export function validateProductName(raw) {
  const val = String(raw || '').trim();
  if (!val) return 'Product name is required.';
  if (val.length < 2 || val.length > 120) {
    return 'Product name must be between 2 and 120 characters.';
  }
  if (/[<>]/.test(val)) {
    return 'Product name cannot contain < or > characters.';
  }
  const letters = val.match(/\p{L}/gu) || [];
  if (letters.length < 2) {
    return 'Product name must include at least 2 letters.';
  }
  return '';
}

export function validateTeamName(raw) {
  const val = String(raw || '').trim();
  if (!val) return '';
  if (val.length < 2 || val.length > 100) {
    return 'Team / Club name must be between 2 and 100 characters.';
  }
  if (/[<>]/.test(val)) {
    return 'Team / Club name cannot contain < or > characters.';
  }
  return '';
}

export function validateAddress(raw) {
  const val = String(raw || '').trim();
  if (!val) return 'Delivery address is required.';
  if (val.length < 8) {
    return 'Please enter a complete delivery address (at least 8 characters).';
  }
  if (val.length > 500) {
    return 'Delivery address must be 500 characters or fewer.';
  }
  const letters = val.match(/\p{L}/gu) || [];
  if (letters.length < 3) {
    return 'Delivery address must include street/city details.';
  }
  return '';
}

export function validateMessage(raw, { required = false, minLength = 10, maxLength = 2000, label = 'Message' } = {}) {
  const val = String(raw || '').trim();
  if (!val) return required ? `${label} is required.` : '';
  if (required && val.length < minLength) {
    return `${label} must be at least ${minLength} characters.`;
  }
  if (val.length > maxLength) {
    return `${label} must be ${maxLength} characters or fewer.`;
  }
  return '';
}
