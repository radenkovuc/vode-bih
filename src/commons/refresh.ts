"use server";

import { updateTag } from "next/cache";
import { updateDailyData } from "./daily-data";
import { connectToDatabase } from "./db";
import { fetchSourceMeasurement, fetchSourceReadings } from "./source-api";
import { fetchStationList } from "./station-list";
import { MEASUREMENTS_TAG, type DBMeasurement, type DBReading } from "./stations";

/** Copies the latest data of every station from the API into the database. */
export const refreshData = async () => {
  const stations = await fetchStationList();
  const client = await connectToDatabase();
  let failed: string[];

  try {
    const measurements = client.db().collection<DBMeasurement>("measurement");
    const readings = client.db().collection<DBReading>("reading");
    await measurements.createIndex({ slug: 1 }, { unique: true });
    await readings.createIndex({ slug: 1, time: 1 }, { unique: true });
    // $merge in updateDailyData needs this unique index.
    await client.db().collection("daily-data").createIndex({ slug: 1, date: 1 }, { unique: true });

    const results = await Promise.allSettled(
      stations.map(async ({ slug, measurementUrl, historyUrl }) => {
        const [measurement, history] = await Promise.all([
          fetchSourceMeasurement(measurementUrl),
          fetchSourceReadings(historyUrl),
        ]);

        await measurements.replaceOne(
          { slug },
          { slug, measurement, fetchedAt: new Date() },
          { upsert: true },
        );
        if (history.length === 0) return;

        // Upsert, so older readings stay in the database and none are duplicated.
        await readings.bulkWrite(
          history.map(({ time, levelCm }) => ({
            updateOne: { filter: { slug, time }, update: { $set: { levelCm } }, upsert: true },
          })),
          { ordered: false },
        );
        await updateDailyData(client.db(), slug);
      }),
    );

    failed = stations.filter((_, i) => results[i].status === "rejected").map((s) => s.name);
    results.forEach((r) => r.status === "rejected" && console.error(r.reason));
  } finally {
    await client.close();
  }

  updateTag(MEASUREMENTS_TAG);
  return failed.length > 0 ? `Nije osvježeno: ${failed.join(", ")}.` : "Podaci su osvježeni.";
};
