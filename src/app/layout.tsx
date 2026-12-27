import type {Metadata} from "next";
import {Archivo} from "next/font/google";
import "./globals.css";

const archivo = Archivo({subsets: ["latin", "latin-ext"], axes: ["wdth"]});

export const metadata: Metadata = {
    title: "Vodostaj Vrbasa | Vode BiH",
    description:
        "Trenutni vodostaj Vrbasa na 8 mjernih stanica, sa trendom i promjenom u posljednja 24 sata.",
};

const RootLayout = ({children}: LayoutProps<"/">) => {
    return (
        <html lang="bs" className={archivo.className}>
            <body>{children}</body>
        </html>
    );
};

export default RootLayout;
