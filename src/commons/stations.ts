import { cacheLife } from "next/cache";
import { connection } from "next/server";

const SOURCE_URL = "https://vodostaj.com";

/** Stations on the Vrbas, from source to mouth. */
export const STATIONS = [
  { slug: "gornji-vakuf", name: "Gornji Vakuf" },
  { slug: "daljan", name: "Daljan" },
  { slug: "kozluk", name: "Kozluk" },
  { slug: "bocac", name: "Bočac" },
  { slug: "banja-luka", name: "Banja Luka" },
  { slug: "delibasino-selo", name: "Delibašino Selo" },
  { slug: "klasnice", name: "Klašnice" },
  { slug: "razboj", name: "Razboj" },
];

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
  sljedeci_prag: { prag: string; razlika_cm: number } | null;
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

export type Reading = { time: string; levelCm: number };

export type Measurement = Awaited<ReturnType<typeof fetchMeasurement>>;
export type Station = Awaited<ReturnType<typeof fetchStations>>[number];

// Both fetchers throw (instead of returning null) so that failures are not cached.
export const fetchMeasurement = async (slug: string) => {
  "use cache";
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });

  const res = await fetch(`${SOURCE_URL}/d/ba-vrbas-${slug}.meta.json`, {
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Station ${slug}: HTTP ${res.status}`);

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
      { name: "pripremno stanje", valueCm: data.pragovi.pripremno_stanje },
      { name: "redovne mjere", valueCm: data.pragovi.redovne_mjere },
      { name: "izvanredne mjere", valueCm: data.pragovi.izvanredne_mjere },
      { name: "izvanredno stanje", valueCm: data.pragovi.izvanredno_stanje },
    ].flatMap(({ name, valueCm }) => (valueCm == null ? [] : [{ name, valueCm }])),
    trend: data.trend,
    status: data.status,
    gaugeZeroM: data.kota_nule_m,
    nextThreshold: threshold && { name: threshold.prag, differenceCm: threshold.razlika_cm },
  };
};

/** Readings for the last 14 days, oldest first. */
export const fetchReadings = async (slug: string): Promise<Reading[]> => {
  "use cache";
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });

  const res = await fetch(`${SOURCE_URL}/d/ba-vrbas-${slug}.json`, {
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Station ${slug}: HTTP ${res.status}`);

  const data: ApiReading[] = await res.json();
  return data.flatMap(([time, levelCm]) => (levelCm == null ? [] : [{ time, levelCm }]));
};

export const fetchStations = async () => {
  // Read measurements at request time so they are not baked into the build.
  await connection();

  return Promise.all(
    STATIONS.map(async ({ slug, name }) => ({
      slug,
      name,
      // null when the data source is not responding
      measurement: await fetchMeasurement(slug).catch((e) => {
        console.error(e);
        return null;
      }),
    })),
  );
};
