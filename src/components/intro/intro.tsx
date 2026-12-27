import {Suspense} from "react";
import {StationCount} from "@/components/station-count/station-count";
import styles from "./intro.module.css";

export const Intro = () => {
    return (
        <div className={styles.intro}>
            <h1>Vodostaj Vrbasa</h1>
            <p>
                Trenutno stanje na{" "}
                <Suspense fallback="…">
                    <StationCount />
                </Suspense>{" "}
                mjernih stanica, poredanih niz rijeku od Gornjeg Vakufa do Razboja.
            </p>
        </div>
    );
};
