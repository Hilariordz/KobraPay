"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { supabase } from "@/clients/supabase";

const loginErrors = new Map<string, string>([
  ["invalid_credentials", "Revisa tu correo y contraseña. Si olvidaste tu contraseña, puedes recuperarla aquí."],
  ["email_not_confirmed", "Abre el enlace de confirmación que recibiste por correo y vuelve a iniciar sesión."],
  ["email_provider_disabled", "El acceso con correo y contraseña está desactivado. Contacta al administrador."],
  ["user_banned", "El acceso a esta cuenta está bloqueado. Contacta al administrador."],
]);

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
          loginErrors.get(error.code ?? "") ??
            (error.code
              ? `No se pudo iniciar sesión. Código de Supabase: ${error.code}.`
              : "No se pudo iniciar sesión. Inténtalo de nuevo."),
        );
        return;
      }

      router.replace("/pos");
    } catch {
      setErrorMessage(
        "No se pudo completar la solicitud. Revisa tu conexión e inténtalo de nuevo.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="grid min-h-svh place-items-center bg-[#f6f6f6] dark:bg-[#101c19] px-6 py-12 text-[#111] dark:text-[#eef6f2]">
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
              className="h-12 w-full rounded-lg bg-[#e5e5e5] dark:bg-[#263b33] px-4 text-base placeholder:text-[#595959] dark:placeholder:text-[#b5c9bf] focus:outline-2 focus:outline-offset-2 focus:outline-[#00664d] dark:focus:outline-[#9be7b7]"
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
              className="h-12 w-full rounded-lg bg-[#e5e5e5] dark:bg-[#263b33] px-4 text-base placeholder:text-[#595959] dark:placeholder:text-[#b5c9bf] focus:outline-2 focus:outline-offset-2 focus:outline-[#00664d] dark:focus:outline-[#9be7b7]"
            />
          </div>

          <div className="text-right">
            <Link
              href="/forgot-password"
              className="rounded-sm text-sm font-medium text-[#00664d] dark:text-[#9be7b7] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00664d] dark:focus-visible:outline-[#9be7b7]"
            >
              ¿Olvidaste tu contraseña?
            </Link>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="h-12 w-full rounded-lg bg-[#202020] dark:bg-[#9be7b7] dark:text-[#0b291b] px-4 font-semibold text-white transition-colors hover:bg-black dark:hover:bg-[#b3f0cb] focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-wait disabled:bg-[#666] dark:disabled:bg-[#728b7a]"
          >
            {isSubmitting ? "Iniciando sesión..." : "Entrar"}
          </button>
        </form>

        <div role="alert" aria-live="polite">
          {errorMessage && (
            <p className="mt-4 rounded-lg bg-white dark:bg-[#192a24] px-4 py-3 text-center text-sm leading-relaxed">
              {errorMessage}
            </p>
          )}
        </div>

        <p className="my-4 text-center text-sm">
          <Link
            href="/register"
            className="rounded-sm font-medium text-[#00664d] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 dark:text-[#9be7b7]"
          >
            ¿No tienes cuenta?
          </Link>
        </p>

      </section>
    </main>
  );
}
