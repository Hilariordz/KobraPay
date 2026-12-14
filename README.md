# KobraPay

![Versión 0.1.0](https://img.shields.io/badge/versión-0.1.0-blue)

KobraPay es un punto de venta web para comercios que cobran en pesos mexicanos con códigos QR de CoDi. El comercio ingresa el monto y el concepto, muestra el QR al cliente y consulta en su historial cuándo se confirmó el pago.

---

## Stack tecnológico

- **Frontend** — Next.js 16 con App Router, React 19, TypeScript y Tailwind CSS.
- **Backend y base de datos** — Rutas de API de Next.js, Supabase Auth para las cuentas de usuario y PostgreSQL en Supabase para las órdenes.
- **Herramientas** — pnpm para gestionar dependencias, ESLint para revisar el código y Zod para validar datos.
- **Integración de pagos** — La API de Pey genera el QR de CoDi y envía la confirmación de pago mediante un webhook firmado.

---

## Arquitectura y estructura

El flujo de cobro se organiza por capas. Cuando el comercio crea una orden, la ruta `/api/orders` recibe la petición y el servicio de órdenes coordina dos operaciones: registrar la orden mediante el repositorio y solicitar el QR mediante el cliente de Pey. Cuando llega la confirmación a `/api/webhooks/pey`, la aplicación verifica la firma y el importe antes de marcar la orden como pagada.

```text
├── src/
│   ├── app/
│   │   ├── (auth)/         # Registro, inicio de sesión y recuperación de contraseña
│   │   ├── api/            # Creación de órdenes y recepción del webhook de Pey
│   │   └── pos/            # Punto de venta, cobro, historial y perfil
│   ├── components/         # Componentes del punto de venta y de la interfaz compartida
│   ├── services/           # Reglas para crear órdenes y confirmar pagos
│   ├── repositories/       # Consultas y actualizaciones de órdenes en Supabase
│   ├── clients/            # Conexiones con Pey y Supabase
│   ├── lib/                # Validación de importes, esquemas y utilidades
│   └── types/              # Tipos de órdenes, autenticación y mensajes de Pey
├── public/                 # Imágenes y recursos estáticos
└── package.json            # Versión, dependencias y scripts del proyecto
```
