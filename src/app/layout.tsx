import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL ?? "http://localhost:3000"),
  title: { default: "CAR7 Veículos | Carros novos e seminovos em Sete Lagoas", template: "%s | CAR7 Veículos" },
  description:
    "CAR7 Veículos: compra, venda e troca de carros novos e seminovos em Sete Lagoas/MG. Financiamento e avaliação do seu usado na troca.",
  openGraph: { type: "website", locale: "pt_BR", siteName: "CAR7 Veículos" },
};

export const viewport: Viewport = { themeColor: "#0e0e0e" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}
