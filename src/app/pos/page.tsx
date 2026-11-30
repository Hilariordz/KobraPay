export default function PosPage() {
  return (
    <main>
      <h1>POS - KobraPay</h1>
      <input type="number" placeholder="Monto MXN" />
      <input type="text" placeholder="Concepto" />
      <button type="button">Generar QR</button>
      <p>[Aquí va el QR]</p>
      <p>Estado: PENDIENTE</p>
    </main>
  );
}