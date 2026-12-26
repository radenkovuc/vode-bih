import { CurrentLevel } from "@/components/current-level/current-level";
import { LevelChart } from "@/components/level-chart/level-chart";
import { OtherStations } from "@/components/other-stations/other-stations";
import { ReadingsTable } from "@/components/readings-table/readings-table";
import { StationInfo } from "@/components/station-info/station-info";
import { ThresholdsTable } from "@/components/thresholds-table/thresholds-table";
import { fetchMeasurement, fetchReadings } from "@/commons/stations";
import { connection } from "next/server";
import styles from "./station-details.module.css";

interface Props {
  slug: string;
}

export const StationDetails = async ({ slug }: Props) => {
  // Read at request time so measurements are not baked into the build.
  await connection();
  const [measurement, readings] = await Promise.all([
    fetchMeasurement(slug).catch((e) => {
      console.error(e);
      return null;
    }),
    fetchReadings(slug).catch((e) => {
      console.error(e);
      return [];
    }),
  ]);

  return (
    <>
      {measurement ? (
        <CurrentLevel measurement={measurement} />
      ) : (
        <p className={styles.unavailable}>Trenutno stanje nije dostupno.</p>
      )}
      <LevelChart readings={readings} thresholds={measurement?.thresholds ?? []} />
      <ReadingsTable readings={readings} />
      {measurement && (
        <>
          <ThresholdsTable thresholds={measurement.thresholds} levelCm={measurement.waterLevelCm} />
          <StationInfo measurement={measurement} />
        </>
      )}
      <OtherStations currentSlug={slug} />
    </>
  );
};
