import { cacheLife } from "next/cache";
import { connectToDatabase } from "./db";

type DBStation = {
  slug: string;
  name: string;
  /** Position along the river, from source to mouth. */
  order: number;
  /** API with the current measurement. */
  measurementUrl: string;
  /** API with the readings for the last 14 days. */
  historyUrl: string;
};

export const fetchStationList = async () => {
  "use cache";
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });

  const client = await connectToDatabase();
  try {
    return await client
      .db()
      .collection<DBStation>("station")
      .find({}, { projection: { _id: 0 }, sort: { order: 1 } })
      .toArray();
  } finally {
    await client.close();
  }
};

export const findStation = async (slug: string) => {
  const stations = await fetchStationList();
  return stations.find((s) => s.slug === slug);
};
