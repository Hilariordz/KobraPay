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
    <main>
      <h1>Crear cuenta</h1>
      <p>Registra tu negocio para empezar a cobrar</p>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          name="businessName"
          placeholder="Nombre del negocio"
          required
        />
        <input
          type="email"
          name="email"
          placeholder="Correo electrónico"
          required
        />
        <input
          type="password"
          name="password"
          placeholder="Contraseña"
          required
        />
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Registrando..." : "Registrar negocio"}
        </button>
      </form>
      {message && <p role="status">{message}</p>}
      <p>
        ¿Ya tienes cuenta? <Link href="/login">Inicia sesión</Link>
      </p>
    </main>
  );
}