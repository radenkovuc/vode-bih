import {attachDatabasePool} from "@vercel/functions";
import {MongoClient} from "mongodb";

// Kept on globalThis so hot reload in development does not open a new pool on every change.
const cache = globalThis as typeof globalThis & {
    mongoClient?: Promise<MongoClient>;
};

const connect = () => {
    const client = new MongoClient(process.env.MONGODB_URI || "", {
        // attachDatabasePool needs both to remove idle connections from the pool.
        maxIdleTimeMS: 5000,
        minPoolSize: 0,
    });
    // On Vercel, keeps the function alive until idle connections are closed,
    // so a suspended function does not leave connections open. Elsewhere it does nothing.
    attachDatabasePool(client);
    return client.connect();
};

/**
 * The database, over one client shared by every request of this server instance.
 * The client keeps its connections open between requests, so do not close it.
 */
export const getDatabase = async () => {
    cache.mongoClient ??= connect().catch((error) => {
        // Let the next call try again instead of keeping the failure.
        cache.mongoClient = undefined;
        throw error;
    });
    return (await cache.mongoClient).db();
};
