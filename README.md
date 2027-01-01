# Andiamo

Guía de viaje PWA para un recorrido de unas 30 paradas por Europa (agosto a noviembre de 2026): itinerario, notas, documentos y guías, pensada para el teléfono y para funcionar sin conexión.

**Demo: [demo.andiamo.lat](https://demo.andiamo.lat)**. El viaje terminó y la app privada está apagada, así que la demo es lo único desplegado. Los datos son inventados y se regeneran cada noche.

## Qué hace

- Itinerario con fechas que se recalculan solas al cambiar el orden o las noches
- Cada ciudad con sus documentos, notas, guía, clima, sol y gastos (en vivo desde Spitwise)
- Guías por país y ciudad, y búsqueda en todo el viaje
- Descarga completa del viaje para leerlo sin conexión
- En español e inglés según el país de quien entra. Para compartirla en un idioma fijo: [demo.andiamo.lat/en](https://demo.andiamo.lat/en) o [/es](https://demo.andiamo.lat/es)

## Stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Prisma 7 y PostgreSQL.

## Correrla en local

```bash
cp .env.example .env     # DATABASE_URL y SESSION_SECRET alcanzan para empezar
npm install
npx prisma migrate deploy
npm run db:seed:demo     # datos inventados; borra las notas y documentos de esa base
npm run dev              # http://localhost:3000
```

Para verla igual que la demo pública, descomentá `NEXT_PUBLIC_DEMO_MODE` y `NEXT_PUBLIC_DEMO_TODAY` en `.env`. Sin eso, `/login` pide una de las contraseñas de `LOGIN_PASSWORDS`.

Antes de subir cambios: `npm test`, `npm run lint` y `npm run build`.

## Deploy

Un push a `main` actualiza la demo en Vercel (base en Neon). `vercel.json` aplica las migraciones, redirige `andiamo.lat` a la demo y programa el reinicio nocturno de los datos.

## Más

- `AGENTS.md`: arquitectura, reglas de diseño y decisiones
- `BRAND.md`: marca y assets
