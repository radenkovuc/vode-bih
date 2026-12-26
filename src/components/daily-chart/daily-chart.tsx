"use client";

import { useState } from "react";
import { getDailyChart } from "@/commons/chart";
import type { DailyData } from "@/commons/daily-data";
import { formatDate, formatNumber } from "@/commons/format";
import styles from "./daily-chart.module.css";

interface Props {
  days: DailyData[];
}

export const DailyChart = ({ days }: Props) => {
  const [activeDate, setActiveDate] = useState<string | null>(null);

  const chart = days.length > 0 ? getDailyChart(days) : null;
  const active = days.find((d) => d.date === activeDate);
  const describe = (d: DailyData) =>
    `${formatDate(d.date)} min ${formatNumber(d.minCm)} cm, max ${formatNumber(d.maxCm)} cm`;

  return (
    <section className={styles.section}>
      <h2>Dnevni minimum i maksimum</h2>
      {!chart ? (
        <p>Nema dostupnih podataka.</p>
      ) : (
        <div className={styles.chart}>
          <p className={styles.value}>{active ? describe(active) : " "}</p>
          <div className={styles.plot} onPointerLeave={() => setActiveDate(null)}>
            {chart.ticks.map((t) => (
              <div key={t.value} className={styles.grid} style={{ top: `${t.y}%` }}>
                <span>{formatNumber(t.value)}</span>
              </div>
            ))}
            {chart.columns.map((c) => (
              <button
                key={c.date}
                type="button"
                className={styles.column}
                style={{ left: `${c.x}%`, width: `${chart.width}%` }}
                aria-label={describe(c)}
                onPointerEnter={() => setActiveDate(c.date)}
                onFocus={() => setActiveDate(c.date)}
              >
                <span className={styles.bar} style={{ top: `${c.y}%`, height: `${c.height}%` }} />
              </button>
            ))}
          </div>
          <div className={styles.dates}>
            <span>{formatDate(chart.firstDate)}</span>
            <span>{formatDate(chart.lastDate)}</span>
          </div>
        </div>
      )}
    </section>
  );
};
