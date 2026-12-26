import { MongoClient } from "mongodb";

/** Stations on the Vrbas, from source to mouth. */
const stations = [
  { slug: "gornji-vakuf", name: "Gornji Vakuf" },
  { slug: "daljan", name: "Daljan" },
  { slug: "kozluk", name: "Kozluk" },
  { slug: "bocac", name: "Bočac" },
  { slug: "banja-luka", name: "Banja Luka" },
  { slug: "delibasino-selo", name: "Delibašino Selo" },
  { slug: "klasnice", name: "Klašnice" },
  { slug: "razboj", name: "Razboj" },
];

const API_URL = "https://vodostaj.com/d/ba-vrbas-";

const client = await MongoClient.connect(process.env.MONGODB_URI || "");
try {
  const collection = client.db().collection("station");
  await collection.createIndex({ slug: 1 }, { unique: true });
  // Upsert by slug, so running the script again does not create duplicates.
  const result = await collection.bulkWrite(
    stations.map((station, order) => ({
      updateOne: {
        filter: { slug: station.slug },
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
} finally {
  await client.close();
}
