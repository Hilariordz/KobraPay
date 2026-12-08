"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { QrCode, ReceiptText, UserRound } from "lucide-react";
import type { ReactNode } from "react";

const tabs = [
  { href: "/pos", label: "Cobrar", icon: QrCode },
  { href: "/pos/movimientos", label: "Movimientos", icon: ReceiptText },
  { href: "/pos/perfil", label: "Perfil", icon: UserRound },
];

export default function PosLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-svh bg-[#f6f8f7] pb-[calc(5rem+env(safe-area-inset-bottom))] text-[#102820]">
      <header className="bg-[#00664d] px-5 py-4 text-white">
        <p className="mx-auto max-w-md text-xl font-extrabold tracking-tight">KobraPay</p>
      </header>
      <main className="mx-auto max-w-md px-5 py-8">{children}</main>
      <nav aria-label="Punto de venta" className="fixed inset-x-0 bottom-0 z-10 border-t border-[#dce5df] bg-white pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto flex max-w-md">
          {tabs.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className="flex flex-1 flex-col items-center gap-1 border-t-2 border-transparent py-2 text-sm text-[#547064] aria-[current=page]:border-[#00664d] aria-[current=page]:font-bold aria-[current=page]:text-[#00664d]"
            >
              <Icon size={21} aria-hidden="true" />
              {label}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
