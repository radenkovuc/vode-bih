import { cacheLife, cacheTag } from "next/cache";
import { connection } from "next/server";
import { connectToDatabase } from "./db";
import type { fetchSourceMeasurement } from "./source-api";
import { fetchStationList } from "./station-list";

export type Measurement = Awaited<ReturnType<typeof fetchSourceMeasurement>>;
export type Reading = { time: string; levelCm: number };
export type Station = Awaited<ReturnType<typeof fetchStations>>[number];

export type DBMeasurement = { slug: string; measurement: Measurement; fetchedAt: Date };
export type DBReading = Reading & { slug: string };

/** Cache tag of everything read from the measurement collections. */
export const MEASUREMENTS_TAG = "measurements";

const HISTORY_MS = 14 * 24 * 60 * 60 * 1000;

const readMeasurements = async () => {
  "use cache";
  cacheTag(MEASUREMENTS_TAG);
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });

  const client = await connectToDatabase();
  try {
    return await client
      .db()
      .collection<DBMeasurement>("measurement")
      .find({}, { projection: { _id: 0, slug: 1, measurement: 1 } })
      .toArray();
  } finally {
    await client.close();
  }
};

/** Readings from the 14 days before the latest one, oldest first. */
export const fetchReadings = async (slug: string): Promise<Reading[]> => {
  "use cache";
  cacheTag(MEASUREMENTS_TAG);
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });

  const client = await connectToDatabase();
  try {
    const collection = client.db().collection<DBReading>("reading");
    const latest = await collection.findOne({ slug }, { sort: { time: -1 } });
    if (!latest) return [];

    // Times have no zone, so the arithmetic is done as if they were UTC.
    const from = new Date(Date.parse(`${latest.time}Z`) - HISTORY_MS).toISOString().slice(0, 19);
    return await collection
      .find({ slug, time: { $gte: from } }, { projection: { _id: 0, time: 1, levelCm: 1 } })
      .sort({ time: 1 })
      .toArray();
  } finally {
    await client.close();
  }
};

/** null until the station has been refreshed at least once. */
export const fetchMeasurement = async (slug: string) => {
  const measurements = await readMeasurements();
  return measurements.find((m) => m.slug === slug)?.measurement ?? null;
};

export const fetchStations = async () => {
  await connection();
  const [stations, measurements] = await Promise.all([fetchStationList(), readMeasurements()]);

  return stations.map(({ slug, name }) => ({
    slug,
    name,
    measurement: measurements.find((m) => m.slug === slug)?.measurement ?? null,
  }));
};
