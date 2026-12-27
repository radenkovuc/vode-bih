import {MongoClient} from "mongodb";

/** Stations on the Vrbas, from source to mouth. */
const stations = [
    {slug: "gornji-vakuf", name: "Gornji Vakuf"},
    {slug: "daljan", name: "Daljan"},
    {slug: "kozluk", name: "Kozluk"},
    {slug: "bocac", name: "Bočac"},
    {slug: "banja-luka", name: "Banja Luka"},
    {slug: "delibasino-selo", name: "Delibašino Selo"},
    {slug: "klasnice", name: "Klašnice"},
    {slug: "razboj", name: "Razboj"},
];

const API_URL = "https://vodostaj.com/d/ba-vrbas-";

const client = await MongoClient.connect(process.env.MONGODB_URI || "");
try {
    const collection = client.db().collection("station");
    await collection.createIndex({slug: 1}, {unique: true});
    // Upsert by slug, so running the script again does not create duplicates.
    const result = await collection.bulkWrite(
        stations.map((station, order) => ({
            updateOne: {
                filter: {slug: station.slug},
                update: {
                    $set: {
                        ...station,
                        order,
                        measurementUrl: `${API_URL}${station.slug}.meta.json`,
                        historyUrl: `${API_URL}${station.slug}.json`,
                    },
                },
                upsert: true,
            },
        })),
    );
    console.log(`Added ${result.upsertedCount}, updated ${result.modifiedCount}.`);
    console.log(`Stations in the database: ${await collection.countDocuments()}`);

    // The other collections refer to a station by its _id, in stationId.
    const db = client.db();
    await db.collection("measurement").createIndex({stationId: 1}, {unique: true});
    await db.collection("reading").createIndex({stationId: 1, time: 1}, {unique: true});
    // $merge in updateDailyData needs this unique index.
    await db.collection("daily-data").createIndex({stationId: 1, date: 1}, {unique: true});
    // Lists the runs of the import, newest first.
    await db.collection("import-log").createIndex({startedAt: -1});
    console.log("Indexes created.");
} finally {
    await client.close();
}
