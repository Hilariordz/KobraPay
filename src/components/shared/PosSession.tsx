"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/clients/supabase";

const UserContext = createContext<User | null>(null);

export function usePosUser() {
  return useContext(UserContext);
}

export function PosSessionStatus() {
  return (
    <p role="status" className="grid min-h-[75svh] place-items-center">
      {supabase ? "Verificando sesión…" : "El servicio de acceso no está configurado."}
    </p>
  );
}

export function PosSession({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    if (!supabase) return;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (!session) window.location.replace("/login");
    });

    // Keep private screens out of the browser's back/forward snapshot.
    function onPageHide(event: PageTransitionEvent) {
      if (event.persisted) flushSync(() => setUser(null));
    }
    function onPageShow(event: PageTransitionEvent) {
      if (event.persisted) window.location.reload();
    }
    window.addEventListener("pagehide", onPageHide);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      subscription.unsubscribe();
      window.removeEventListener("pagehide", onPageHide);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, []);

  return <UserContext.Provider key={user?.id ?? "signed-out"} value={user}>{children}</UserContext.Provider>;
}
