/**
 * Validation and sanitization utilities
 */

/**
 * Sanitize a string to prevent XSS attacks
 */
export function sanitizeString(input: string): string {
  if (typeof input !== 'string') return '';
  
  return input
    .replace(/[<>]/g, '') // Remove < and >
    .trim();
}

/**
 * Sanitize and validate a slug parameter
 */
export function sanitizeSlug(slug: string): string {
  if (typeof slug !== 'string') return '';
  
  return slug
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '') // Only allow lowercase letters, numbers, and hyphens
    .replace(/^-+|-+$/g, '') // Remove leading/trailing hyphens
    .substring(0, 200); // Limit length
}

/**
 * Validate and sanitize a number
 */
export function sanitizeNumber(value: unknown, defaultValue = 0): number {
  const num = typeof value === 'string' ? parseFloat(value) : Number(value);
  
  if (isNaN(num) || !isFinite(num)) {
    return defaultValue;
  }
  
  return num;
}

/**
 * Validate and sanitize a positive integer
 */
export function sanitizePositiveInteger(value: unknown, defaultValue = 0): number {
  const num = sanitizeNumber(value, defaultValue);
  return Math.max(0, Math.floor(num));
}

/**
 * Validate quantity input
 */
export function validateQuantity(quantity: unknown): number {
  const sanitized = sanitizePositiveInteger(quantity, 1);
  
  // Enforce reasonable limits
  const MAX_QUANTITY = 999;
  const MIN_QUANTITY = 1;
  
  return Math.min(MAX_QUANTITY, Math.max(MIN_QUANTITY, sanitized));
}

/**
 * Validate page number
 */
export function validatePageNumber(page: unknown): number {
  const sanitized = sanitizePositiveInteger(page, 0);
  
  // Enforce reasonable limits
  const MAX_PAGE = 10000;
  
  return Math.min(MAX_PAGE, sanitized);
}

/**
 * Validate search query
 */
export function validateSearchQuery(query: unknown): string {
  if (typeof query !== 'string') return '';
  
  return query
    .trim()
    .substring(0, 200) // Limit length
    .replace(/[<>]/g, ''); // Basic XSS prevention
}

/**
 * Validate price range
 */
export function validatePriceRange(min?: unknown, max?: unknown): { min?: number; max?: number } {
  const result: { min?: number; max?: number } = {};
  
  if (min !== undefined) {
    const minPrice = sanitizeNumber(min, 0);
    if (minPrice >= 0) {
      result.min = minPrice;
    }
  }
  
  if (max !== undefined) {
    const maxPrice = sanitizeNumber(max, 0);
    if (maxPrice >= 0) {
      result.max = maxPrice;
    }
  }
  
  // Ensure min <= max
  if (result.min !== undefined && result.max !== undefined && result.min > result.max) {
    [result.min, result.max] = [result.max, result.min];
  }
  
  return result;
}
