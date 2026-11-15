import type { Metadata, Viewport } from "next";
import { Archivo, JetBrains_Mono } from "next/font/google";
import { site } from "@/lib/site";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-archivo",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

/**
 * Runs before first paint. Shows the intro overlay only on the first visit
 * of a session and never under reduced motion, so there is no flash.
 */
const introScript = `try{if(!sessionStorage.getItem("nalt-intro")&&!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.setAttribute("data-intro","")}catch(e){}`;

const description =
  "We design and build websites, stores and software for companies with somewhere to go. One small team, strategy to code.";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: "NALT Studio · Software studio in Prishtina",
  description,
  openGraph: {
    title: "NALT Studio · Software studio in Prishtina",
    description,
    url: site.url,
    siteName: site.name,
    locale: "en",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0a09",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
        {children}
      </body>
    </html>
  );
}
