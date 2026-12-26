import type { Metadata } from "next";
import { Suspense } from "react";
import { fetchStationList, findStation } from "@/commons/station-list";
import { StationContent } from "@/components/station-content/station-content";
import styles from "../../page.module.css";

export const generateStaticParams = async () => {
  const stations = await fetchStationList();
  return stations.map(({ slug }) => ({ slug }));
};

export const generateMetadata = async ({
  params,
}: PageProps<"/stations/[slug]">): Promise<Metadata> => {
  const { slug } = await params;
  const station = await findStation(slug);
  return { title: station && `Vodostaj Vrbasa: ${station.name} | Vode BiH` };
};

const StationPage = ({ params }: PageProps<"/stations/[slug]">) => {
  return (
    <main className={styles.page}>
      <Suspense fallback={<p>Učitavanje stanice…</p>}>
        <StationContent params={params} />
      </Suspense>
    </main>
  );
};

export default StationPage;
