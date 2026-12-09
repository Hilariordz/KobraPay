import { isAllowedOrderOrigin, readLimitedBody } from "@/lib/api-request";
import { supabaseAdmin } from "@/clients/supabase-admin";
import { createOrder, OrderServiceError } from "@/services/order.service";
import type { CreateOrderInput } from "@/types/order.types";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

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

  if (!isRecord(body)) {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { amount, concept } = body;
  if (
    typeof amount !== "number" ||
    typeof concept !== "string"
  ) {
    return Response.json(
      { error: "A numeric amount and a concept are required." },
      { status: 400 },
    );
  }

  try {
    const { data, error } = await supabaseAdmin.auth.getUser(token);
    if (error && (!error.status || error.status >= 500 || error.status === 429)) {
      return Response.json({ error: "No se pudo verificar la sesión." }, { status: 503 });
    }
    if (error || !data.user) {
      return Response.json({ error: "Inicia sesión para crear un cobro." }, { status: 401 });
    }
    const input: CreateOrderInput = { amount, concept };
    const order = await createOrder(input, data.user.id);
    return Response.json(order, { status: 201 });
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
