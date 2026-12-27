"use server";

import {updateTag} from "next/cache";
import {importData} from "./import-data";
import {MEASUREMENTS_TAG} from "./stations";

/** The refresh button's action: imports the new data and shows it right away. */
export const refreshData = async () => {
    const {failed} = await importData("button");
    updateTag(MEASUREMENTS_TAG);
    return failed.length > 0 ? `Nije osvježeno: ${failed.join(", ")}.` : "Podaci su osvježeni.";
};
