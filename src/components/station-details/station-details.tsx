import {fetchDailyData} from "@/commons/daily-data";
import {CurrentLevel} from "@/components/current-level/current-level";
import {DailyChart} from "@/components/daily-chart/daily-chart";
import {LevelChart} from "@/components/level-chart/level-chart";
import {OtherStations} from "@/components/other-stations/other-stations";
import {StationInfo} from "@/components/station-info/station-info";
import {ThresholdsTable} from "@/components/thresholds-table/thresholds-table";
import {fetchMeasurement, fetchReadings} from "@/commons/stations";
import {connection} from "next/server";
import styles from "./station-details.module.css";

interface Props {
    stationId: string;
}

export const StationDetails = async ({stationId}: Props) => {
    // Read at request time so measurements are not baked into the build.
    await connection();
    const [measurement, readings, days] = await Promise.all([
        fetchMeasurement(stationId),
        fetchReadings(stationId),
        fetchDailyData(stationId),
    ]);

    return (
        <>
            {measurement ? (
                <CurrentLevel measurement={measurement} />
            ) : (
                <p className={styles.unavailable}>Trenutno stanje nije dostupno.</p>
            )}
            <LevelChart readings={readings} thresholds={measurement?.thresholds ?? []} />
            <DailyChart days={days} />
            {measurement && (
                <>
                    <ThresholdsTable
                        thresholds={measurement.thresholds}
                        levelCm={measurement.waterLevelCm}
                    />
                    <StationInfo measurement={measurement} />
                </>
            )}
            <OtherStations currentId={stationId} />
        </>
    );
};
