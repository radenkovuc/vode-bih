import {MongoServerError, ObjectId, type AnyBulkWriteOperation} from "mongodb";
import {updateDailyData} from "./daily-data";
import {getDatabase} from "./db";
import {fetchSourceMeasurement, fetchSourceReadings} from "./source-api";
import {fetchStationList} from "./station-list";
import type {DBMeasurement, DBReading} from "./stations";

/** Who started the import. */
export type ImportSource = "cron" | "button";

/** One run of the import, kept in the import-log collection. */
type DBImportLog = {
    source: ImportSource;
    startedAt: Date;
    finishedAt: Date;
    durationMs: number;
    /** "partial" when some stations failed, "failed" when the import could not run at all. */
    status: "ok" | "partial" | "failed";
    /** New readings saved, per station that got any. */
    addedReadings: Record<string, number>;
    failedStations: string[];
    error?: string;
};

/** MongoDB's error code for a document that breaks a unique index. */
const DUPLICATE_KEY = 11000;

/**
 * Updates every station's current measurement and adds the readings the database does not have yet.
 * The history is fetched only when the measurement is newer than the latest stored reading,
 * and the daily data is recalculated only for the days that got new readings.
 */
const runImport = async () => {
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
            if (since && measurement.measuredAt && measurement.measuredAt <= since) return 0;

            const history = await fetchSourceReadings(historyUrl);
            const added = since ? history.filter((r) => r.time > since) : history;
            if (added.length === 0) return 0;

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
            return added.length;
        }),
    );

    const failed = stations.filter((_, i) => results[i].status === "rejected").map((s) => s.name);
    results.forEach((r) => r.status === "rejected" && console.error(r.reason));
    const addedReadings = Object.fromEntries(
        stations.flatMap(({slug}, i) => {
            const r = results[i];
            return r.status === "fulfilled" && r.value > 0 ? [[slug, r.value]] : [];
        }),
    );
    return {failed, addedReadings};
};

const saveLog = async (log: DBImportLog) => {
    try {
        const db = await getDatabase();
        await db.collection<DBImportLog>("import-log").insertOne(log);
    } catch (error) {
        // The import itself is done; a missing log entry must not turn it into a failure.
        console.error("Could not save the import log", error);
    }
};

/**
 * Imports the new data and saves a record of the run in the import-log collection.
 * Returns the names of the stations that could not be updated.
 * The caller refreshes the cache: the refresh button and the daily cron job do it differently.
 */
export const importData = async (source: ImportSource) => {
    const startedAt = new Date();
    const finish = () => {
        const finishedAt = new Date();
        return {
            source,
            startedAt,
            finishedAt,
            durationMs: finishedAt.getTime() - startedAt.getTime(),
        };
    };

    try {
        const {failed, addedReadings} = await runImport();
        await saveLog({
            ...finish(),
            status: failed.length > 0 ? "partial" : "ok",
            addedReadings,
            failedStations: failed,
        });
        return {failed};
    } catch (error) {
        await saveLog({
            ...finish(),
            status: "failed",
            addedReadings: {},
            failedStations: [],
            error: error instanceof Error ? error.message : String(error),
        });
        throw error;
    }
};
