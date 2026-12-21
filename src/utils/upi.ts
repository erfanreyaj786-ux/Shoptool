import type {AmountValidationResult, UpiValidationResult} from '../types/upi';

/**
 * Standard Indian UPI VPA validation.
 * Format: <local-part>@<psp-handle>
 */
const UPI_LOCAL_REGEX = /^[a-z0-9](?:[a-z0-9._-]{0,62}[a-z0-9])?$/;
const UPI_HANDLE_REGEX = /^[a-z][a-z0-9]{1,31}$/;

export const MAX_UPI_AMOUNT = 100000;
export const MIN_UPI_AMOUNT = 0.01;

export function validateUpiId(raw: string): UpiValidationResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {valid: false, error: 'Enter a UPI ID (for example, name@okaxis).'};
  }

  if (/\s/.test(trimmed)) {
    return {valid: false, error: 'UPI ID cannot contain spaces.'};
  }

  const normalized = trimmed.toLowerCase();
  const parts = normalized.split('@');
  if (parts.length !== 2) {
    return {valid: false, error: 'UPI ID must include a single "@" symbol.'};
  }

  const [localPart, handle] = parts;

  if (!localPart || localPart.length < 2) {
    return {valid: false, error: 'The part before "@" must be at least 2 characters.'};
  }

  if (localPart.includes('..')) {
    return {valid: false, error: 'UPI ID cannot contain consecutive dots ("..").'};
  }

  if (!UPI_LOCAL_REGEX.test(localPart)) {
    return {
      valid: false,
      error: 'Use only letters, numbers, dots, underscores, or hyphens before "@".',
    };
  }

  if (!handle || handle.length < 2) {
    return {valid: false, error: 'Enter a valid handle after "@" (e.g. okaxis, ybl, paytm).'};
  }

  if (!UPI_HANDLE_REGEX.test(handle)) {
    return {
      valid: false,
      error: 'Handle after "@" must start with a letter and use letters/numbers only.',
    };
  }

  return {valid: true, normalized};
}

export function validateAmount(raw: string | number): AmountValidationResult {
  const str = typeof raw === 'number' ? String(raw) : raw.trim();
  if (!str) {
    return {valid: false, error: 'Enter an amount in INR.'};
  }

  if (!/^\d+(?:\.\d+)?$/.test(str)) {
    return {valid: false, error: 'Enter a valid positive number.'};
  }

  const decimalParts = str.split('.');
  if (decimalParts[1] && decimalParts[1].length > 2) {
    return {valid: false, error: 'Amount can have at most 2 decimal places.'};
  }

  const parsed = Number(str);
  if (!Number.isFinite(parsed) || parsed < MIN_UPI_AMOUNT) {
    return {valid: false, error: 'Amount must be at least ₹0.01.'};
  }

  if (parsed > MAX_UPI_AMOUNT) {
    return {
      valid: false,
      error: `Standard UPI limit is ₹${MAX_UPI_AMOUNT.toLocaleString('en-IN')}.`,
    };
  }

  const rounded = Math.round(parsed * 100) / 100;
  return {
    valid: true,
    value: rounded,
    formattedForUri: rounded.toFixed(2),
  };
}

export interface BuildUpiUriParams {
  upiId: string;
  amount: number;
}

/**
 * Generates a clean NPCI-compliant UPI payment intent URI with UPI ID and fixed amount only:
 * upi://pay?pa=UPI_ID&am=AMOUNT&cu=INR
 */
export function buildUpiPaymentUri(params: BuildUpiUriParams): string {
  const upiCheck = validateUpiId(params.upiId);
  if (!upiCheck.valid || !upiCheck.normalized) {
    throw new Error(upiCheck.error || 'Invalid UPI ID');
  }

  const amountCheck = validateAmount(params.amount);
  if (!amountCheck.valid || !amountCheck.formattedForUri) {
    throw new Error(amountCheck.error || 'Invalid amount');
  }

  return [
    `upi://pay?pa=${encodeURIComponent(upiCheck.normalized)}`,
    `am=${encodeURIComponent(amountCheck.formattedForUri)}`,
    `cu=INR`,
  ].join('&');
}

export interface ParsedUpiUri {
  pa: string;
  am: string;
  cu: string;
}

export function parseUpiPaymentUri(uri: string): ParsedUpiUri {
  if (!uri.startsWith('upi://pay?')) {
    throw new Error('URI must start with upi://pay?');
  }
  const query = uri.slice('upi://pay?'.length);
  const map: Record<string, string> = {};
  for (const pair of query.split('&')) {
    const eqIndex = pair.indexOf('=');
    if (eqIndex === -1) continue;
    const key = pair.slice(0, eqIndex);
    const val = decodeURIComponent(pair.slice(eqIndex + 1));
    map[key] = val;
  }
  return {
    pa: map.pa ?? '',
    am: map.am ?? '',
    cu: map.cu ?? '',
  };
}

export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe);
}

export function slugifyFilename(value: string): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 32) || 'upi'
  );
}
