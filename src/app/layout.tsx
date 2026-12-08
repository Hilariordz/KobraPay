import "./globals.css";
import { initializeTheme } from "@/lib/theme";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "KobraPay",
  description: "Terminal de cobro CoDi",
  icons: {
    icon: { url: "/icon.png?v=5a3010b7", type: "image/png", sizes: "64x64" },
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" suppressHydrationWarning className="scheme-light dark:scheme-dark">
      <head><script dangerouslySetInnerHTML={{ __html: initializeTheme }} /></head>
      <body className="bg-white text-[#102820] dark:bg-[#101c19] dark:text-[#eef6f2]">{children}</body>
    </html>
  );
}
