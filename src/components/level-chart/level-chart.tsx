"use client";

import {useState, type PointerEvent} from "react";
import {getChart, type Threshold} from "@/commons/chart";
import {formatNumber, formatTime} from "@/commons/format";
import {STATUS_LABELS} from "@/commons/labels";
import {getLastDays} from "@/commons/readings";
import type {Reading} from "@/commons/stations";
import styles from "./level-chart.module.css";

const RANGES = [
    {days: 1, label: "24 h"},
    {days: 7, label: "7 dana"},
    {days: 14, label: "14 dana"},
];

interface Props {
    readings: Reading[];
    thresholds: Threshold[];
}

export const LevelChart = ({readings, thresholds}: Props) => {
    const [days, setDays] = useState(7);
    const [activeTime, setActiveTime] = useState<string | null>(null);

    const visible = getLastDays(readings, days);
    const chart = visible.length > 1 ? getChart(visible, thresholds) : null;
    const active = chart?.points.find((p) => p.time === activeTime);

    const showNearest = (event: PointerEvent<HTMLDivElement>) => {
        if (!chart) return;
        const box = event.currentTarget.getBoundingClientRect();
        const x = ((event.clientX - box.left) / box.width) * 100;
        const nearest = chart.points.reduce((a, b) =>
            Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a,
        );
        setActiveTime(nearest.time);
    };

    return (
        <section className={styles.section}>
            <h2>Graf vodostaja</h2>
            <div className={styles.ranges}>
                {RANGES.map((range) => (
                    <button
                        key={range.days}
                        type="button"
                        aria-pressed={range.days === days}
                        onClick={() => setDays(range.days)}
                    >
                        {range.label}
                    </button>
                ))}
            </div>
            {!chart ? (
                <p>Za ovaj period nema dovoljno mjerenja.</p>
            ) : (
                <div className={styles.chart}>
                    <div
                        className={styles.plot}
                        onPointerMove={showNearest}
                        onPointerDown={showNearest}
                        // After a touch the value stays, so it can be read once the finger is lifted.
                        onPointerLeave={(e) => e.pointerType === "mouse" && setActiveTime(null)}
                    >
                        <svg
                            viewBox="0 0 100 100"
                            preserveAspectRatio="none"
                            role="img"
                            aria-label="Graf vodostaja u cm"
                        >
                            {chart.ticks.map((t) => (
                                <line
                                    key={t.value}
                                    className={styles.grid}
                                    x1="0"
                                    x2="100"
                                    y1={t.y}
                                    y2={t.y}
                                />
                            ))}
                            {chart.thresholds.map((t) => (
                                <line
                                    key={t.name}
                                    className={styles.threshold}
                                    x1="0"
                                    x2="100"
                                    y1={t.y}
                                    y2={t.y}
                                />
                            ))}
                            <polyline
                                className={styles.line}
                                points={chart.points.map((p) => `${p.x},${p.y}`).join(" ")}
                            />
                        </svg>
                        {chart.ticks.map((t) => (
                            <span key={t.value} className={styles.tick} style={{top: `${t.y}%`}}>
                                {formatNumber(t.value)}
                            </span>
                        ))}
                        {chart.thresholds.map((t) => (
                            <span
                                key={t.name}
                                className={styles.thresholdLabel}
                                style={{top: `${t.y}%`}}
                            >
                                {STATUS_LABELS[t.name]}: {t.valueCm} cm
                            </span>
                        ))}
                        {active && (
                            <>
                                <span
                                    className={styles.dot}
                                    style={{left: `${active.x}%`, top: `${active.y}%`}}
                                />
                                <span
                                    className={styles.tooltip}
                                    style={{
                                        left: `${active.x}%`,
                                        transform: `translateX(-${active.x}%)`,
                                    }}
                                >
                                    {formatTime(active.time)}: {formatNumber(active.levelCm)} cm
                                </span>
                            </>
                        )}
                    </div>
                    <div className={styles.times}>
                        {chart.timeLabels.map((time, i) => (
                            <span key={i}>{formatTime(time).split(" u ")[days === 1 ? 1 : 0]}</span>
                        ))}
                    </div>
                </div>
            )}
        </section>
    );
};
