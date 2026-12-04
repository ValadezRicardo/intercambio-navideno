# 🎄 Intercambio Navideño

App web gratuita para organizar el intercambio de regalos de la familia (amigo secreto).
Cada familia lleva su intercambio de forma independiente, sin cuentas ni contraseñas: todo funciona con enlaces secretos.

**En vivo:** https://intercambionavideno.vercel.app · **Manual de usuario:** https://intercambionavideno.vercel.app/manual

## Cómo funciona

1. **El organizador crea el intercambio:** nombre, fecha, monto máximo por opción de regalo (por defecto $500), mensaje para todos,
   integrantes (nombre + apellidos, apodo opcional) y exclusiones (parejas que no deben tocarse entre sí).
2. **Cada integrante recibe su enlace secreto** (copiar o WhatsApp) y registra **3 opciones de regalo** con costo y link de compra.
3. **Sorteo del amigo secreto:** nadie se regala a sí mismo, se respetan las exclusiones y, cuando se puede, se evita que dos personas se regalen mutuamente.
   Ni el organizador puede ver quién le tocó a quién.
4. **Tablero de cada integrante:** ve a quién le regala, sus 3 opciones y dónde comprarlas, y marca cuál le va a regalar.
5. **Sorteo del pino:** el día del intercambio se sortea el orden en que cada quien pasa al pino a escoger el regalo que va a entregar.
6. **Final:** foto familiar de recuerdo (descargable, se elimina automáticamente a los 7 días) y unas palabras para que el anfitrión cierre la noche.

## Stack

- **Frontend:** React + Vite + TypeScript (react-router, lucide-react)
- **Backend:** Vercel Functions en Node + TypeScript (`/api`)
- **Base de datos y archivos:** Supabase (Postgres + Storage)

```
src/                     Frontend
  pages/Home.tsx           crear intercambio
  pages/Admin.tsx          /organizar/:id/:token   panel del organizador
  pages/Participant.tsx    /p/:token               tablero de cada integrante
  pages/Manual.tsx         /manual                 manual de usuario
api/                     Funciones serverless (cada archivo = un endpoint)
  groups.ts                POST      crear intercambio
  admin.ts                 GET/POST  panel: sorteos, integrantes, exclusiones, fecha, finalizar, foto
  me.ts                    GET/PUT/POST  tablero: opciones de regalo, elegir regalo
  cleanup.ts               GET       cron diario: elimina fotos con más de 7 días
  _lib/                    código compartido (los archivos con _ no son endpoints)
supabase/migrations/     esquema SQL
scripts/dev-api.ts       servidor local que imita a Vercel
```

## Seguridad y privacidad

- Las tablas tienen **RLS activado sin políticas**: la clave pública de Supabase no puede leer ni escribir nada.
  Solo las funciones `/api` acceden a los datos con la `service_role` key, que nunca llega al navegador.
- El acceso se controla con tokens aleatorios de 144 bits en los enlaces; el token de organizador se compara en tiempo constante.
- Los sorteos se guardan de forma atómica con funciones SQL (`apply_draw`, `apply_turns`) que impiden sortear dos veces.
- La foto familiar vive en un bucket privado, se sirve con URLs firmadas temporales y se elimina a los 7 días
  (cron diario `/api/cleanup` protegido con `CRON_SECRET`; además, la app deja de mostrar fotos vencidas aunque el cron no haya corrido).

## Correrlo localmente

1. Crea un proyecto en [Supabase](https://supabase.com) y ejecuta, en orden, los archivos de `supabase/migrations/` en el SQL Editor.
2. Copia `.env.example` a `.env` y llena `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY`
   (Project Settings → API Keys → **secret key**, la que empieza con `sb_secret_`).
3. Instala y corre:

```bash
npm install
npm run dev     # web en http://localhost:5173 · API en http://localhost:8787 (proxy /api)
```

Otros comandos: `npm run build`, `npm run typecheck`.

## Desplegar en Vercel

1. Importa el repositorio en [vercel.com/new](https://vercel.com/new) (detecta Vite automáticamente).
2. En **Settings → Environment Variables** agrega `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` y `CRON_SECRET` (cualquier texto aleatorio largo).
3. Deploy. El cron de limpieza de fotos se configura solo desde `vercel.json`.

## Licencia

[MIT](LICENSE): puedes usar, copiar, modificar y compartir este proyecto libremente, siempre que conserves el aviso de copyright.

---

Hecho por **Ric Valadez** · [LinkedIn](https://www.linkedin.com/in/ricardo-valadez)
