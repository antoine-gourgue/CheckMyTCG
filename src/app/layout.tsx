import { Inter, Orbitron } from "next/font/google";

import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { QueryProvider } from "@/components/providers/query-provider";
import { ThemeProvider } from "@/components/providers/theme-provider";

import { APP_NAME } from "@/lib/constants";

import type { Metadata } from "next";

import "./globals.css";

const sans = Inter({ variable: "--font-sans-app", subsets: ["latin"] });
const display = Orbitron({ variable: "--font-display-app", subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: APP_NAME,
    template: `%s · ${APP_NAME}`,
  },
  description:
    "Browse every Pokémon TCG card and sealed product across FR, EN and JA, with live price comparison from Cardmarket, TCGPlayer, eBay and Vinted.",
  applicationName: APP_NAME,
  keywords: ["Pokemon", "TCG", "cards", "Cardmarket", "eBay", "Vinted", "sealed", "collector"],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" suppressHydrationWarning className={`${sans.variable} ${display.variable}`}>
      <body className="bg-background text-foreground flex min-h-screen flex-col antialiased">
        <ThemeProvider>
          <QueryProvider>
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
