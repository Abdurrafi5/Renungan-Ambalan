import "@fontsource-variable/plus-jakarta-sans";
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Renungan Ambalan — Setiap Suara Punya Arti",
    template: "%s · Renungan Ambalan",
  },
  description:
    "Ruang yang aman dan nyaman untuk menyampaikan aspirasi, masukan, evaluasi, keluh kesah, dan apresiasi demi Ambalan yang lebih baik.",
  applicationName: "Renungan Ambalan",
  referrer: "strict-origin-when-cross-origin",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
