# Vaquitapp 🐄

App de **crowdfunding** para juntar plata entre varios para un objetivo común (una "vaquita", como decimos en Argentina). Los usuarios ven el progreso de la campaña, dejan un mensaje y donan a través de **Mercado Pago**.

🔗 **Demo:** [vaquitapp-ema.vercel.app](https://vaquitapp-ema.vercel.app)

---

## Funcionalidades

- **Home con el progreso de la campaña:** monto recaudado, objetivo, barra de progreso y lista de donaciones confirmadas con sus mensajes.
- **Formulario de donación:** nombre, mensaje y monto, con validación en el navegador y en el servidor.
- **Pago con Mercado Pago (Checkout Pro):** se crea una preferencia de pago y se redirige al usuario a la página segura de Mercado Pago.
- **Confirmación automática por webhook:** cuando el pago se aprueba, Mercado Pago avisa a la API, que verifica el pago y marca la donación como confirmada.
- **Páginas de retorno** para pago aprobado, rechazado y pendiente.
- **Campaña configurable desde la base de datos:** título, descripción, monto objetivo e imagen.

## Tecnologías

- **Next.js 15** (App Router, Server Components y Server Actions)
- **TypeScript**
- **React 19**
- **Firestore** (Firebase Admin SDK) como base de datos
- **Mercado Pago** (SDK oficial para Node.js) como procesador de pagos
- **Sass / CSS Modules** para los estilos
- **Vercel** para el deploy

## Cómo funciona el pago

```
Usuario completa el formulario
        │
        ▼
Server Action ──► guarda la donación en Firestore como "pending"
        │
        ▼
Crea la preferencia en Mercado Pago (con el id de la donación como external_reference)
        │
        ▼
Redirige al checkout de Mercado Pago ──► el usuario paga
        │
        ├──► Mercado Pago lo devuelve a /donate/success | failure | pending
        │
        └──► Mercado Pago avisa al webhook /api/webhooks/mp
                    │
                    ▼
             La API consulta el pago en Mercado Pago (no confía solo en el aviso)
                    │
                    ▼
             Si está "approved", marca la donación como "confirmed" en Firestore
                    │
                    ▼
             La home muestra la donación y actualiza el total
```

La redirección a `/donate/success` es solo informativa para el usuario: cualquiera podría entrar a esa URL sin pagar. La confirmación real la hace el **webhook**, verificando el pago contra la API de Mercado Pago.

## Estructura del proyecto

```
src/
├── app/
│   ├── page.tsx                  # Home: progreso de la campaña y donaciones
│   ├── donate/
│   │   ├── page.tsx              # Pantalla de donación
│   │   ├── form.tsx              # Formulario (client component)
│   │   ├── actions.ts            # Server Action: valida, guarda y crea la preferencia
│   │   ├── success/page.tsx      # Retorno: pago aprobado
│   │   ├── failure/page.tsx      # Retorno: pago rechazado
│   │   └── pending/page.tsx      # Retorno: pago pendiente
│   └── api/webhooks/mp/route.ts  # Webhook de Mercado Pago
└── lib/
    ├── firestore.ts              # Conexión a Firestore (Firebase Admin)
    ├── purchases.ts              # Donaciones: crear, confirmar y listar
    ├── campaign.ts               # Datos de la campaña
    └── mercadopago.ts            # Preferencias y consulta de pagos
```

## Base de datos (Firestore)

- **`campaigns/main`**: la campaña, con `title`, `description`, `amount` e `image`.
- **`purchases`**: una donación por documento, con `from`, `message`, `amount`, `date` y `status` (`pending` o `confirmed`).

## Correr el proyecto en local

1. Clonar el repo e instalar las dependencias:

```bash
git clone https://github.com/Ema9812/vaquitapp.git
cd vaquitapp
pnpm install
```

2. Crear un archivo `.env.local` en la raíz con estas variables:

```dotenv
MP_TOKEN=""                # Access Token de Mercado Pago (de prueba para desarrollo)
APP_URL="localhost:4004"   # Dominio de la app, sin https://

FIREBASE_PROJECT_ID=""
FIREBASE_CLIENT_EMAIL=""
FIREBASE_PRIVATE_KEY=""    # Clave privada de la cuenta de servicio de Firebase
```

3. Levantar el servidor de desarrollo:

```bash
pnpm dev
```

La app queda en [http://localhost:4004](http://localhost:4004).

> En local, Mercado Pago no puede llegar al webhook. Para probar la confirmación de un pago hay que hacerlo con la app deployada, o cambiar a mano el `status` de la donación en Firestore.

## Deploy

El proyecto está deployado en **Vercel** con las mismas variables de entorno, usando `APP_URL` con el dominio de producción y el **Access Token de producción** de Mercado Pago. El webhook está configurado en el panel de Mercado Pago y además se envía en cada preferencia con `notification_url`.

---

Proyecto hecho por **Ema** ([@Ema9812](https://github.com/Ema9812)) como desafío de la carrera de Software Developer de [apx.school](https://apx.school/).