import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Happy Birthday Khushi ❤️",
  description: "A premium, magical, romantic birthday experience celebrating the most wonderful law student and the brightest smile in my world.",
  keywords: ["Khushi", "Happy Birthday", "Birthday Celebration", "Law Student"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans select-none">{children}</body>
    </html>
  );
}

