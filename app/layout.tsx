import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";

/* Fonts are self-hosted by next/font at build time — zero layout shift,
 * zero external requests, instant first paint. */
const display = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});
const body = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});
const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Lattis AI — Run Large LLMs Locally. Zero Server Costs. 100% Privacy.",
  description:
    "Local-first AI quantization engine powered by the proprietary DLIM algorithm. Run large language models fully air-gapped on your own hardware — no cloud, no per-token fees, enterprise-grade privacy.",
  keywords: [
    "local LLM",
    "air-gapped AI",
    "quantization",
    "on-premise AI",
    "DLIM",
    "Lattis AI",
  ],
  openGraph: {
    title: "Lattis AI — Local-first LLM inference",
    description:
      "Run large LLMs entirely on local hardware. Zero server costs. 100% privacy.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0B0F19",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} ${mono.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
