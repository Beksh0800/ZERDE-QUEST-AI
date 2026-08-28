import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { AuthProvider } from "@/context/AuthContext";
import { t } from "@/lib/i18n/kk";
import "./globals.css";

/**
 * Inter — единственный шрифт проекта.
 * Обязателен субсет cyrillic-ext: казахские ә ғ қ ң ө ұ ү һ лежат именно там,
 * без него браузер подменяет их системным шрифтом и буквы «прыгают».
 */
const inter = Inter({
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: t.brand.name,
  description: t.brand.subtitle,
};

export const viewport: Viewport = {
  themeColor: "#4F5BD5",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="kk" className={inter.variable}>
      <body suppressHydrationWarning>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
