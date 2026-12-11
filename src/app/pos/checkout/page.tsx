'use client';

import { QRCodeSVG } from "qrcode.react";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { maxOrderPesos } from "@/lib/order-amount";
import { supabase } from "@/clients/supabase";
import { PosSessionStatus, usePosUser } from "@/components/shared/PosSession";

export default function PosPage() {
  const user = usePosUser();
  return user ? <CheckoutForm key={user.id} ownerId={user.id} /> : <PosSessionStatus />;
}

type CheckoutAttempt = { key: string; amount: number; concept: string };

function CheckoutForm({ ownerId }: { ownerId: string }) {
  const storageKey = `kobrapay-checkout:${ownerId}`;
  const [attempt, setAttempt] = useState<CheckoutAttempt | null>(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey) ?? "null");
      return typeof saved?.key === "string" && typeof saved.amount === "number" &&
        typeof saved.concept === "string" ? saved : null;
    } catch {
      return null;
    }
  });
  function startNewOrder() {
    try {
      sessionStorage.removeItem(storageKey);
    } catch {
      setMessage("No se pudo limpiar el intento anterior. Revisa el almacenamiento del navegador.");
      return;
    }
    setAttempt(null);
    setQrPayload("");
    setMessage("");
  }

  const router = useRouter();
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");
  const [qrPayload, setQrPayload] = useState("");
  const submitting = useRef(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;

    const fields = new FormData(event.currentTarget);
    const amount = Number(fields.get("amount"));
    const concept = String(fields.get("concept") ?? "").trim();
    if (!concept) {
      setMessage("Escribe un concepto para el cobro.");
      return;
    }

    submitting.current = true;
    setSending(true);
    setMessage("");
    try {
      if (!supabase) {
        setMessage("El servicio de acceso no está configurado.");
        return;
      }
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.replace("/login");
        return;
      }
      const current = attempt ?? { key: crypto.randomUUID(), amount, concept };
      // Persist before sending so reloading after a lost response uses the same order.
      sessionStorage.setItem(storageKey, JSON.stringify(current));
      setAttempt(current);
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Idempotency-Key": current.key,
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ amount: current.amount, concept: current.concept }),
      });
      if (response.status === 401) {
        router.replace("/login");
        return;
      }
      const result = await response.json().catch(() => null);
      if (response.status === 202) {
        setMessage(`La orden #${result.folio} ya existe. Vuelve a consultar el QR. Si sigue pendiente, verifica la orden en Pey antes de iniciar otro cobro.`);
      } else if (response.ok && result?.status !== "PENDIENTE") {
        setMessage(`La orden #${result.folio} ya está ${result.status === "PAGADA" ? "pagada" : "expirada"}.`);
      } else if (response.ok && typeof result?.qr_payload === "string" && result.qr_payload) {
        setQrPayload(result.qr_payload);
        setMessage("Escanea el QR con tu app bancaria para pagar.");
      } else {
        setMessage(
          typeof result?.error === "string"
            ? result.error
            : "No se pudo generar el QR del cobro.",
        );
      }
    } catch {
      setMessage("No se pudo confirmar el cobro. Revisa tu conexión.");
    } finally {
      submitting.current = false;
      setSending(false);
    }
  }

  return (
      <section>
        <h1 className="mb-6 text-3xl font-bold tracking-tight">
          Nuevo cobro
        </h1>

        <form
          key={attempt?.key ?? "new"}
          onSubmit={handleSubmit}
          className="space-y-6 rounded-3xl border border-[#dce5df] dark:border-[#395046] bg-white dark:bg-[#192a24] p-5 sm:p-7"
        >
          <div>
            <label htmlFor="amount" className="mb-2 block text-sm font-semibold">
              Monto en pesos
            </label>

            <div className="flex items-center gap-2 rounded-xl border border-[#a7bcb2] dark:border-[#718b7d] px-4 py-3 focus-within:outline-2 focus-within:outline-[#00664d] dark:focus-within:outline-[#9be7b7]">
              <span aria-hidden="true" className="text-3xl text-[#547064] dark:text-[#b5c9bf]">
                $
              </span>
              <input
                id="amount"
                name="amount"
                required
                type="number"
                inputMode="decimal"
                readOnly={!!attempt || sending}
                defaultValue={attempt?.amount}
                max={maxOrderPesos}
                min="0.01"
                step="0.01"
                placeholder="0.00"
                className="min-w-0 flex-1 bg-transparent text-3xl font-semibold tabular-nums outline-none placeholder:text-[#73867c] dark:placeholder:text-[#b5c9bf]"
              />
              <span className="text-sm font-semibold text-[#547064] dark:text-[#b5c9bf]">MXN</span>
            </div>
          </div>

          <div>
            <label htmlFor="concept" className="mb-2 block text-sm font-semibold">
              Concepto
            </label>
            <input
              id="concept"
              name="concept"
              required
              type="text"
              readOnly={!!attempt || sending}
              defaultValue={attempt?.concept}
              maxLength={40}
              placeholder="Ej. Caja de campechanas"
              className="min-h-12 w-full rounded-xl border border-[#a7bcb2] dark:border-[#718b7d] px-4 text-base placeholder:text-[#66796f] dark:placeholder:text-[#b5c9bf] focus:outline-2 focus:outline-[#00664d] dark:focus:outline-[#9be7b7]"
            />
          </div>

          <button
            type="submit"
            disabled={sending || !!qrPayload}
            className="min-h-14 w-full rounded-xl bg-[#00664d] px-4 font-semibold text-white hover:bg-[#00523e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00664d] dark:focus-visible:outline-[#9be7b7]"
          >
            {sending ? "Consultando…" : attempt ? "Consultar QR" : "Generar QR"}
          </button>
          {attempt && (
            <button type="button" onClick={startNewOrder} disabled={sending} className="min-h-11 w-full font-semibold underline">
              Iniciar otro cobro
            </button>
          )}
          <p role="status" className="empty:hidden">{message}</p>
          {qrPayload && (
            <QRCodeSVG
              value={qrPayload}
              title="QR CoDi del cobro"
              size={240}
              marginSize={4}
              className="mx-auto h-auto max-w-full"
            />
          )}
        </form>
      </section>
  );
}
