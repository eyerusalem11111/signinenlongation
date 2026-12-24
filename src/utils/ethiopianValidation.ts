/**
 * Ethiopian Validation Utilities
 * Enforces Ethiopian Standard Phone Sequences & Registration Uniqueness
 */

export interface PhoneValidationResult {
  isValid: boolean;
  error?: string;
  formatted?: string;
}

/**
 * Validates and normalizes Ethiopian standard phone number sequences.
 * Must start with:
 * - 09 or 07 (10 digits total: e.g. 0911234567, 0712345678)
 * - +251 9 or +251 7 (followed by 8 digits: e.g. +251911234567, +251712345678)
 * - 251 9 or 251 7 (12 digits total)
 * - or 9 / 7 with 9 digits total
 */
export function validateEthiopianPhone(
  rawPhone: string,
  isOptional: boolean = false
): PhoneValidationResult {
  const trimmed = (rawPhone || '').trim();

  if (!trimmed) {
    if (isOptional) {
      return { isValid: true, formatted: '' };
    }
    return {
      isValid: false,
      error: 'Ethiopian phone number is required.',
    };
  }

  // Strip spaces, dashes, dots, parentheses
  const clean = trimmed.replace(/[\s\-\.\(\)]/g, '');

  // Check if starts with +251
  if (clean.startsWith('+251')) {
    const rest = clean.slice(4);
    if (!/^[79]\d{8}$/.test(rest)) {
      return {
        isValid: false,
        error:
          'Invalid Ethiopian format. After +251, number must start with 9 or 7 followed by 8 digits (e.g. +251 91 123 4567 or +251 71 234 5678).',
      };
    }
    return {
      isValid: true,
      formatted: `+251 ${rest.slice(0, 2)} ${rest.slice(2, 5)} ${rest.slice(5)}`,
    };
  }

  // Check if starts with 251 (without plus)
  if (clean.startsWith('251')) {
    const rest = clean.slice(3);
    if (!/^[79]\d{8}$/.test(rest)) {
      return {
        isValid: false,
        error:
          'Invalid Ethiopian format. After 251, number must start with 9 or 7 followed by 8 digits (e.g. +251 91 123 4567).',
      };
    }
    return {
      isValid: true,
      formatted: `+251 ${rest.slice(0, 2)} ${rest.slice(2, 5)} ${rest.slice(5)}`,
    };
  }

  // Check local 09 or 07 sequence (10 digits)
  if (/^0[79]\d{8}$/.test(clean)) {
    return {
      isValid: true,
      formatted: `${clean.slice(0, 4)} ${clean.slice(4, 7)} ${clean.slice(7)}`,
    };
  }

  // Check 9 digits starting with 9 or 7 (e.g. 911234567)
  if (/^[79]\d{8}$/.test(clean)) {
    return {
      isValid: true,
      formatted: `0${clean.slice(0, 3)} ${clean.slice(3, 6)} ${clean.slice(6)}`,
    };
  }

  return {
    isValid: false,
    error:
      'Must use Ethiopian standard phone sequence: 09... or 07... (10 digits) or +251 9... / +251 7... (e.g. 0911234567 or 0712345678).',
  };
}

export interface UserUniquenessCheckItem {
  id?: string;
  email?: string;
  telegramUsername?: string;
  name?: string;
  phone?: string;
  role?: 'parent' | 'tutor' | 'admin' | 'guest';
  status?: string;
  deletedAt?: number | string | null;
  isDeleted?: boolean;
}

export interface UniquenessCheckResult {
  isUnique: boolean;
  fieldErrors: {
    email?: string;
    telegramUsername?: string;
    fullName?: string;
  };
}

/**
 * Normalizes strings for robust uniqueness checks
 */
export function normalizeForComparison(val: string | undefined): string {
  if (!val) return '';
  return val
    .trim()
    .toLowerCase()
    .replace(/^@+/, '') // remove telegram @ prefix
    .replace(/\s+/g, ' '); // collapse internal whitespace
}

/**
 * Ensures no active different users register with the same email across or within roles.
 * Deleted/purged records are excluded so users whose prior dashboard was deleted by Admin can re-register.
 */
export function checkRegistrationUniqueness(
  candidate: {
    email?: string;
    telegramUsername?: string;
    fullName?: string;
    currentUserId?: string;
    targetRole?: 'parent' | 'tutor' | 'admin';
  },
  existingUsers: UserUniquenessCheckItem[]
): UniquenessCheckResult {
  const normEmail = normalizeForComparison(candidate.email);

  const fieldErrors: {
    email?: string;
    telegramUsername?: string;
    fullName?: string;
  } = {};

  for (const user of existingUsers) {
    if (!user) continue;
    // Skip deleted/purged records so deleted users can re-register cleanly
    const normStatus = String(user.status || '').trim().toLowerCase();
    if (user.isDeleted === true || Boolean(user.deletedAt) || normStatus === 'deleted') {
      continue;
    }
    // If editing same user, skip
    if (candidate.currentUserId && user.id === candidate.currentUserId) {
      continue;
    }

    if (normEmail && user.email) {
      const existingEmail = normalizeForComparison(user.email);
      if (existingEmail === normEmail) {
        if (candidate.targetRole === 'parent' && user.role === 'tutor') {
          fieldErrors.email = `This email "${candidate.email}" is already registered as a Tutor account. Tutors cannot register as parents. Please use a unique personal email.`;
        } else if (candidate.targetRole === 'tutor' && user.role === 'parent') {
          fieldErrors.email = `This email "${candidate.email}" is already registered as a Parent account. Parents cannot register as tutors. Please use a unique personal email.`;
        } else if (candidate.targetRole === 'parent' && user.role === 'parent') {
          fieldErrors.email = `An active Parent account is already registered with "${candidate.email}". Please sign in or use a different email address.`;
        } else if (candidate.targetRole === 'tutor' && user.role === 'tutor') {
          fieldErrors.email = `An active Tutor account is already registered with "${candidate.email}". Please sign in or use a different email address.`;
        } else if (user.role === 'admin' && candidate.targetRole !== 'admin') {
          fieldErrors.email = `This email "${candidate.email}" belongs to an administrator account. Please use a different email address.`;
        }
      }
    }
  }

  const isUnique = Object.keys(fieldErrors).length === 0;

  return {
    isUnique,
    fieldErrors,
  };
}

/**
 * Checks whether two Ethiopian phone number entries represent the exact same phone number,
 * regardless of formatting, spacing, leading zeros or +251 country codes.
 */
export function arePhonesIdentical(phone1?: string, phone2?: string): boolean {
  if (!phone1 || !phone2) return false;
  const p1 = phone1.trim();
  const p2 = phone2.trim();
  if (!p1 || !p2) return false;

  // Extract only digits
  const d1 = p1.replace(/\D/g, '');
  const d2 = p2.replace(/\D/g, '');

  if (!d1 || !d2) return false;

  // Normalize by stripping country code 251 or leading 0 to get local 9-digit suffix
  const norm1 = d1.replace(/^251/, '').replace(/^0/, '');
  const norm2 = d2.replace(/^251/, '').replace(/^0/, '');

  return norm1.length >= 8 && norm1 === norm2;
}

export const GMAIL_ADDRESS_REGEX = /^[a-zA-Z0-9._%+-]+@gmail\.com$/i;

export interface GmailValidationResult {
  isValid: boolean;
  normalized: string;
  reason?: 'required' | 'invalid';
  error?: string;
}

/**
 * Strictly validates that an email address is non-empty, trimmed, and a valid
 * Gmail account ending in @gmail.com (case-insensitive).
 */
export function validateGmailAddress(
  rawEmail: string | undefined | null,
  messages?: { required?: string; invalid?: string }
): GmailValidationResult {
  const trimmed = String(rawEmail || '').trim();
  if (!trimmed) {
    return {
      isValid: false,
      normalized: '',
      reason: 'required',
      error:
        messages?.required ||
        'A valid Gmail address ending with @gmail.com is required (e.g., example@gmail.com).',
    };
  }
  const localPart = trimmed.split('@')[0] || '';
  const hasInvalidDots =
    localPart.startsWith('.') || localPart.endsWith('.') || localPart.includes('..');
  if (!GMAIL_ADDRESS_REGEX.test(trimmed) || hasInvalidDots) {
    return {
      isValid: false,
      normalized: trimmed.toLowerCase(),
      reason: 'invalid',
      error:
        messages?.invalid ||
        'Please enter a complete, valid Gmail address ending with @gmail.com (e.g., example@gmail.com).',
    };
  }
  return {
    isValid: true,
    normalized: trimmed.toLowerCase(),
  };
}

