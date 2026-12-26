import styles from "./intro.module.css";

interface Props {
  stationCount: number;
}

export const Intro = ({ stationCount }: Props) => {
  return (
    <div className={styles.intro}>
      <h1>Vodostaj Vrbasa</h1>
      <p>
        Trenutno stanje na {stationCount} mjernih stanica, poredanih niz rijeku od Gornjeg
        Vakufa do Razboja.
      </p>
    </div>
  );
};
