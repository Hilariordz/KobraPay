import Link from "next/link";
import { ArrowRight, ScanLine } from "lucide-react";
import { EmeraldBackdrop } from "./EmeraldBackdrop";

export function EntryGate() {
  return (
    <main className="dark relative isolate flex min-h-svh flex-col px-6 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))] text-white">
      <EmeraldBackdrop animated />
      <header className="mx-auto flex w-full max-w-3xl items-center text-xl font-extrabold tracking-tight">
        <span className="flex items-center gap-2"><ScanLine aria-hidden="true" className="text-[#a4f68c]" /> KobraPay</span>
      </header>
      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center py-14 text-center">
        <h1 className="entry-reveal text-6xl leading-[0.98] font-bold tracking-tighter sm:text-8xl">Cobra con <span className="block text-[#a4f68c]">CoDi.</span></h1>
        <p className="entry-reveal mt-5 max-w-[28ch] text-lg text-white/85">Genera un QR desde tu celular y confirma tus pagos al instante.</p>
      </div>
      <nav aria-label="Acceso a KobraPay" className="entry-reveal mx-auto grid w-full max-w-sm gap-3">
        <Link href="/login" className="relative rounded-full bg-[#081610] px-6 py-4 text-center font-semibold text-white hover:bg-black focus-visible:outline-2 focus-visible:outline-offset-2">
          Iniciar sesión <ArrowRight aria-hidden="true" size={18} className="absolute top-1/2 right-5 -translate-y-1/2" />
        </Link>
        <Link href="/register" className="rounded-full bg-white px-6 py-4 text-center font-semibold text-[#102820] hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
          Crear cuenta
        </Link>
      </nav>
    </main>
  );
}
