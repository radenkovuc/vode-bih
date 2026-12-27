import {revalidateTag} from "next/cache";
import {importData} from "@/commons/import-data";
import {MEASUREMENTS_TAG} from "@/commons/stations";

/**
 * Daily import, called by Vercel Cron (see vercel.json).
 * Vercel sends CRON_SECRET as a bearer token, so nobody else can start an import.
 */
export const GET = async (request: Request) => {
    // Reading the request also keeps this route from being prerendered at build time.
    const secret = process.env.CRON_SECRET;
    if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
        return Response.json({error: "Unauthorized"}, {status: 401});
    }

    const {failed} = await importData("cron");
    // Pages are served the old data while the new data loads in the background.
    revalidateTag(MEASUREMENTS_TAG, "max");

    // A failed status shows up in Vercel's cron and function logs.
    return Response.json({failed}, {status: failed.length > 0 ? 500 : 200});
};
