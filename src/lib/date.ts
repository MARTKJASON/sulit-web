/** Current date in Asia/Manila as ISO 'YYYY-MM-DD' (budget math is date-based). */
export function todayIso(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila' }).format(
    new Date(),
  );
}
