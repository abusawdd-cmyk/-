import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "نَسَق | كل شيء رقمي، في مكان واحد", description: "متجر نَسَق للمنتجات والخدمات الرقمية", icons: { icon: "/nasaq-logo.png" } };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="ar" dir="rtl"><body>{children}</body></html>; }
