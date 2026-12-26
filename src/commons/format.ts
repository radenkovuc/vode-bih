export const formatNumber = (n: number) => String(n).replace("-", "−");
export const formatSigned = (n: number) => (n > 0 ? `+${n}` : formatNumber(n));

/** "2026-12-26T13:00:00" → "26.12. u 13:00", without time zone conversion. */
export const formatTime = (iso: string) => {
  const [date, time] = iso.split("T");
  const [, month, day] = date.split("-");
  return `${day}.${month}. u ${time.slice(0, 5)}`;
};
