// Browsers set Fetch Metadata themselves. Older clients can send Origin alone.
export function isAllowedOrderOrigin(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  if (site === "same-origin") return true;
  if (site === "cross-site" || site === "same-site") return false;

  const origin = request.headers.get("origin");
  return origin === null || origin === new URL(request.url).origin;
}

export async function readLimitedBody(request: Request, maxBytes: number): Promise<string | Response> {
  const tooLarge = () => Response.json({ error: "La solicitud supera el tamaño permitido." }, { status: 413 });
  if (Number(request.headers.get("content-length")) > maxBytes) return tooLarge();
  if (!request.body) return "";

  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });
  let bytes = 0;
  let text = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return text + decoder.decode();
      bytes += value.byteLength;
      if (bytes > maxBytes) {
        void reader.cancel().catch(() => {});
        return tooLarge();
      }
      text += decoder.decode(value, { stream: true });
    }
  } catch {
    return Response.json({ error: "No se pudo leer la solicitud." }, { status: 400 });
  } finally {
    reader.releaseLock();
  }
}
