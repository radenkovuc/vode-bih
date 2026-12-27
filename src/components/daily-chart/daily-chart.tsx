"use client";

import {useState, type PointerEvent} from "react";
import {getDailyChart} from "@/commons/chart";
import type {DailyData} from "@/commons/daily-data";
import {formatDate, formatNumber} from "@/commons/format";
import styles from "./daily-chart.module.css";

interface Props {
    days: DailyData[];
}

export const DailyChart = ({days}: Props) => {
    const [activeDate, setActiveDate] = useState<string | null>(null);

    const chart = days.length > 0 ? getDailyChart(days) : null;
    const active = chart?.columns.find((c) => c.date === activeDate);
    const center = active && chart ? active.x + chart.width / 2 : 0;
    const describe = (d: DailyData) =>
        `${formatDate(d.date)}: min ${formatNumber(d.minCm)} cm, max ${formatNumber(d.maxCm)} cm`;

    // Picks the day nearest to the pointer, so a finger can slide across the chart.
    const showNearest = (event: PointerEvent<HTMLDivElement>) => {
        if (!chart) return;
        const box = event.currentTarget.getBoundingClientRect();
        const x = ((event.clientX - box.left) / box.width) * 100 - chart.width / 2;
        const nearest = chart.columns.reduce((a, b) =>
            Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a,
        );
        setActiveDate(nearest.date);
    };

    return (
        <section className={styles.section}>
            <h2>Dnevni minimum i maksimum</h2>
            {!chart ? (
                <p>Nema dostupnih podataka.</p>
            ) : (
                <div className={styles.chart}>
                    <div
                        className={styles.plot}
                        onPointerMove={showNearest}
                        onPointerDown={showNearest}
                        // After a touch the value stays, so it can be read once the finger is lifted.
                        onPointerLeave={(e) => e.pointerType === "mouse" && setActiveDate(null)}
                    >
                        {chart.ticks.map((t) => (
                            <div key={t.value} className={styles.grid} style={{top: `${t.y}%`}}>
                                <span>{formatNumber(t.value)}</span>
                            </div>
                        ))}
                        {/* Buttons, so the days can be reached with the keyboard and read by screen readers. */}
                        {chart.columns.map((c) => (
                            <button
                                key={c.date}
                                type="button"
                                className={
                                    c.date === activeDate
                                        ? `${styles.column} ${styles.active}`
                                        : styles.column
                                }
                                style={{left: `${c.x}%`, width: `${chart.width}%`}}
                                aria-label={describe(c)}
                                onFocus={() => setActiveDate(c.date)}
                                onBlur={() => setActiveDate(null)}
                            >
                                <span
                                    className={styles.bar}
                                    style={{top: `${c.y}%`, height: `${c.height}%`}}
                                />
                            </button>
                        ))}
                        {active && (
                            // The button already has this text as its label, so screen readers skip it here.
                            <span
                                className={styles.tooltip}
                                aria-hidden
                                // Shifting by the same share as the position keeps the text inside the chart.
                                style={{left: `${center}%`, transform: `translateX(-${center}%)`}}
                            >
                                {describe(active)}
                            </span>
                        )}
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
