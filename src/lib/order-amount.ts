// Per-order limit for manual POS charges, in MXN.
export const maxOrderPesos = 8_000;

export function orderAmountInCents(pesos: number): number | null {
  const cents = Math.round(pesos * 100);
  if (!Number.isSafeInteger(cents) || cents < 1 || cents > maxOrderPesos * 100) return null;
  return cents / 100 === pesos ? cents : null;
}
