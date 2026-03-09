const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateQuizCode(length = 6) {
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  let code = "";
  for (let i = 0; i < length; i += 1) {
    code += ALPHABET[bytes[i] % ALPHABET.length];
  }
  return code;
}

export function isQuizCodeFormatValid(code: string) {
  if (!code) return false;
  const normalized = code.trim().toUpperCase();
  return normalized.length >= 5 && normalized.length <= 10 && /^[A-Z2-9]+$/.test(normalized);
}
