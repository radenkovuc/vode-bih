import {notFound} from "next/navigation";
import {Suspense} from "react";
import {findStation} from "@/commons/station-list";
import {StationDetails} from "@/components/station-details/station-details";
import {StationHeading} from "@/components/station-heading/station-heading";

interface Props {
    params: Promise<{slug: string}>;
}

export const StationContent = async ({params}: Props) => {
    const {slug} = await params;
    const station = await findStation(slug);
    if (!station) notFound();

    return (
        <>
            <StationHeading name={station.name} />
            <Suspense fallback={<p>Učitavanje mjerenja…</p>}>
                <StationDetails stationId={station.id} />
            </Suspense>
        </>
    );
};
