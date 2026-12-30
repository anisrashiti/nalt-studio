import type { Metadata, Viewport } from "next";
import { Archivo, JetBrains_Mono } from "next/font/google";
import { search, site } from "@/content/site";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], weight: ["400", "500", "800"], variable: "--font-archivo" });
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500"],
  variable: "--font-jetbrains-mono",
  preload: false,
});

/** Runs before first paint, so tall scroll sections never change height later. */
const motionScript = `if(!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.dataset.motion=""`;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${search.title} | ${site.name}`, template: `%s | ${site.name}` },
  description: search.description,
  openGraph: { type: "website", siteName: site.name, locale: "en", url: "/" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { colorScheme: "dark" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${archivo.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
