"use client";

import { useState } from "react";
import Link from "next/link";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { Blobatar } from "@blobatar/react";
import { ChevronRight, KeyRound, LogOut, ReceiptText } from "lucide-react";
import { supabase } from "@/clients/supabase";
import { PosSessionStatus, usePosUser } from "@/components/shared/PosSession";

export default function ProfilePage() {
  const user = usePosUser();
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState("");

  if (!user) return <PosSessionStatus />;

  async function handleSignOut() {
    if (!supabase || signingOut) return;
    setSigningOut(true);
    setError("");
    try {
      const { error } = await supabase.auth.signOut({ scope: "local" });
      if (error) throw error;
    } catch {
      setError("No se pudo cerrar la sesión. Inténtalo de nuevo.");
      setSigningOut(false);
    }
  }

  const businessName: unknown = user.user_metadata?.business_name;
  const name = typeof businessName === "string" ? businessName.trim() : "";

  return (
    <section aria-labelledby="profile-title">
      <h1 id="profile-title" className="mb-6 text-center text-2xl font-bold tracking-tight">Perfil</h1>
        <div className="space-y-5">
          <header className="flex items-center gap-4 rounded-2xl border border-[#dce5df] dark:border-[#395046] bg-white dark:bg-[#192a24] px-4 py-5">
            <Blobatar name={user.id} size={56} background={false} alt="" className="size-14 shrink-0 rounded-full bg-[#e4f3eb] dark:bg-[#264637]" />
            <div className="min-w-0">
              <h2 className="text-xl font-bold tracking-tight [overflow-wrap:anywhere]">{name || "Mi negocio"}</h2>
              <p className="mt-1 text-sm text-[#547064] dark:text-[#b5c9bf] [overflow-wrap:anywhere]">{user.email || "Correo sin registrar"}</p>
            </div>
          </header>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#dce5df] dark:border-[#395046] bg-white dark:bg-[#192a24] px-4 py-3">
            <span className="font-semibold">Apariencia</span>
            <ThemeToggle />
          </div>

          <ul className="divide-y divide-[#dce5df] dark:divide-[#395046] rounded-2xl border border-[#dce5df] dark:border-[#395046] bg-white dark:bg-[#192a24]">
            {[
              { href: "/pos/transactions", label: "Ver movimientos", icon: ReceiptText },
              { href: "/forgot-password", label: "Recuperar contraseña", icon: KeyRound },
            ].map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <Link className="flex min-h-14 items-center gap-3 rounded-xl px-4 py-3 hover:bg-[#f6f8f7] dark:hover:bg-[#233d31] focus-visible:outline-[#00664d] dark:focus-visible:outline-[#9be7b7]" href={href}>
                  <Icon size={20} aria-hidden="true" className="text-[#00664d] dark:text-[#9be7b7]" />
                  {label}
                  <ChevronRight size={18} aria-hidden="true" className="ml-auto text-[#547064] dark:text-[#b5c9bf]" />
                </Link>
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="flex min-h-14 w-full items-center gap-3 rounded-2xl border border-[#dce5df] dark:border-[#395046] bg-white dark:bg-[#192a24] px-4 py-3 font-semibold text-[#00664d] dark:text-[#9be7b7] hover:bg-[#f6f8f7] dark:hover:bg-[#233d31] focus-visible:outline-[#00664d] dark:focus-visible:outline-[#9be7b7] disabled:opacity-60"
          >
            <LogOut size={20} aria-hidden="true" />
            {signingOut ? "Cerrando sesión…" : "Cerrar sesión"}
          </button>
          {error && <p role="alert">{error}</p>}
        </div>
    </section>
  );
}
