import {formatNumber, formatSigned, formatTime} from "@/commons/format";
import {THRESHOLD_LABELS, TRENDS, getWarning} from "@/commons/labels";
import type {Measurement} from "@/commons/stations";
import styles from "./current-level.module.css";

interface Props {
    measurement: Measurement;
}

export const CurrentLevel = ({measurement: m}: Props) => {
    const warning = getWarning(m);
    const trend = m.trend ? TRENDS[m.trend] : null;
    const threshold = m.nextThreshold;
    const changes = [
        {label: "Zadnji sat", value: m.change1h},
        {label: "6 sati", value: m.change6h},
        {label: "24 sata", value: m.change24h},
    ];

    return (
        <section className={styles.current}>
            <p className={styles.level}>
                {m.waterLevelCm == null ? "–" : formatNumber(m.waterLevelCm)} <span>cm</span>
            </p>
            <p>
                {trend && (
                    <strong data-trend={m.trend}>
                        <span aria-hidden="true">{trend.symbol}</span> {trend.text}
                    </strong>
                )}
                {m.measuredAt && <span> · mjereno {formatTime(m.measuredAt)}</span>}
            </p>
            <dl className={styles.changes}>
                {changes.map(({label, value}) => (
                    <div key={label}>
                        <dt>{label}</dt>
                        <dd>{value == null ? "–" : `${formatSigned(value)} cm`}</dd>
                    </div>
                ))}
                <div>
                    <dt>Raspon 24 h</dt>
                    <dd>
                        {m.min24h == null || m.max24h == null
                            ? "–"
                            : `${formatNumber(m.min24h)} do ${formatNumber(m.max24h)} cm`}
                    </dd>
                </div>
            </dl>
            <p className={styles.status} data-warning={warning ? "" : undefined}>
                Stanje: {warning ?? "redovno"}
                {threshold &&
                    ` · do ${THRESHOLD_LABELS[threshold.name] ?? threshold.name} još ${threshold.differenceCm} cm`}
            </p>
        </section>
    );
};
