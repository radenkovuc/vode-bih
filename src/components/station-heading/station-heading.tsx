import Link from "next/link";
import styles from "./station-heading.module.css";

interface Props {
    name: string;
}

export const StationHeading = ({name}: Props) => {
    return (
        <header className={styles.heading}>
            <Link href="/">← Sve stanice</Link>
            <h1>Vodostaj Vrbasa: {name}</h1>
        </header>
    );
};
