import type { Metadata } from "next";
import { Instrument_Serif, Manrope, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { BackendWarmup } from "@/components/landing/BackendWarmup";

const displayFont = Instrument_Serif({
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-display",
  subsets: ["latin"],
});

const uiFont = Manrope({
  variable: "--font-ui",
  subsets: ["latin"],
});

const monoFont = IBM_Plex_Mono({
  weight: "400",
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "DevBoard: Real-time collaboration for dev teams",
  description:
    "A real-time Kanban workspace for small development teams. Teammates see task changes instantly, with no refresh.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${displayFont.variable} ${uiFont.variable} ${monoFont.variable} antialiased`}
      >
        <BackendWarmup />
        {children}
      </body>
    </html>
  );
}
