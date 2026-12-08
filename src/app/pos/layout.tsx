"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import { PosSession } from "@/components/shared/PosSession";

export default function PosLayout({ children }: { children: ReactNode }) {
  const isHome = usePathname() === "/pos";

  return (
    <PosSession>
      <div className="min-h-svh bg-[#f6f8f7] dark:bg-[#101c19] pb-[max(1.5rem,env(safe-area-inset-bottom))] text-[#102820] dark:text-[#eef6f2]">
        {!isHome && (
          <header className="bg-[#00664d] px-5 py-2 text-white">
            <div className="mx-auto max-w-md">
              <Link
                href="/pos"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 font-semibold hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                <ArrowLeft size={20} aria-hidden="true" />
                Volver al inicio
              </Link>
            </div>
          </header>
        )}
        <main className={isHome ? "" : "mx-auto max-w-md px-5 py-8"}>{children}</main>
      </div>
    </PosSession>
  );
}
