import {StationRow} from "@/components/station-row/station-row";
import {formatTime} from "@/commons/format";
import {fetchStations} from "@/commons/stations";
import {getLastUpdate, getSummary} from "@/commons/summary";
import styles from "./overview-content.module.css";

export const OverviewContent = async () => {
    const stations = await fetchStations();
    const updatedAt = getLastUpdate(stations);

    return (
        <>
            <p className={styles.summary}>
                <strong>{getSummary(stations)}</strong>
                {updatedAt && <span>Osvježeno {formatTime(updatedAt)}</span>}
            </p>
            <ol className={styles.river}>
                {stations.map((s) => (
                    <StationRow key={s.id} station={s} />
                ))}
            </ol>
            <p className={styles.source}>
                Podaci: <a href="https://vodostaj.com/tag/vrbas/">vodostaj.com</a> i{" "}
                <a href="https://savahis.org/his">Sava HIS</a>. Informativnog su karaktera; za
                odbranu od poplava mjerodavne su nadležne službe.
            </p>
        </>
    );
};
