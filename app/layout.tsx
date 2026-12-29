import type { Metadata } from "next";
import "@fontsource/anton/latin-400.css";
import "@fontsource-variable/dm-sans";
import "./globals.css";

export const metadata: Metadata = {
  title: "Muhammed Mubaris — Full Stack Developer",
  description:
    "Explore my web and mobile projects for businesses in Mauritius and the UAE. Based in Quatre Bornes, Mauritius.",
  alternates: { canonical: "https://mubaris28.github.io/mubaris/" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
