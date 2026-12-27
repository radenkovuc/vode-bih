import Link from "next/link";
import {formatNumber} from "@/commons/format";
import {TRENDS} from "@/commons/labels";
import {fetchStations} from "@/commons/stations";
import styles from "./other-stations.module.css";

interface Props {
    currentId: string;
}

export const OtherStations = async ({currentId}: Props) => {
    const stations = await fetchStations();

    return (
        <section className={styles.section}>
            <h2>Ostale stanice na Vrbasu</h2>
            <ul>
                {stations
                    .filter((s) => s.id !== currentId)
                    .map(({id, slug, name, measurement: m}) => (
                        <li key={id}>
                            <Link href={`/stations/${slug}`}>{name}</Link>
                            <span>
                                {m?.waterLevelCm == null
                                    ? "–"
                                    : `${formatNumber(m.waterLevelCm)} cm`}{" "}
                                {m?.trend && (
                                    <span title={TRENDS[m.trend].text}>
                                        {TRENDS[m.trend].symbol}
                                    </span>
                                )}
                            </span>
                        </li>
                    ))}
            </ul>
        </section>
    );
};
