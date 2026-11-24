import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Dynalimb Technologies | 3D-designed prosthetics & orthotics, made in Nigeria",
  description:
    "Assessment, 3D design, fitting and rehabilitation, all in one place and closer to home.",
};

export const viewport: Viewport = {
  themeColor: "#19cbd4",
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className={manrope.variable} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
