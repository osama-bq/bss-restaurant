/**
 * Shared format checks used by the app's forms.
 *
 * These are intentionally permissive: they catch obviously malformed input
 * without rejecting legitimate international values.
 */

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Digits only with an optional leading "+", 7-15 digits (E.164 max). */
export const PHONE_PATTERN = /^\+?\d{7,15}$/;

/** Bangladeshi NIDs are 10, 13, or 17 digits; allow the full 10-17 range. */
export const NID_PATTERN = /^\d{10,17}$/;

export const isValidEmail = (value: string) => EMAIL_PATTERN.test(value.trim());

export const isValidPhone = (value: string) => PHONE_PATTERN.test(value.trim());

export const isValidNid = (value: string) => NID_PATTERN.test(value.trim());
