import type { Metadata } from "next";
import { Cormorant_Garamond, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Sri Hari Photography — Fine-Art Photography & Visual Storytelling",
    template: "%s | Sri Hari Photography",
  },
  description:
    "A curated fine-art photography portfolio, wildlife journal, and visual storytelling platform.",
  openGraph: {
    type: "website",
    title: "Sri Hari Photography — Fine-Art Photography & Visual Storytelling",
    description:
      "A curated fine-art photography portfolio, wildlife journal, and visual storytelling platform.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${inter.variable} ${jetbrains.variable} dark h-full`}
    >
      <body className="min-h-full bg-[#080808] text-white antialiased flex flex-col">
        {children}
      </body>
    </html>
  );
}
