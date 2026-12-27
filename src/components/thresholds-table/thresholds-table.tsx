import type {Threshold} from "@/commons/chart";
import {STATUS_LABELS} from "@/commons/labels";
import styles from "./thresholds-table.module.css";

interface Props {
    thresholds: Threshold[];
    levelCm: number | null;
}

export const ThresholdsTable = ({thresholds, levelCm}: Props) => {
    return (
        <section className={styles.section}>
            <h2>Pragovi odbrane od poplava</h2>
            {thresholds.length === 0 ? (
                <p>Za ovu stanicu pragovi nisu objavljeni.</p>
            ) : (
                <table>
                    <thead>
                        <tr>
                            <th>Stepen</th>
                            <th>Vodostaj</th>
                            <th>Razlika</th>
                        </tr>
                    </thead>
                    <tbody>
                        {thresholds.map(({name, valueCm}) => (
                            <tr key={name}>
                                <td>{STATUS_LABELS[name]}</td>
                                <td>{valueCm} cm</td>
                                <td>
                                    {levelCm == null
                                        ? "–"
                                        : `${Math.abs(valueCm - levelCm)} cm ${levelCm < valueCm ? "ispod" : "iznad"}`}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </section>
    );
};
