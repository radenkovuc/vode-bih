import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { STATIONS } from "@/commons/stations";
import { StationDetails } from "@/components/station-details/station-details";
import { StationHeading } from "@/components/station-heading/station-heading";
import styles from "../../page.module.css";

export const generateStaticParams = () => STATIONS.map(({ slug }) => ({ slug }));

export const generateMetadata = async ({
  params,
}: PageProps<"/stations/[slug]">): Promise<Metadata> => {
  const { slug } = await params;
  const station = STATIONS.find((s) => s.slug === slug);
  return { title: station && `Vodostaj Vrbasa: ${station.name} | Vode BiH` };
};

const StationPage = async ({ params }: PageProps<"/stations/[slug]">) => {
  const { slug } = await params;
  const station = STATIONS.find((s) => s.slug === slug);
  if (!station) notFound();

  return (
    <main className={styles.page}>
      <StationHeading name={station.name} />
      <Suspense fallback={<p>Učitavanje mjerenja…</p>}>
        <StationDetails slug={slug} />
      </Suspense>
    </main>
  );
};

export default StationPage;
