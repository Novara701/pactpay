import { randomBytes } from 'crypto';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';

/**
 * Generates an 8-character mixed-case alphanumeric code, e.g. "8Ghk29Lm",
 * matching the pactpay.app/pay/{code} format from the MVP spec.
 * Excludes visually ambiguous characters (0/O, 1/I/l).
 */
export function generateCode(length = 8): string {
  const bytes = randomBytes(length);
  let code = '';
  for (let i = 0; i < length; i++) {
    code += ALPHABET[bytes[i] % ALPHABET.length];
  }
  return code;
}
