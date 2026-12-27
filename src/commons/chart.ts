import type {DailyData} from "./daily-data";
import {toTimestamp} from "./readings";
import type {Reading} from "./stations";

export type Threshold = {name: string; valueCm: number};

const getStep = (range: number) => {
    const raw = range / 4;
    const power = 10 ** Math.floor(Math.log10(raw));
    return [1, 2, 5, 10].map((m) => m * power).find((step) => step >= raw) ?? raw;
};

/** Positions are percentages of the plot area, measured from the left and the top. */
export const getChart = (readings: Reading[], thresholds: Threshold[]) => {
    const levels = readings.map((r) => r.levelCm);
    let min = Math.min(...levels);
    let max = Math.max(...levels);

    // Only thresholds close to the data are drawn, so the line does not get flattened.
    const reach = Math.max(60, (max - min) * 0.8);
    const lines = thresholds.filter((t) => t.valueCm >= min - reach && t.valueCm <= max + reach);
    min = Math.min(min, ...lines.map((t) => t.valueCm));
    max = Math.max(max, ...lines.map((t) => t.valueCm));

    const step = getStep(Math.max(max - min, 10));
    const bottom = Math.floor((min - 1) / step) * step;
    const top = Math.ceil((max + 1) / step) * step;

    const start = toTimestamp(readings[0].time);
    const end = toTimestamp(readings[readings.length - 1].time);
    const getX = (time: string) => ((toTimestamp(time) - start) / (end - start || 1)) * 100;
    const getY = (level: number) => ((top - level) / (top - bottom)) * 100;

    return {
        points: readings.map((r) => ({...r, x: getX(r.time), y: getY(r.levelCm)})),
        ticks: Array.from({length: Math.round((top - bottom) / step) + 1}, (_, i) => {
            const value = bottom + i * step;
            return {value, y: getY(value)};
        }),
        thresholds: lines.map((t) => ({...t, y: getY(t.valueCm)})),
        timeLabels: [0, 1 / 3, 2 / 3, 1].map((part) =>
            new Date(start + (end - start) * part).toISOString().slice(0, 19),
        ),
    };
};

const DAY_MS = 24 * 60 * 60 * 1000;

/** One column per calendar day, so days without data stay empty. Values are percentages. */
export const getDailyChart = (days: DailyData[]) => {
    const times = days.map((d) => toTimestamp(`${d.date}T00:00:00`));
    const start = Math.min(...times);
    const slots = (Math.max(...times) - start) / DAY_MS + 1;

    const min = Math.min(...days.map((d) => d.minCm));
    const max = Math.max(...days.map((d) => d.maxCm));
    const step = getStep(Math.max(max - min, 10));
    const bottom = Math.floor((min - 1) / step) * step;
    const top = Math.ceil((max + 1) / step) * step;
    const getY = (level: number) => ((top - level) / (top - bottom)) * 100;

    return {
        columns: days.map((d, i) => ({
            ...d,
            x: ((times[i] - start) / DAY_MS / slots) * 100,
            y: getY(d.maxCm),
            height: getY(d.minCm) - getY(d.maxCm),
        })),
        width: 100 / slots,
        ticks: Array.from({length: Math.round((top - bottom) / step) + 1}, (_, i) => {
            const value = bottom + i * step;
            return {value, y: getY(value)};
        }),
        firstDate: new Date(start).toISOString().slice(0, 10),
        lastDate: new Date(Math.max(...times)).toISOString().slice(0, 10),
    };
};
