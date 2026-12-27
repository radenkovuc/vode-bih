import type {Measurement} from "./stations";

export const TRENDS = {
    raste: {symbol: "▲", text: "u porastu"},
    pada: {symbol: "▼", text: "u padu"},
    stabilan: {symbol: "▬", text: "stabilan"},
};

export const THRESHOLD_LABELS: Record<string, string> = {
    "pripremno stanje": "pripremnog stanja",
    "redovne mjere": "redovnih mjera",
    "izvanredne mjere": "vanrednih mjera",
    "izvanredno stanje": "vanrednog stanja",
};

export const STATUS_LABELS: Record<string, string> = {
    "pripremno stanje": "Pripremno stanje",
    "redovne mjere": "Redovne mjere",
    "izvanredne mjere": "Vanredne mjere",
    "izvanredno stanje": "Vanredno stanje",
};

export const getWarning = (m: Measurement | null) =>
    m?.status && m.status !== "redovno stanje" ? (STATUS_LABELS[m.status] ?? m.status) : null;
