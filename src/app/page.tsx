import {Intro} from "@/components/intro/intro";
import {Overview} from "@/components/overview/overview";
import {RefreshButton} from "@/components/refresh-button/refresh-button";
import styles from "./page.module.css";

const Home = () => {
    return (
        <main className={styles.page}>
            <Intro />
            <RefreshButton />
            <Overview />
        </main>
    );
};

export default Home;
