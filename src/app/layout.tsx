import type { Metadata } from "next";
import { Inter, Noto_Naskh_Arabic } from "next/font/google";
import "./globals.css";
import { ProgressProvider } from "@/context/ProgressContext";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const notoNaskhArabic = Noto_Naskh_Arabic({
  variable: "--font-noto-naskh-arabic",
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Lisan · Pembelajaran Bahasa Arab Mandiri (A1–B2)",
  description:
    "Aplikasi belajar Bahasa Arab Fusha mandiri (self-paced) bergaya editorial dengan 4 maharah lengkap: Istima', Kalam, Qira'ah, dan Kitabah.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${inter.variable} ${notoNaskhArabic.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#fcfaf5] text-[#1f2421] selection:bg-[#eaf3ee] selection:text-[#122e22]">
        <ProgressProvider>{children}</ProgressProvider>
      </body>
    </html>
  );
}
