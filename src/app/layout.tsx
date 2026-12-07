import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "KobraPay",
  description: "Terminal de cobro CoDi",
  icons: {
    icon: "/icon.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
