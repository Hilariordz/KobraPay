import { z } from "zod";
import { maxOrderPesos, orderAmountInCents } from "@/lib/order-amount";

export const orderRequestSchema = z.object({
  idempotencyKey: z.uuidv4("Se requiere una clave de idempotencia UUID v4."),
  body: z.object({
    amount: z.number().refine(value => orderAmountInCents(value) !== null,
      `El monto debe estar entre $0.01 y $${maxOrderPesos} MXN, con hasta dos decimales.`),
    concept: z.string().trim().min(1).max(40),
  }),
});

export const webhookEnvelopeSchema = z.object({ type: z.string().trim().min(1) });

const identifier = z.string().refine(value => value.trim().length > 0);

export const peyPaymentSchema = z.object({
  type: z.literal("codi.qr.payment_received"),
  codiQrId: identifier,
  transactionId: identifier,
  amount: z.number().positive(),
  datePaid: z.int().positive().refine(seconds => Number.isFinite(new Date(seconds * 1000).getTime())),
});

export type PeyPayment = z.infer<typeof peyPaymentSchema>;
