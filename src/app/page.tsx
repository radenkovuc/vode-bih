import { STATIONS } from "@/commons/stations";
import { Intro } from "@/components/intro/intro";
import { Overview } from "@/components/overview/overview";
import styles from "./page.module.css";

const Home = () => {
  return (
    <main className={styles.page}>
      <Intro stationCount={STATIONS.length} />
      <Overview />
    </main>
  );
};

export default Home;
