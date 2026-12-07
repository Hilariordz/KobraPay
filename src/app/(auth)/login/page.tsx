"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { supabase } from "@/clients/supabase";

export default function LoginPage() {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "");
    const password = String(form.get("password") ?? "");

    if (!supabase) {
      setErrorMessage("El servicio de autenticación no está configurado.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setErrorMessage(
          "No se pudo iniciar sesión. Revisa tu correo y contraseña.",
        );
        return;
      }

      router.replace("/pos");
    } catch {
      setErrorMessage(
        "No se pudo iniciar sesión. Revisa tu correo y contraseña.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="grid min-h-svh place-items-center bg-[#f6f6f6] px-6 py-12 text-[#111]">
      <section
        aria-labelledby="login-title"
        className="w-full max-w-sm"
      >
        <header className="mb-7 text-center">
          <Link
            href="/"
            aria-label="KobraPay, volver al inicio"
            className="inline-block rounded-md text-4xl font-black tracking-tighter focus-visible:outline-2"
          >
            KobraPay
          </Link>

          <h1
            id="login-title"
            className="mt-9 text-3xl font-semibold tracking-tight"
          >
            Iniciar sesión
          </h1>
        </header>

        <form
          onSubmit={handleSubmit}
          aria-busy={isSubmitting}
          className="space-y-3"
        >
          <div>
            <label htmlFor="email" className="sr-only">
              Correo electrónico
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="Correo electrónico"
              required
              className="h-12 w-full rounded-lg bg-[#e5e5e5] px-4 text-base placeholder:text-[#595959] focus:outline-2 focus:outline-offset-2 focus:outline-[#00664d]"
            />
          </div>

          <div>
            <label htmlFor="password" className="sr-only">
              Contraseña
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="Contraseña"
              required
              className="h-12 w-full rounded-lg bg-[#e5e5e5] px-4 text-base placeholder:text-[#595959] focus:outline-2 focus:outline-offset-2 focus:outline-[#00664d]"
            />
          </div>

          <div className="text-right">
            <Link
              href="/forgot-password"
              className="rounded-sm text-sm font-medium text-[#00664d] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00664d]"
            >
              ¿Olvidaste tu contraseña?
            </Link>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="h-12 w-full rounded-lg bg-[#202020] px-4 font-semibold text-white transition-colors hover:bg-black focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-wait disabled:bg-[#666]"
          >
            {isSubmitting ? "Iniciando sesión..." : "Entrar"}
          </button>
        </form>

        <div role="alert" aria-live="polite">
          {errorMessage && (
            <p className="mt-4 rounded-lg bg-white px-4 py-3 text-center text-sm leading-relaxed">
              {errorMessage}
            </p>
          )}
        </div>

        <p className="my-4 text-center text-sm text-[#595959]">
          ¿No tienes cuenta?
        </p>

        <Link
          href="/register"
          className="flex h-12 w-full items-center justify-center rounded-lg border border-[#bdbdbd] font-semibold transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          Crear cuenta
        </Link>
      </section>
    </main>
  );
}