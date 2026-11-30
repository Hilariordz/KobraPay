import Link from "next/link";

export default function RegisterPage() {
  return (
    <main>
      <h1>Crear cuenta</h1>
      <p>Registra tu negocio para empezar a cobrar</p>
      <input type="text" placeholder="Nombre del negocio" />
      <input type="email" placeholder="Correo electrónico" />
      <input type="password" placeholder="Contraseña" />
      <button type="button">Registrar negocio</button>
      <p>
        ¿Ya tienes cuenta? <Link href="/login">Inicia sesión</Link>
      </p>
    </main>
  );
}