import "./globals.css";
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
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
