import Link from "next/link";

export function EntryGate() {
  return (
    <main>
      <h1>Bienvenido a KobraPay</h1>
      <p>Cobra con CoDi al instante y confirma pagos en tiempo real.</p>
      <nav>
        <Link href="/login">Iniciar sesión</Link>
        {" | "}
        <Link href="/register">Crear cuenta</Link>
      </nav>
    </main>
  );
}