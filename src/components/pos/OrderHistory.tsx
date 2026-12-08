"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/clients/supabase";
import type { OrderRecord } from "@/types/order.types";

type Movement = Pick<OrderRecord, "id" | "folio" | "amount" | "concept" | "status" | "pey_reference" | "created_at">;

const money = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" });
const dateTime = new Intl.DateTimeFormat("es-MX", { dateStyle: "medium", timeStyle: "short" });

function paymentStatus(order: Movement) {
  switch (order.status) {
    case "PAGADA": return "Pagado";
    case "EXPIRADA": return "Expirado";
    case "PENDIENTE": return order.pey_reference ? "Esperando pago" : "QR no generado";
  }
}

export function OrderHistory({ ownerId, preview = false }: { ownerId: string; preview?: boolean }) {
  const pageSize = preview ? 3 : 25;
  const [page, setPage] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ rows: Movement[]; hasMore: boolean } | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      if (!supabase) return;
      try {
        const start = page * pageSize;
        const { data, error } = await supabase.from("orders")
          .select("id, folio, amount, concept, status, pey_reference, created_at")
          .eq("owner_id", ownerId)
          .order("created_at", { ascending: false })
          .order("id", { ascending: false })
          .range(start, start + pageSize)
          .abortSignal(controller.signal);
        if (controller.signal.aborted) return;
        if (error) throw error;
        setResult({ rows: data.slice(0, pageSize), hasMore: data.length > pageSize });
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }
    void load();
    return () => controller.abort();
  }, [ownerId, page, pageSize, attempt]);

  function goToPage(next: number) {
    setResult(null);
    setPage(next);
  }

  if (failed) {
    return (
      <div role="status">
        <p>No se pudieron cargar tus movimientos.</p>
        <button className="mt-3 font-semibold text-[#00664d] dark:text-[#9be7b7] underline" onClick={() => {
          setFailed(false);
          setAttempt(attempt + 1);
        }}>Reintentar</button>
      </div>
    );
  }
  if (!result) return <p role="status">Cargando movimientos…</p>;

  return (
    <>
      {result.rows.length === 0 ? (
        <p className="rounded-2xl border border-[#dce5df] dark:border-[#395046] bg-white dark:bg-[#192a24] p-5">
          {page === 0 ? "Aún no tienes movimientos." : "No hay más movimientos."}
        </p>
      ) : (
        <ul className="divide-y divide-[#dce5df] dark:divide-[#395046] overflow-hidden rounded-2xl border border-[#dce5df] dark:border-[#395046] bg-white dark:bg-[#192a24]">
          {result.rows.map(order => (
            <li key={order.id} className="space-y-2 p-4">
              <div className="flex items-start justify-between gap-3">
                <p className="min-w-0 font-semibold [overflow-wrap:anywhere]">{order.concept}</p>
                <p className="shrink-0 font-bold tabular-nums">{money.format(order.amount)}</p>
              </div>
              <p className="text-sm text-[#547064] dark:text-[#b5c9bf]">
                Folio {order.folio} · <time dateTime={order.created_at}>{dateTime.format(new Date(order.created_at))}</time>
              </p>
              <p className={order.status === "PAGADA" ? "text-sm font-semibold text-[#00664d] dark:text-[#9be7b7]" : "text-sm text-[#547064] dark:text-[#b5c9bf]"}>
                {paymentStatus(order)}
              </p>
            </li>
          ))}
        </ul>
      )}
      {!preview && (page > 0 || result.hasMore) && (
        <div className="mt-4 flex justify-between text-sm font-semibold text-[#00664d] dark:text-[#9be7b7]">
          <button className="min-h-11 disabled:opacity-40" disabled={page === 0} onClick={() => goToPage(page - 1)}>Más recientes</button>
          <button className="min-h-11 disabled:opacity-40" disabled={!result.hasMore} onClick={() => goToPage(page + 1)}>Más antiguos</button>
        </div>
      )}
    </>
  );
}
