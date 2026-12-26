import { formatNumber, formatSigned, formatTime } from "@/commons/format";
import { getHourlyRows } from "@/commons/readings";
import type { Reading } from "@/commons/stations";
import styles from "./readings-table.module.css";

interface Props {
  readings: Reading[];
}

export const ReadingsTable = ({ readings }: Props) => {
  const rows = getHourlyRows(readings, 24);

  return (
    <section className={styles.section}>
      <h2>Satna mjerenja</h2>
      {rows.length === 0 ? (
        <p>Nema dostupnih mjerenja.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Vrijeme</th>
              <th>Vodostaj</th>
              <th>Promjena</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.time}>
                <td>{formatTime(row.time)}</td>
                <td>{formatNumber(row.levelCm)} cm</td>
                <td>{row.changeCm == null ? "" : `${formatSigned(row.changeCm)} cm`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
};
