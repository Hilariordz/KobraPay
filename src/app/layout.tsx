import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "KobraPay",
  description: "Terminal de cobro CoDi",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
