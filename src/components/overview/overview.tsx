import {Suspense} from "react";
import {OverviewContent} from "@/components/overview-content/overview-content";
import styles from "./overview.module.css";

export const Overview = () => {
    return (
        <Suspense fallback={<p className={styles.loading}>Učitavanje mjerenja…</p>}>
            <OverviewContent />
        </Suspense>
    );
};
