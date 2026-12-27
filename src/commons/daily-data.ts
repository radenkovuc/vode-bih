import {ObjectId, type Db} from "mongodb";
import {cacheLife, cacheTag} from "next/cache";
import {getDatabase} from "./db";
import {MEASUREMENTS_TAG} from "./stations";

export type DailyData = {date: string; minCm: number; maxCm: number};
type DBDailyData = DailyData & {stationId: ObjectId};

const DAYS_SHOWN = 30;

/**
 * Recalculates the daily minimum and maximum of one station from the stored
 * readings, for the days from fromDate (YYYY-MM-DD) on; earlier days stay as they are.
 */
export const updateDailyData = async (db: Db, stationId: ObjectId, fromDate: string) => {
    await db
        .collection("reading")
        .aggregate([
            // Times are ISO strings, so comparing them with a date keeps every reading of that day.
            {$match: {stationId, time: {$gte: fromDate}}},
            {
                // The first 10 characters of the time are the date.
                $group: {
                    _id: {$substrBytes: ["$time", 0, 10]},
                    minCm: {$min: "$levelCm"},
                    maxCm: {$max: "$levelCm"},
                },
            },
            {
                $project: {
                    _id: 0,
                    stationId: {$literal: stationId},
                    date: "$_id",
                    minCm: 1,
                    maxCm: 1,
                },
            },
            {$merge: {into: "daily-data", on: ["stationId", "date"], whenMatched: "replace"}},
        ])
        .toArray();
};

/** The latest days, newest first. */
export const fetchDailyData = async (stationId: string): Promise<DailyData[]> => {
    "use cache";
    cacheTag(MEASUREMENTS_TAG);
    cacheLife({stale: 60, revalidate: 300, expire: 3600});

    const db = await getDatabase();
    return await db
        .collection<DBDailyData>("daily-data")
        .find(
            {stationId: new ObjectId(stationId)},
            {projection: {_id: 0, date: 1, minCm: 1, maxCm: 1}},
        )
        .sort({date: -1})
        .limit(DAYS_SHOWN)
        .toArray();
};
