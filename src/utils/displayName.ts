export function displayHouseName(name: string): string {
  const clean = name.replace(/\s+/g, ' ').trim();
  if (!clean) return 'خانه معلم';
  if (clean.includes('خانه معلم') || clean.includes('باشگاه') || clean.includes('مرکز')) {
    return clean;
  }
  return `خانه معلم ${clean}`;
}
