import {getWarning} from "./labels";
import type {Station} from "./stations";

export const getSummary = (stations: Station[]) => {
    const available = stations.filter((s) => s.measurement);
    const withWarning = stations.filter((s) => getWarning(s.measurement));

    if (available.length === 0) {
        return "Mjerenja trenutno nisu dostupna. Pokušajte ponovo za nekoliko minuta.";
    }
    if (withWarning.length > 0) {
        return `Povišeno stanje: ${withWarning.map((s) => s.name).join(", ")}.`;
    }
    if (available.length < stations.length) {
        return "Sve stanice sa dostupnim podacima su u redovnom stanju.";
    }
    return "Sve stanice su u redovnom stanju.";
};

/** Most recent update across all stations; ISO strings sort chronologically. */
export const getLastUpdate = (stations: Station[]) =>
    stations
        .map((s) => s.measurement?.updatedAt ?? "")
        .sort()
        .at(-1);
