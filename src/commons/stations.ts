import {cacheLife, cacheTag} from "next/cache";
import {ObjectId} from "mongodb";
import {connection} from "next/server";
import {getDatabase} from "./db";
import type {fetchSourceMeasurement} from "./source-api";
import {fetchStationList} from "./station-list";

export type Measurement = Awaited<ReturnType<typeof fetchSourceMeasurement>>;
export type Reading = {time: string; levelCm: number};
export type Station = Awaited<ReturnType<typeof fetchStations>>[number];

/** stationId is the _id of the station the data belongs to. */
export type DBMeasurement = {stationId: ObjectId; measurement: Measurement; fetchedAt: Date};
export type DBReading = Reading & {stationId: ObjectId};

/** Cache tag of everything read from the measurement collections. */
export const MEASUREMENTS_TAG = "measurements";

const HISTORY_MS = 14 * 24 * 60 * 60 * 1000;

const readMeasurements = async () => {
    "use cache";
    cacheTag(MEASUREMENTS_TAG);
    cacheLife({stale: 60, revalidate: 300, expire: 3600});

    const db = await getDatabase();
    const measurements = await db
        .collection<DBMeasurement>("measurement")
        .find({}, {projection: {_id: 0, stationId: 1, measurement: 1}})
        .toArray();
    return measurements.map(({stationId, measurement}) => ({
        stationId: stationId.toHexString(),
        measurement,
    }));
};

/** Readings from the 14 days before the latest one, oldest first. */
export const fetchReadings = async (stationId: string): Promise<Reading[]> => {
    "use cache";
    cacheTag(MEASUREMENTS_TAG);
    cacheLife({stale: 60, revalidate: 300, expire: 3600});

    const collection = (await getDatabase()).collection<DBReading>("reading");
    const id = new ObjectId(stationId);
    const latest = await collection.findOne({stationId: id}, {sort: {time: -1}});
    if (!latest) return [];

    // Times have no zone, so the arithmetic is done as if they were UTC.
    const from = new Date(Date.parse(`${latest.time}Z`) - HISTORY_MS).toISOString().slice(0, 19);
    return await collection
        .find({stationId: id, time: {$gte: from}}, {projection: {_id: 0, time: 1, levelCm: 1}})
        .sort({time: 1})
        .toArray();
};

/** null until the station has been refreshed at least once. */
export const fetchMeasurement = async (stationId: string) => {
    const measurements = await readMeasurements();
    return measurements.find((m) => m.stationId === stationId)?.measurement ?? null;
};

export const fetchStations = async () => {
    await connection();
    const [stations, measurements] = await Promise.all([fetchStationList(), readMeasurements()]);

    return stations.map(({id, slug, name}) => ({
        id,
        slug,
        name,
        measurement: measurements.find((m) => m.stationId === id)?.measurement ?? null,
    }));
};
