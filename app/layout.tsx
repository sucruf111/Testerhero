import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";
import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: {
    default: "TesterHero: Überraschungspakete, 100 % kostenlos",
    template: "%s · TesterHero",
  },
  description:
    "Kostenlos eintragen, Adresse hinterlegen und mit etwas Glück ein Überraschungspaket bekommen. Was drin ist, darfst du behalten.",
  applicationName: "TesterHero",
  openGraph: {
    type: "website",
    locale: "de_DE",
    siteName: "TesterHero",
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
