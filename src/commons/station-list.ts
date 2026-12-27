import {cacheLife} from "next/cache";
import type {ObjectId} from "mongodb";
import {getDatabase} from "./db";

type DBStation = {
    _id: ObjectId;
    /** Used in the station's URL. */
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
    cacheLife({stale: 60, revalidate: 300, expire: 3600});

    const db = await getDatabase();
    const stations = await db
        .collection<DBStation>("station")
        .find({}, {sort: {order: 1}})
        .toArray();
    // An ObjectId cannot cross the cache boundary, so the id is passed on as a string.
    return stations.map(({_id, ...station}) => ({id: _id.toHexString(), ...station}));
};

export const findStation = async (slug: string) => {
    const stations = await fetchStationList();
    return stations.find((s) => s.slug === slug);
};
