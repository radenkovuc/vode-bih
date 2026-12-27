"use server";

import {MongoServerError, ObjectId, type AnyBulkWriteOperation} from "mongodb";
import {updateTag} from "next/cache";
import {updateDailyData} from "./daily-data";
import {getDatabase} from "./db";
import {fetchSourceMeasurement, fetchSourceReadings} from "./source-api";
import {fetchStationList} from "./station-list";
import {MEASUREMENTS_TAG, type DBMeasurement, type DBReading} from "./stations";

/** MongoDB's error code for a document that breaks a unique index. */
const DUPLICATE_KEY = 11000;

/**
 * Updates every station's current measurement and adds the readings the database does not have yet.
 * The history is fetched only when the measurement is newer than the latest stored reading,
 * and the daily data is recalculated only for the days that got new readings.
 */
export const refreshData = async () => {
    const [stations, db] = await Promise.all([fetchStationList(), getDatabase()]);
    const measurements = db.collection<DBMeasurement>("measurement");
    const readings = db.collection<DBReading>("reading");

    // Time of the latest stored reading of every station, in one query.
    const latest = await readings
        .aggregate<{_id: ObjectId; time: string}>([
            {$group: {_id: "$stationId", time: {$max: "$time"}}},
        ])
        .toArray();
    const latestTime = new Map(latest.map((l) => [l._id.toHexString(), l.time]));

    const results = await Promise.allSettled(
        stations.map(async ({id, measurementUrl, historyUrl}) => {
            const stationId = new ObjectId(id);
            const since = latestTime.get(id);

            const measurement = await fetchSourceMeasurement(measurementUrl);
            await measurements.replaceOne(
                {stationId},
                {stationId, measurement, fetchedAt: new Date()},
                {upsert: true},
            );
            // Times share one format, so comparing the strings compares the times.
            if (since && measurement.measuredAt && measurement.measuredAt <= since) return;

            const history = await fetchSourceReadings(historyUrl);
            const added = since ? history.filter((r) => r.time > since) : history;
            if (added.length === 0) return;

            try {
                await readings.bulkWrite(
                    added.map(({time, levelCm}): AnyBulkWriteOperation<DBReading> => ({
                        insertOne: {document: {stationId, time, levelCm}},
                    })),
                    {ordered: false},
                );
            } catch (error) {
                // A refresh that ran at the same time may have added some of them already.
                if (!(error instanceof MongoServerError && error.code === DUPLICATE_KEY))
                    throw error;
            }
            await updateDailyData(db, stationId, added[0].time.slice(0, 10));
        }),
    );

    const failed = stations.filter((_, i) => results[i].status === "rejected").map((s) => s.name);
    results.forEach((r) => r.status === "rejected" && console.error(r.reason));

    updateTag(MEASUREMENTS_TAG);
    return failed.length > 0 ? `Nije osvježeno: ${failed.join(", ")}.` : "Podaci su osvježeni.";
};
