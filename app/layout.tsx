import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "نَسَق | كل شيء رقمي في مكان واحد",
  description: "منصة نَسَق للمنتجات والقوالب والخدمات الرقمية.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
