import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CamDesign — Concepteur de vision industrielle Cognex",
  description:
    "Outil de conception de systèmes de vision industrielle : caméras Cognex, objectifs, bagues C-Mount, champ de vue et résolution µm/px.",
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
