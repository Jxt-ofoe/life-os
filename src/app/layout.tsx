import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "LifeOS — Your Personal Operating System",
    template: "%s | LifeOS",
  },
  description:
    "A high-performance tracker for your academics and gym routines. Own your progress.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="bg-neutral-950 text-white antialiased font-sans">
        {children}
      </body>
    </html>
  );
}
