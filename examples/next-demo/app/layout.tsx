import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "react-let-it-snow — snow that piles up on your UI",
  description: "A Christmas snow effect for React and Next.js. Snow falls, piles up on your cards, blows in the wind and melts.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
