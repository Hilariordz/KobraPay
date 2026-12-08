"use client";

import { OrderHistory } from "@/components/pos/OrderHistory";
import { PosSessionStatus, usePosUser } from "@/components/shared/PosSession";

export default function TransactionsPage() {
  const user = usePosUser();
  if (!user) return <PosSessionStatus />;

  return (
    <section>
      <h1 className="mb-6 text-3xl font-bold tracking-tight">Movimientos</h1>
      <OrderHistory ownerId={user.id} />
    </section>
  );
}
