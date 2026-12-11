import type { PeyPayment } from "@/lib/order-schemas";
import { maxOrderPesos, orderAmountInCents } from "@/lib/order-amount";
import {
  createPeyCharge,
  PeyClientError,
} from "@/clients/pey.client";
import {
  createPendingOrder,
  findOrderByPeyReference,
  markOrderPaid,
  OrderRepositoryError,
  savePeyCharge,
} from "@/repositories/order.repository";
import type { CreateOrderInput } from "@/types/order.types";

export class OrderServiceError extends Error {
  constructor(
    message: string,
    readonly statusCode: number,
  ) {
    super(message);
    this.name = "OrderServiceError";
  }
}

function toServiceError(error: unknown): OrderServiceError {
  if (error instanceof OrderRepositoryError || error instanceof PeyClientError) {
    return new OrderServiceError(error.message, error.statusCode);
  }

  return new OrderServiceError("An unexpected order error occurred.", 500);
}

export async function createOrder(input: CreateOrderInput, ownerId: string) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(input.idempotencyKey)) {
    throw new OrderServiceError("Se requiere una clave de idempotencia UUID v4.", 400);
  }
  const cents = orderAmountInCents(input.amount);
  if (cents === null) {
    throw new OrderServiceError(`Ingresa entre $0.01 y $${maxOrderPesos.toLocaleString("es-MX")} MXN, con un máximo de dos decimales.`, 400);
  }

  if (typeof input.concept !== "string") {
    throw new OrderServiceError("Concept is required.", 400);
  }

  const concept = input.concept.trim();
  if (!concept || concept.length > 40) {
    throw new OrderServiceError(
      "Concept must contain 1 to 40 characters.",
      400,
    );
  }

  let order;
  try {
    const reservation = await createPendingOrder({ amount: cents / 100, concept }, ownerId, input.idempotencyKey);
    order = reservation.order;
    if (!reservation.created) {
      if (order.amount !== input.amount || order.concept !== concept) {
        throw new OrderRepositoryError("La clave ya corresponde a otro monto o concepto.", 409);
      }
      return reservation;
    }
  } catch (error) {
    throw toServiceError(error);
  }

  let charge;
  try {
    charge = await createPeyCharge({
      amount: order.amount,
      concept: order.concept,
      reference: order.id,
    });
  } catch (error) {
    throw toServiceError(error);
  }

  try {
    await savePeyCharge(order.id, charge);
  } catch (error) {
    throw toServiceError(error);
  }

  return {
    created: true,
    order: { ...order, ...charge },
  };
}

export async function processPeyWebhook(
  event: PeyPayment,
  webhookId: string,
): Promise<{ received: true }> {
  const { codiQrId: reference, amount, transactionId, datePaid } = event;
  const paidAt = new Date(datePaid * 1000);

  let order;
  try {
    order = await findOrderByPeyReference(reference);
  } catch (error) {
    throw toServiceError(error);
  }

  if (!order) {
    throw new OrderServiceError("Order not found.", 404);
  }

  if (order.status === "PAGADA") return { received: true };

  if (order.amount !== amount) {
    throw new OrderServiceError("Payment amount does not match the order.", 409);
  }

  if (order.status !== "PENDIENTE") {
    throw new OrderServiceError("Order is not eligible for payment.", 409);
  }

  let updated: boolean;
  try {
    updated = await markOrderPaid(order.id, reference, amount, transactionId, paidAt.toISOString(), webhookId);
  } catch (error) {
    throw toServiceError(error);
  }

  if (!updated) {
    let latestOrder;
    try {
      latestOrder = await findOrderByPeyReference(reference);
    } catch (error) {
      throw toServiceError(error);
    }

    if (latestOrder?.status !== "PAGADA") {
      throw new OrderServiceError("Order is not eligible for payment.", 409);
    }
  }

  return { received: true };
}
