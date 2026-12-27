/** Reads the external API. Only the refresh action uses this; pages read the database. */
import type {Reading} from "./stations";

/** Response from the data source; field names are theirs. */
type ApiMeasurement = {
    vodostaj_cm: number | null;
    /** Local time without a zone, e.g. 2026-12-26T13:00:00 */
    mjereno: string | null;
    osvjezeno: string | null;
    promjena_24h: number | null;
    trend: "raste" | "pada" | "stabilan" | null;
    status: string | null;
    kota_nule_m: number | null;
    sljedeci_prag: {prag: string; razlika_cm: number} | null;
    promjena_1h: number | null;
    promjena_6h: number | null;
    min_24h: number | null;
    max_24h: number | null;
    kota_vodnog_lica_m: number | null;
    protok_m3s: number | null;
    pragovi: {
        pripremno_stanje: number | null;
        redovne_mjere: number | null;
        izvanredne_mjere: number | null;
        izvanredno_stanje: number | null;
    };
};

/** History from the data source: time, water level in cm, flow in m³/s. */
type ApiReading = [string, number | null, number | null];

export const fetchSourceMeasurement = async (url: string) => {
    const res = await fetch(url, {
        signal: AbortSignal.timeout(8000),
        cache: "no-store",
    });
    if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);

    const data: ApiMeasurement = await res.json();
    const threshold = data.sljedeci_prag;
    return {
        waterLevelCm: data.vodostaj_cm,
        measuredAt: data.mjereno,
        updatedAt: data.osvjezeno,
        change1h: data.promjena_1h,
        change6h: data.promjena_6h,
        change24h: data.promjena_24h,
        min24h: data.min_24h,
        max24h: data.max_24h,
        waterSurfaceM: data.kota_vodnog_lica_m,
        flowM3s: data.protok_m3s,
        thresholds: [
            {name: "pripremno stanje", valueCm: data.pragovi.pripremno_stanje},
            {name: "redovne mjere", valueCm: data.pragovi.redovne_mjere},
            {name: "izvanredne mjere", valueCm: data.pragovi.izvanredne_mjere},
            {name: "izvanredno stanje", valueCm: data.pragovi.izvanredno_stanje},
        ].flatMap(({name, valueCm}) => (valueCm == null ? [] : [{name, valueCm}])),
        trend: data.trend,
        status: data.status,
        gaugeZeroM: data.kota_nule_m,
        nextThreshold: threshold && {name: threshold.prag, differenceCm: threshold.razlika_cm},
    };
};

/** Readings for the last 14 days, oldest first. */
export const fetchSourceReadings = async (url: string): Promise<Reading[]> => {
    const res = await fetch(url, {
        signal: AbortSignal.timeout(8000),
        cache: "no-store",
    });
    if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);

    const data: ApiReading[] = await res.json();
    return data.flatMap(([time, levelCm]) => (levelCm == null ? [] : [{time, levelCm}]));
};
