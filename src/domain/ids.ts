/**
 * Creates a random internal identifier. People, days, lessons and activities
 * keep their identifier for life, so renaming them never breaks a connection.
 */
export function createId(): string {
  // crypto.randomUUID() would be shorter, but browsers offer it only on HTTPS pages.
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}
