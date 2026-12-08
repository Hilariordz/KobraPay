"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Blobatar } from "@blobatar/react";
import { ChevronRight, KeyRound, LogOut, ReceiptText } from "lucide-react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/clients/supabase";

export default function PerfilPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!supabase) return;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (!session) router.replace("/login");
    });
    return () => subscription.unsubscribe();
  }, [router]);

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

  const businessName: unknown = user?.user_metadata?.business_name;
  const name = typeof businessName === "string" ? businessName.trim() : "";

  return (
    <section aria-labelledby="perfil-title">
      <h1 id="perfil-title" className="mb-6 text-center text-2xl font-bold tracking-tight">Perfil</h1>
      {user ? (
        <div className="space-y-5">
          <header className="flex items-center gap-4 rounded-2xl border border-[#dce5df] bg-white px-4 py-5">
            <Blobatar name={user.id} size={56} background={false} alt="" className="size-14 shrink-0 rounded-full bg-[#e4f3eb]" />
            <div className="min-w-0">
              <h2 className="text-xl font-bold tracking-tight [overflow-wrap:anywhere]">{name || "Mi negocio"}</h2>
              <p className="mt-1 text-sm text-[#547064] [overflow-wrap:anywhere]">{user.email || "Correo sin registrar"}</p>
            </div>
          </header>

          <ul className="divide-y divide-[#dce5df] rounded-2xl border border-[#dce5df] bg-white">
            {[
              { href: "/pos/movimientos", label: "Ver movimientos", icon: ReceiptText },
              { href: "/forgot-password", label: "Recuperar contraseña", icon: KeyRound },
            ].map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <Link className="flex min-h-14 items-center gap-3 rounded-xl px-4 py-3 hover:bg-[#f6f8f7] focus-visible:outline-[#00664d]" href={href}>
                  <Icon size={20} aria-hidden="true" className="text-[#00664d]" />
                  {label}
                  <ChevronRight size={18} aria-hidden="true" className="ml-auto text-[#547064]" />
                </Link>
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="flex min-h-14 w-full items-center gap-3 rounded-2xl border border-[#dce5df] bg-white px-4 py-3 font-semibold text-[#00664d] hover:bg-[#f6f8f7] focus-visible:outline-[#00664d] disabled:opacity-60"
          >
            <LogOut size={20} aria-hidden="true" />
            {signingOut ? "Cerrando sesión…" : "Cerrar sesión"}
          </button>
          {error && <p role="alert">{error}</p>}
        </div>
      ) : (
        <p role="status">{supabase ? "Verificando sesión…" : "El servicio de acceso no está configurado."}</p>
      )}
    </section>
  );
}
