import type { Reading } from "./stations";

const HOUR_MS = 60 * 60 * 1000;

/** Source times have no zone; reading them as UTC keeps them unshifted. */
export const toTimestamp = (iso: string) => Date.parse(`${iso}Z`);

export const getLastDays = (readings: Reading[], days: number) => {
  const last = readings.at(-1);
  if (!last) return [];
  const from = toTimestamp(last.time) - days * 24 * HOUR_MS;
  return readings.filter((r) => toTimestamp(r.time) >= from);
};

/** Latest full-hour readings, newest first, with the change from the previous one. */
export const getHourlyRows = (readings: Reading[], count: number) => {
  const hourly = readings.filter((r) => r.time.slice(14, 16) === "00");
  return hourly
    .map((r, i) => ({ ...r, changeCm: i > 0 ? r.levelCm - hourly[i - 1].levelCm : null }))
    .slice(-count)
    .reverse();
};
