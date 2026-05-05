import type { Metadata } from "next";
import "./globals.css";
import { BackgroundLayer } from "@/components/BackgroundLayer";

export const metadata: Metadata = {
  title: "QETCI · Quantum Opportunities",
  description:
    "Curated quantum jobs, events, and resources — one navigation surface for the global quantum ecosystem.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen text-brand-ink">
        <BackgroundLayer />
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}
