import { MongoClient } from "mongodb";

/** Opens a new connection; the caller closes it with client.close(). */
export const connectToDatabase = async () => {
  return await MongoClient.connect(process.env.MONGODB_URI || "");
};
