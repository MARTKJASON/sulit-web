/** Format a number as PHP pesos, e.g. ₱1,234.50. */
export function peso(n: number): string {
  return `₱${n.toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
