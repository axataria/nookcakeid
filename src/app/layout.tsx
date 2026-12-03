import type { Metadata } from "next";
import { Caveat, Manrope, Nunito, Space_Mono } from "next/font/google";
import "./globals.css";

const nunito = Nunito({
  subsets: ["latin"],
  variable: "--font-nunito",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-space-mono",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  variable: "--font-caveat",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
  title: "nook & cake. — your sweetest little escape.",
  description:
    "Basque cheesecake dan brownies dari dapur kecil nook & cake. Pilih bento, slice, atau whole cake dan minta konfirmasi tanggal pesanan.",
  icons: { icon: "/icon.svg", apple: "/icon.png" },
  openGraph: {
    title: "nook & cake. — your sweetest little escape.",
    description: "Basque cheesecake dari dapur kecil. Dibuat sesuai pesanan.",
    type: "website",
    locale: "id_ID",
    images: [{ url: "/social.png", width: 1200, height: 630, alt: "nook & cake. — Basque cheesecake" }],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="id"
      className={`${nunito.variable} ${manrope.variable} ${spaceMono.variable} ${caveat.variable}`}
    >
      <body className="antialiased min-h-screen">{children}</body>
    </html>
  );
}
