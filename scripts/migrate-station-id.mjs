/**
 * One-off: the measurement, reading and daily-data collections referred to a
 * station by slug; now they refer to it by the station's _id, in stationId.
 * Safe to run more than once.
 */
import {MongoClient} from "mongodb";

const dropIndex = async (collection, name) => {
    try {
        await collection.dropIndex(name);
    } catch (error) {
        if (error.codeName !== "IndexNotFound" && error.codeName !== "NamespaceNotFound")
            throw error;
    }
};

const client = await MongoClient.connect(process.env.MONGODB_URI || "");
try {
    const db = client.db();
    const stations = await db
        .collection("station")
        .find({}, {projection: {slug: 1}})
        .toArray();
    const measurements = db.collection("measurement");
    const readings = db.collection("reading");
    const daily = db.collection("daily-data");

    // The old unique indexes are on slug; they would reject documents without it.
    await dropIndex(measurements, "slug_1");
    await dropIndex(readings, "slug_1_time_1");
    await dropIndex(daily, "slug_1_date_1");

    for (const {_id, slug} of stations) {
        const change = [{slug}, {$set: {stationId: _id}, $unset: {slug: ""}}];
        const m = await measurements.updateMany(...change);
        const r = await readings.updateMany(...change);
        const d = await daily.updateMany(...change);
        console.log(
            `${slug}: ${m.modifiedCount} measurement, ${r.modifiedCount} readings, ${d.modifiedCount} days`,
        );
    }

    const left = await Promise.all(
        [measurements, readings, daily].map((c) => c.countDocuments({slug: {$exists: true}})),
    );
    if (left.some((n) => n > 0))
        console.warn(`Documents of unknown stations still have a slug: ${left}`);

    await measurements.createIndex({stationId: 1}, {unique: true});
    await readings.createIndex({stationId: 1, time: 1}, {unique: true});
    await daily.createIndex({stationId: 1, date: 1}, {unique: true});
    console.log("Done.");
} finally {
    await client.close();
}
