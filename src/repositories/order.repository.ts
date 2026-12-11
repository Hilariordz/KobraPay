import { supabaseAdmin } from "@/clients/supabase-admin";
import type {
  OrderRecord,
  PeyChargeDetails,
} from "@/types/order.types";

const orderColumns =
  "id, folio, amount, concept, status, pey_reference, qr_payload, paid_at, created_at";

export class OrderRepositoryError extends Error {
  constructor(
    message: string,
    readonly statusCode = 500,
  ) {
    super(message);
    this.name = "OrderRepositoryError";
  }
}

function getSupabaseAdmin() {
  if (!supabaseAdmin) {
    throw new OrderRepositoryError(
      "Supabase admin is not configured.",
      503,
    );
  }

  return supabaseAdmin;
}

export async function createPendingOrder(
  input: Pick<OrderRecord, "amount" | "concept">,
  ownerId: string,
  idempotencyKey: string,
): Promise<{ created: boolean; order: OrderRecord }> {
  const { data, error } = await getSupabaseAdmin()
    .from("orders")
    .insert({ ...input, owner_id: ownerId, idempotency_key: idempotencyKey, status: "PENDIENTE" })
    .select(orderColumns)
    .single();

  if (error) {
    // The rate-limit trigger can reject an insert before the unique check.
    if (error.code === "23505" || error.code === "PT429") {
      const existing = await getSupabaseAdmin().from("orders").select(orderColumns)
        .eq("owner_id", ownerId).eq("idempotency_key", idempotencyKey).maybeSingle();
      if (existing.error) throw new OrderRepositoryError("No se pudo consultar la orden.");
      if (existing.data) return { created: false, order: existing.data as OrderRecord };
      if (error.code === "23505") throw new OrderRepositoryError("Clave de orden no disponible.", 409);
    }
    if (error.code === "PT429") {
      throw new OrderRepositoryError("Alcanzaste el límite de cobros. Espera un minuto antes de volver a intentar.", 429);
    }
    console.error("Could not create order in Supabase.");
    throw new OrderRepositoryError("Could not create order.");
  }

  return { created: true, order: data as OrderRecord };
}

export async function savePeyCharge(
  orderId: string,
  charge: PeyChargeDetails,
): Promise<void> {
  const { error } = await getSupabaseAdmin()
    .from("orders")
    .update({
      qr_payload: charge.qr_payload,
      pey_reference: charge.pey_reference,
    })
    .eq("id", orderId);

  if (error) {
    console.error("Could not save Pey charge in Supabase.");
    throw new OrderRepositoryError("Could not save the payment details.");
  }
}

export async function findOrderByPeyReference(
  reference: string,
) {
  const { data, error } = await getSupabaseAdmin()
    .from("orders")
    .select("id, status, amount")
    .eq("pey_reference", reference)
    .maybeSingle();

  if (error) {
    console.error("Could not find order in Supabase.");
    throw new OrderRepositoryError("Could not find order.");
  }

  return data as Pick<OrderRecord, "id" | "status" | "amount"> | null;
}

export async function markOrderPaid(
  orderId: string,
  reference: string,
  amount: number,
  transactionId: string,
  paidAt: string,
  webhookId: string,
): Promise<boolean> {
  const { data, error } = await getSupabaseAdmin()
    .from("orders")
    .update({ status: "PAGADA", paid_at: paidAt, pey_transaction_id: transactionId, pey_webhook_id: webhookId })
    .eq("id", orderId)
    .eq("pey_reference", reference)
    .eq("amount", amount)
    .eq("status", "PENDIENTE")
    .select("id")
    .maybeSingle();

  if (error) {
    if (error.code === "23505") {
      throw new OrderRepositoryError("Payment event or transaction already recorded.", 409);
    }
    console.error("Could not mark order as paid in Supabase.");
    throw new OrderRepositoryError("Could not update order status.");
  }

  return Boolean(data);
}
