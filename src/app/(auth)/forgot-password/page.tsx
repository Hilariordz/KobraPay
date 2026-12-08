"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { supabase } from "@/clients/supabase";

export default function ForgotPasswordPage() {
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();

    if (!supabase) {
      setMessage("El servicio de autenticación no está configurado.");
      return;
    }

    setIsSubmitting(true);
    setMessage("");

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) {
        setMessage(
          "No se pudo enviar el correo. Inténtalo de nuevo más tarde.",
        );
        return;
      }

      setEmailSent(true);
      setMessage(
        "Si existe una cuenta con ese correo, recibirás instrucciones para restablecer tu contraseña.",
      );
    } catch {
      setMessage("No se pudo enviar el correo. Inténtalo de nuevo más tarde.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="grid min-h-svh place-items-center bg-[#f6f6f6] dark:bg-[#101c19] px-6 py-12 text-[#111] dark:text-[#eef6f2]">
      <section
        aria-labelledby="forgot-password-title"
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
            id="forgot-password-title"
            className="mt-9 text-3xl font-semibold tracking-tight"
          >
            Recuperar contraseña
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#595959] dark:text-[#b5c9bf]">
            Escribe el correo asociado a tu cuenta y te enviaremos un enlace
            para crear una nueva contraseña.
          </p>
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
              disabled={emailSent}
              className="h-12 w-full rounded-lg bg-[#e5e5e5] dark:bg-[#263b33] px-4 text-base placeholder:text-[#595959] dark:placeholder:text-[#b5c9bf] focus:outline-2 focus:outline-offset-2 focus:outline-[#00664d] dark:focus:outline-[#9be7b7] disabled:opacity-60"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting || emailSent}
            className="h-12 w-full rounded-lg bg-[#202020] dark:bg-[#9be7b7] dark:text-[#0b291b] px-4 font-semibold text-white transition-colors hover:bg-black dark:hover:bg-[#b3f0cb] focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-wait disabled:bg-[#666] dark:disabled:bg-[#728b7a]"
          >
            {isSubmitting ? "Enviando..." : "Enviar enlace"}
          </button>
        </form>

        <div
          role={emailSent ? "status" : "alert"}
          aria-live="polite"
          aria-atomic="true"
        >
          {message && (
            <p className="mt-4 rounded-lg bg-white dark:bg-[#192a24] px-4 py-3 text-center text-sm leading-relaxed">
              {message}
            </p>
          )}
        </div>

        <Link
          href="/login"
          className="mt-4 flex h-12 w-full items-center justify-center rounded-lg border border-[#bdbdbd] dark:border-[#718b7d] font-semibold transition-colors hover:bg-white dark:hover:bg-[#233d31] focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          Volver a iniciar sesión
        </Link>
      </section>
    </main>
  );
}
