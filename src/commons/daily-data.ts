import type { Db } from "mongodb";
import { cacheLife, cacheTag } from "next/cache";
import { connectToDatabase } from "./db";
import { MEASUREMENTS_TAG } from "./stations";

export type DailyData = { date: string; minCm: number; maxCm: number };
type DBDailyData = DailyData & { slug: string };

const DAYS_SHOWN = 30;

/** Recalculates the daily minimum and maximum from all stored readings of one station. */
export const updateDailyData = async (db: Db, slug: string) => {
  await db
    .collection("reading")
    .aggregate([
      { $match: { slug } },
      {
        // Times are ISO strings, so the first 10 characters are the date.
        $group: {
          _id: { $substrBytes: ["$time", 0, 10] },
          minCm: { $min: "$levelCm" },
          maxCm: { $max: "$levelCm" },
        },
      },
      { $project: { _id: 0, slug: { $literal: slug }, date: "$_id", minCm: 1, maxCm: 1 } },
      { $merge: { into: "daily-data", on: ["slug", "date"], whenMatched: "replace" } },
    ])
    .toArray();
};

/** The latest days, newest first. */
export const fetchDailyData = async (slug: string): Promise<DailyData[]> => {
  "use cache";
  cacheTag(MEASUREMENTS_TAG);
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });

  const client = await connectToDatabase();
  try {
    return await client
      .db()
      .collection<DBDailyData>("daily-data")
      .find({ slug }, { projection: { _id: 0, date: 1, minCm: 1, maxCm: 1 } })
      .sort({ date: -1 })
      .limit(DAYS_SHOWN)
      .toArray();
  } finally {
    await client.close();
  }
};
