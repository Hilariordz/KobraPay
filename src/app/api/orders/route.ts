import { isAllowedOrderOrigin, readLimitedBody } from "@/lib/api-request";
import { supabaseAdmin } from "@/clients/supabase-admin";
import { createOrder, OrderServiceError } from "@/services/order.service";
import { orderRequestSchema } from "@/lib/order-schemas";

export async function POST(request: Request) {
  if (!isAllowedOrderOrigin(request)) {
    return Response.json({ error: "Origen no permitido." }, { status: 403 });
  }
  const token = /^Bearer ([^\s]+)$/i.exec(request.headers.get("authorization") ?? "")?.[1];
  if (!token) {
    return Response.json({ error: "Inicia sesión para crear un cobro." }, { status: 401 });
  }
  if (!supabaseAdmin) {
    return Response.json({ error: "El servicio de acceso no está disponible." }, { status: 503 });
  }
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return Response.json({ error: "Se requiere application/json." }, { status: 415 });
  }
  const raw = await readLimitedBody(request, 4096);
  if (raw instanceof Response) return raw;

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = orderRequestSchema.safeParse({
    idempotencyKey: request.headers.get("Idempotency-Key"),
    body,
  });
  if (!parsed.success) {
    return Response.json({ error: "Verifica el monto, el concepto y la clave de idempotencia." }, { status: 400 });
  }

  try {
    const { data, error } = await supabaseAdmin.auth.getUser(token);
    if (error && (!error.status || error.status >= 500 || error.status === 429)) {
      return Response.json({ error: "No se pudo verificar la sesión." }, { status: 503 });
    }
    if (error || !data.user) {
      return Response.json({ error: "Inicia sesión para crear un cobro." }, { status: 401 });
    }
    const input = { ...parsed.data.body, idempotencyKey: parsed.data.idempotencyKey };
    const { order, created } = await createOrder(input, data.user.id);
    return Response.json(order, { status: created ? 201 : order.qr_payload ? 200 : 202 });
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof OrderServiceError
            ? error.message
            : "Could not create the order.",
      },
      {
        status: error instanceof OrderServiceError ? error.statusCode : 500,
        headers: error instanceof OrderServiceError && error.statusCode === 429
          ? { "Retry-After": "60" }
          : undefined,
      },
    );
  }
}
