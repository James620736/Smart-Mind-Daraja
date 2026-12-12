
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Smart Mind | M-Pesa API Integration",
  description: "Simplify your M-Pesa Daraja API integration."
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
