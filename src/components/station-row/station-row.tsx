import Link from "next/link";
import {formatNumber, formatSigned, formatTime} from "@/commons/format";
import {THRESHOLD_LABELS, TRENDS, getWarning} from "@/commons/labels";
import type {Station} from "@/commons/stations";
import styles from "./station-row.module.css";

interface Props {
    station: Station;
}

export const StationRow = ({station: {slug, name, measurement: m}}: Props) => {
    const status = getWarning(m);
    const trend = m?.trend ? TRENDS[m.trend] : null;
    const threshold = m?.nextThreshold;

    return (
        <li className={styles.station} data-warning={status ? "" : undefined}>
            <div className={styles.location}>
                <h2>
                    <Link href={`/stations/${slug}`}>{name}</Link>
                </h2>
                {m?.gaugeZeroM != null && <p>{Math.round(m.gaugeZeroM)} m nadmorske visine</p>}
            </div>
            {m?.waterLevelCm == null ? (
                <p className={styles.unavailable}>Podatak trenutno nije dostupan</p>
            ) : (
                <>
                    <p className={styles.waterLevel}>
                        {formatNumber(m.waterLevelCm)} <span>cm</span>
                    </p>
                    <div className={styles.movement}>
                        {trend && (
                            <p className={styles.trend} data-trend={m.trend}>
                                <span aria-hidden="true">{trend.symbol}</span> {trend.text}
                            </p>
                        )}
                        {m.change24h != null && <p>{formatSigned(m.change24h)} cm za 24 h</p>}
                    </div>
                    <div className={styles.condition}>
                        {status && <p className={styles.status}>{status}</p>}
                        {threshold && (
                            <p>
                                {threshold.differenceCm} cm do{" "}
                                {THRESHOLD_LABELS[threshold.name] ?? threshold.name}
                            </p>
                        )}
                        {m.measuredAt && <p>Mjereno {formatTime(m.measuredAt)}</p>}
                    </div>
                </>
            )}
        </li>
    );
};
