import type { Metadata } from "next";
import { IBM_Plex_Mono, Inter, Rasa, Tiny5 } from "next/font/google";

import { MsnContact } from "@/components/MsnContact";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const tiny5 = Tiny5({
  variable: "--font-tiny5",
  subsets: ["latin"],
  weight: "400",
});

const plex = IBM_Plex_Mono({
  variable: "--font-plex",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  style: ["normal", "italic"],
});

const rasa = Rasa({
  variable: "--font-rasa-src",
  subsets: ["latin"],
  weight: ["500"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://yanalibina.com"),
  title: "Yana Libina — Product Designer",
  description:
    "I turn technical systems into simple, useful experiences. I use AI to accelerate my process while keeping human insight at the core, understanding users, solving real problems, and building scalable design systems.",
  openGraph: {
    title: "Yana Libina — Product Designer",
    description:
      "I turn technical systems into simple, useful experiences. I use AI to accelerate my process while keeping human insight at the core, understanding users, solving real problems, and building scalable design systems.",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${tiny5.variable} ${plex.variable} ${rasa.variable} h-full antialiased`}
    >
      <body className="flex min-h-full min-w-0 flex-col overflow-x-clip">
        {children}
        <MsnContact />
        <div className="page-grain" aria-hidden />
      </body>
    </html>
  );
}
