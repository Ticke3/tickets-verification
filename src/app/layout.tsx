import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Vérification Ticket de Recharge",
  description: "Vérifiez vos tickets Transcash et PCS",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
