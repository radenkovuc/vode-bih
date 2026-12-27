import {fetchStationList} from "@/commons/station-list";

export const StationCount = async () => {
    const stations = await fetchStationList();

    return stations.length;
};
