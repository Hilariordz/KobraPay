import Link from "next/link";

export function EntryGate() {
  return (
    <main className="relative isolate grid min-h-svh grid-rows-[1fr_auto] overflow-hidden bg-[#00664d] px-6 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-[#081610]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute top-[22%] left-[72%] h-[160%] w-[260%] -translate-x-1/2 rounded-[50%] bg-[#10b67c] motion-safe:animate-[onda-esmeralda_9s_ease-in-out_infinite_alternate]" />
        <div className="absolute -bottom-[24%] -left-[32%] h-[56%] w-[125%] -rotate-12 rounded-[50%] bg-[#74f277] motion-safe:animate-[onda-lima_6s_ease-in-out_infinite_alternate]" />
      </div>

      <header className="mx-auto self-center pt-[12svh] text-center">
        <h1 className="text-6xl leading-none font-extrabold tracking-tighter sm:text-8xl">
          KobraPay
        </h1>
        <p className="mx-auto mt-4 max-w-[32ch] text-base leading-relaxed">
          Cobra con CoDi al instante y confirma pagos en tiempo real.
        </p>
      </header>

      <nav
        aria-label="Acceso a KobraPay"
        className="mx-auto grid w-full max-w-sm gap-3"
      >
        <Link
          href="/login"
          className="rounded-2xl bg-[#081610] px-6 py-4 text-center font-semibold text-white hover:bg-black focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          Iniciar sesión
        </Link>

        <Link
          href="/register"
          className="rounded-2xl border-2 border-[#081610] px-6 py-4 text-center font-semibold hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          Crear cuenta
        </Link>
      </nav>
    </main>
  );
}