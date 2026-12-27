import type {Measurement} from "@/commons/stations";
import styles from "./station-info.module.css";

interface Props {
    measurement: Measurement;
}

export const StationInfo = ({measurement: m}: Props) => {
    const rows = [
        {label: "Vodotok", value: "Vrbas"},
        {
            label: "Kota nule vodokaza",
            value: m.gaugeZeroM == null ? null : `${m.gaugeZeroM} m n.m.`,
        },
        {
            label: "Kota vodnog lica",
            value: m.waterSurfaceM == null ? null : `${m.waterSurfaceM} m n.m.`,
        },
        {label: "Protok", value: m.flowM3s == null ? null : `${m.flowM3s} m³/s`},
    ];

    return (
        <section className={styles.section}>
            <h2>O mjernoj stanici</h2>
            <dl>
                {rows.map(({label, value}) => (
                    <div key={label}>
                        <dt>{label}</dt>
                        <dd>{value ?? "–"}</dd>
                    </div>
                ))}
            </dl>
            <p>
                Mjerenja: <a href="https://savahis.org/his">Sava HIS</a>, preko vodostaj.com.
                Informativnog su karaktera; za odbranu od poplava mjerodavne su nadležne službe.
            </p>
        </section>
    );
};
