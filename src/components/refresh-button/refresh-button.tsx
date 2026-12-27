"use client";

import {useActionState} from "react";
import {refreshData} from "@/commons/refresh";
import styles from "./refresh-button.module.css";

export const RefreshButton = () => {
    const [message, refresh, isPending] = useActionState(() => refreshData(), null);

    return (
        <form action={refresh} className={styles.refresh}>
            <button type="submit" disabled={isPending}>
                {isPending ? "Osvježavanje…" : "Osvježi podatke"}
            </button>
            <span role="status">{!isPending && message}</span>
        </form>
    );
};
