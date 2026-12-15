import { isValidPeyWebhookSignature } from "@/clients/pey.client";
import { peyPaymentSchema, webhookEnvelopeSchema } from "@/lib/order-schemas";
import { readLimitedBody } from "@/lib/api-request";
import {
  OrderServiceError,
  processPeyWebhook,
} from "@/services/order.service";

export async function POST(request: Request) {
  const webhookId = request.headers.get("webhook-id");
  if (!webhookId || !request.headers.get("webhook-timestamp") ||
      !request.headers.get("webhook-signature")) {
    return Response.json({ error: "Invalid webhook signature." }, { status: 401 });
  }
  const rawBody = await readLimitedBody(request, 64 * 1024);
  if (rawBody instanceof Response) return rawBody;
  if (!isValidPeyWebhookSignature(rawBody, request.headers)) {
    return Response.json({ error: "Invalid webhook signature." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const envelope = webhookEnvelopeSchema.safeParse(body);
  if (!envelope.success) return Response.json({ error: "Invalid webhook body." }, { status: 400 });
  if (envelope.data.type !== "codi.qr.payment_received") return Response.json({ received: true });

  const payment = peyPaymentSchema.safeParse(body);
  if (!payment.success) return Response.json({ error: "Invalid payment details." }, { status: 400 });

  try {
    return Response.json(await processPeyWebhook(payment.data, webhookId));
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof OrderServiceError
            ? error.message
            : "Could not process webhook.",
      },
      { status: error instanceof OrderServiceError ? error.statusCode : 500 },
    );
  }
}
