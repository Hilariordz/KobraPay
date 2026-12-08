"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/clients/supabase";
import { watchPosInactivity } from "@/lib/pos-inactivity";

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
    const auth = supabase?.auth;
    if (!auth) return;
    let watching: string | undefined;
    let stopWatching: (() => void) | undefined;
    let expired = false;

    const { data: { subscription } } = auth.onAuthStateChange((_event, session) => {
      if (!session) {
        setUser(null);
        window.location.replace("/login");
        return;
      }
      if (expired) return;
      const identity = JSON.stringify([session.user.id, session.user.last_sign_in_at]);
      if (watching !== identity) {
        stopWatching?.();
        watching = identity;
        stopWatching = watchPosInactivity(session.user.id, session.user.last_sign_in_at, () => {
          expired = true;
          setUser(null);
          // Start sign-out after the auth callback releases its lock.
          window.setTimeout(() => {
            void auth.signOut({ scope: "local" }).finally(() => window.location.replace("/login"));
          }, 0);
        });
      }
      if (!expired) setUser(session.user);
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
      stopWatching?.();
      subscription.unsubscribe();
      window.removeEventListener("pagehide", onPageHide);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, []);

  return <UserContext.Provider key={user?.id ?? "signed-out"} value={user}>{children}</UserContext.Provider>;
}
