import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "客製化模板電商網站",
  description: "探索由共用版型與店家設定打造的品牌網站。",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-Hant" data-scroll-behavior="smooth"><body>{children}</body></html>;
}
