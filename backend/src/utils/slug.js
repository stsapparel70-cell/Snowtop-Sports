/**
 * Generates a URL-friendly slug from arbitrary text.
 */
export function slugify(text, fallbackPrefix = 'item') {
  const base = String(text || '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || `${fallbackPrefix}-${Date.now()}`;
}

/**
 * Parses a positive integer route/query parameter or returns null.
 */
export function parseId(value) {
  const n = Number.parseInt(value, 10);
  return Number.isInteger(n) && n > 0 ? n : null;
}

/**
 * Wraps Express async route handlers so thrown errors hit central middleware cleanly.
 */
export function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}
