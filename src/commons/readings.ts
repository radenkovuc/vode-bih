import type {Reading} from "./stations";

const HOUR_MS = 60 * 60 * 1000;

/** Source times have no zone; reading them as UTC keeps them unshifted. */
export const toTimestamp = (iso: string) => Date.parse(`${iso}Z`);

export const getLastDays = (readings: Reading[], days: number) => {
    const last = readings.at(-1);
    if (!last) return [];
    const from = toTimestamp(last.time) - days * 24 * HOUR_MS;
    return readings.filter((r) => toTimestamp(r.time) >= from);
};
