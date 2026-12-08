"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { supabase } from "@/clients/supabase";

export default function RegisterPage() {
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);

    if (!supabase) {
      setMessage("El servicio de registro no está configurado.");
      return;
    }

    setIsSubmitting(true);
    setMessage("");

    try {
      const { data, error } = await supabase.auth.signUp({
        email: String(form.get("email") ?? "").trim(),
        password: String(form.get("password") ?? ""),
        options: {
          data: {
            business_name: String(form.get("businessName") ?? "").trim(),
          },
        },
      });

      if (error) {
        setMessage(error.message);
        return;
      }

      setMessage(
        data.session
          ? "Tu cuenta se creó correctamente."
          : "Revisa tu correo para confirmar tu cuenta.",
      );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "No se pudo completar el registro. Inténtalo de nuevo.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
  <main className="grid min-h-svh place-items-center bg-[#f6f6f6] dark:bg-[#101c19] px-6 py-12 text-[#111] dark:text-[#eef6f2]">
    <section
      aria-labelledby="register-title"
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
          id="register-title"
          className="mt-9 text-3xl font-semibold tracking-tight"
        >
          Crear cuenta
        </h1>
      </header>

      <form
        onSubmit={handleSubmit}
        aria-busy={isSubmitting}
        className="space-y-3"
      >
        <div>
          <label htmlFor="businessName" className="sr-only">
            Nombre del negocio
          </label>
          <input
            id="businessName"
            name="businessName"
            type="text"
            autoComplete="organization"
            placeholder="Nombre del negocio"
            required
            className="h-12 w-full rounded-lg bg-[#e5e5e5] dark:bg-[#263b33] px-4 text-base placeholder:text-[#595959] dark:placeholder:text-[#b5c9bf] focus:outline-2 focus:outline-offset-2 focus:outline-[#00664d] dark:focus:outline-[#9be7b7]"
          />
        </div>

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
            autoComplete="new-password"
            placeholder="Contraseña"
            required
            className="h-12 w-full rounded-lg bg-[#e5e5e5] dark:bg-[#263b33] px-4 text-base placeholder:text-[#595959] dark:placeholder:text-[#b5c9bf] focus:outline-2 focus:outline-offset-2 focus:outline-[#00664d] dark:focus:outline-[#9be7b7]"
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="h-12 w-full rounded-lg bg-[#202020] dark:bg-[#9be7b7] dark:text-[#0b291b] px-4 font-semibold text-white transition-colors hover:bg-black dark:hover:bg-[#b3f0cb] focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-wait disabled:bg-[#666] dark:disabled:bg-[#728b7a]"
        >
          {isSubmitting ? "Registrando…" : "Registrar negocio"}
        </button>
      </form>

      <div role="status" aria-live="polite">
        {message && (
          <p className="mt-4 rounded-lg bg-white dark:bg-[#192a24] px-4 py-3 text-center text-sm leading-relaxed">
            {message}
          </p>
        )}
      </div>

      <p className="my-4 text-center text-sm text-[#595959] dark:text-[#b5c9bf]">
        ¿Ya tienes cuenta?
      </p>

      <Link
        href="/login"
        className="flex h-12 w-full items-center justify-center rounded-lg border border-[#bdbdbd] dark:border-[#718b7d] font-semibold transition-colors hover:bg-white dark:hover:bg-[#233d31] focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        Iniciar sesión
      </Link>
    </section>
  </main>
  );
}