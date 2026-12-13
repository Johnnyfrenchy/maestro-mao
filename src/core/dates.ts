/** Date du jour en heure locale (AAAA-MM-JJ) : en France, minuit et demi compte bien pour le nouveau jour. */
export function localDayKey(d: Date = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
