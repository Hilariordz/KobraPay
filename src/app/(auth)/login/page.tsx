import Link from "next/link";

export default function LoginPage() {
  return (
    <main>
      <h1>Iniciar sesión</h1>
      <input type="email" placeholder="Correo" />
      <input type="password" placeholder="Contraseña" />
      <button type="button">Entrar</button>
      <p>
        ¿No tienes cuenta? <Link href="/register">Regístrate</Link>
      </p>
    </main>
  );
}