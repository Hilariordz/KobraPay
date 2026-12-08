"use client";

import Link from "next/link";
import { ListFilter, QrCode, RefreshCw, ScanLine, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/clients/supabase";
import { OrderHistory } from "@/components/pos/OrderHistory";
import { EmeraldBackdrop } from "@/components/shared/EmeraldBackdrop";
import { PosSessionStatus, usePosUser } from "@/components/shared/PosSession";

const money = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" });
const actions = [
  { href: "/pos/checkout", label: "Cobrar", icon: QrCode },
  { href: "/pos/transactions", label: "Movimientos", icon: ListFilter },
];
const circle = "grid size-12 place-items-center rounded-full bg-white/15 ring-1 ring-white/25 transition-colors group-hover:bg-white/25";

async function paidToday(ownerId: string, signal: AbortSignal) {
  if (!supabase) throw new Error("Supabase is unavailable");
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  const pageSize = 250;
  let afterId = "";
  let cents = 0;
  while (true) {
    let query = supabase.from("orders").select("id, amount")
      .eq("owner_id", ownerId).eq("status", "PAGADA")
      .gte("paid_at", start.toISOString()).lt("paid_at", end.toISOString())
      .order("id").limit(pageSize);
    if (afterId) query = query.gt("id", afterId);
    const { data, error } = await query.abortSignal(signal);
    if (error) throw error;
    for (const order of data) cents += Math.round(Number(order.amount) * 100);
    if (data.length < pageSize) return cents / 100;
    afterId = data[data.length - 1].id;
  }
}

export default function PosPage() {
  const user = usePosUser();
  return user ? <BusinessHome ownerId={user.id} /> : <PosSessionStatus />;
}

function BusinessHome({ ownerId }: { ownerId: string }) {
  const [revision, setRevision] = useState(0);
  const [total, setTotal] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);

  function refresh() {
    setFailed(false);
    setTotal(null);
    setRevision(value => value + 1);
  }

  useEffect(() => {
    const controller = new AbortController();
    paidToday(ownerId, controller.signal).then(amount => {
      if (!controller.signal.aborted) setTotal(amount);
    }).catch(() => {
      if (!controller.signal.aborted) setFailed(true);
    });
    const midnight = new Date();
    midnight.setHours(24, 0, 0, 0);
    const timer = window.setTimeout(refresh, midnight.getTime() - Date.now());
    window.addEventListener("focus", refresh);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
      window.removeEventListener("focus", refresh);
    };
  }, [ownerId, revision]);

  return (
    <>
      <section aria-labelledby="daily-total" className="relative isolate px-5 pt-5 pb-14 text-white sm:px-8 sm:pb-16">
        <EmeraldBackdrop />
        <header className="mx-auto flex max-w-3xl items-center justify-between">
          <span className="flex items-center gap-2 text-xl font-extrabold tracking-tight">
            <ScanLine aria-hidden="true" className="text-[#a4f68c]" /> KobraPay
          </span>
          <Link href="/pos/profile" aria-label="Abrir mi perfil" className="grid size-11 place-items-center rounded-full border border-white/25 bg-white/15 hover:bg-white/25">
            <UserRound size={20} aria-hidden="true" />
          </Link>
        </header>
        <div className="mx-auto py-10 text-center sm:py-14">
          <h1 id="daily-total" className="font-medium text-white/90">Cobrado hoy · MXN</h1>
          <p aria-live="polite" className="my-2 text-[clamp(2rem,10vw,4.5rem)] leading-tight font-bold tracking-tight tabular-nums">
            {total === null ? "—" : money.format(total)}
          </p>
          {failed && <p role="alert" className="text-sm">No se pudo cargar el total. Toca Actualizar.</p>}
          {total === null && !failed && <span role="status" className="sr-only">Cargando total</span>}
        </div>
        <div className="mx-auto flex max-w-sm justify-evenly">
          {actions.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} className="group flex flex-col items-center gap-2 rounded-lg px-1 text-sm font-medium">
              <span className={href === "/pos/checkout" ? "grid size-12 place-items-center rounded-full bg-[#a4f68c] text-[#073e30] group-hover:bg-white" : circle}>
                <Icon size={22} aria-hidden="true" />
              </span>{label}
            </Link>
          ))}
          <button type="button" onClick={refresh} className="group flex flex-col items-center gap-2 rounded-lg px-1 text-sm font-medium">
            <span className={circle}><RefreshCw size={20} aria-hidden="true" /></span>Actualizar
          </button>
        </div>
      </section>
      <section aria-labelledby="recent-title" className="relative mx-auto -mt-6 w-[calc(100%-2rem)] max-w-2xl rounded-3xl bg-white dark:bg-[#192a24] p-5 shadow-[0_8px_32px_#063a320d] sm:p-7">
        <h2 id="recent-title" className="mb-4 text-xl font-bold tracking-tight">Últimos movimientos</h2>
        <OrderHistory key={revision} ownerId={ownerId} preview />
      </section>
    </>
  );
}
