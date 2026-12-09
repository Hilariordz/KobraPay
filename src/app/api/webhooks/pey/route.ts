import { readLimitedBody } from "@/lib/api-request";
import {
  OrderServiceError,
  processPeyWebhook,
} from "@/services/order.service";

export async function POST(request: Request) {
  const rawBody = await readLimitedBody(request, 64 * 1024);
  if (rawBody instanceof Response) return rawBody;
  try {
    return Response.json(await processPeyWebhook(rawBody, request.headers));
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
