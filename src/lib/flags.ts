/**
 * Convert an ISO 3166-1 alpha-2 country code (e.g., "JP") into the
 * Unicode flag emoji built from the two regional indicator symbols.
 * Renders as a colored flag on Windows 10+ (Segoe UI Emoji), macOS,
 * mobile, and modern Linux. Falls back to the two-letter pair on
 * platforms without color emoji.
 */
export function flagEmoji(iso2: string): string {
  if (!iso2 || iso2.length !== 2) return '';
  const A = 'A'.charCodeAt(0);
  const codes = iso2
    .toUpperCase()
    .split('')
    .map((c) => 0x1f1e6 + c.charCodeAt(0) - A);
  return String.fromCodePoint(...codes);
}
