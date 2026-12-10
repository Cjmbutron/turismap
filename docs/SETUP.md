# TURISMAP · Guía de configuración (entregable 1 de la Fase 3)

## Requisitos
- Node.js 22 o superior y npm.
- Una cuenta gratuita en Supabase y otra en GitHub. Vercel solo se necesita al publicar.

## 1. Instalar y ejecutar
```bash
npm install
cp .env.example .env.local    # luego completa las claves (paso 3)
npm run dev                   # http://localhost:3000
```
Comandos útiles: `npm run typecheck` (revisa tipos) y `npm run build` (compila para producción).

## 2. Crear la base de datos en Supabase
1. En supabase.com crea un proyecto (región cercana, por ejemplo São Paulo).
2. Abre **SQL Editor** y ejecuta, en este orden, el contenido de:
   1. `supabase/migrations/0001_schema.sql` (tablas y reglas de publicación)
   2. `supabase/migrations/0002_rls.sql` (seguridad)
   3. `supabase/migrations/0003_storage.sql` (bucket de fotos)
   4. `supabase/seed.sql` (categorías, ciudades y los 7 nombres en borrador)
3. En **Authentication > Providers**, deja Email activo y **desactiva "Allow new users to sign up"** (no hay registro público).

## 3. Variables de entorno
En **Project Settings > API** copia la URL y la clave `anon` a `.env.local`.
La clave `service_role` no se usa en la aplicación y nunca debe ir al navegador.

## 4. Crear el primer administrador (se usará en el entregable de acceso)
1. En **Authentication > Users** crea un usuario con tu correo y contraseña.
2. En el SQL Editor, reemplaza el correo y ejecuta:
```sql
insert into public.administrators (user_id, role)
select id, 'admin' from auth.users where email = 'tu-correo@ejemplo.com';
```

## 5. Probar la seguridad en local (opcional)
Requiere PostgreSQL instalado. Crea una base vacía y ejecuta:
```bash
psql -d base_de_prueba -v ON_ERROR_STOP=1 -f supabase/tests/rls_test.sql
```
Al final imprime la cantidad de pruebas aprobadas y fallidas (esperado: 27 y 0). El script simula
los roles de Supabase; no toca tu proyecto real. Los registros de prueba que crea son ficticios.

## Decisiones aplicadas
| Tema | Decisión |
| --- | --- |
| Idiomas | `/es` y `/en`; se detecta el idioma del navegador al entrar a `/`. Agregar otro: `src/i18n/routing.ts` + `messages/<codigo>.json` |
| Publicación | La base rechaza publicar sin categoría, coordenadas, verificación y descripción en ES y EN |
| Datos pendientes | Los 7 registros nacen como borrador sin categoría ni coordenadas; Qinaya figura como dos registros hasta confirmar |
| Fotos | Bucket público de lectura; solo el personal sube; máximo 5 MB; JPG, PNG o WebP |
| Fuente tipográfica | Plus Jakarta Sans servida desde el propio sitio (sin Google Fonts) |

## Modo demostración (solo desarrollo)

Para ver el mapa sin base de datos, define `NEXT_PUBLIC_DEMO_DATA=true` en `.env.local`.
Se cargan 10 lugares **ficticios** con el prefijo "DEMO" (no son establecimientos reales).
**Nunca activar en producción.** Con Supabase configurado y la variable ausente, se usan los datos reales publicados.

## Rutas públicas de esta entrega

| Ruta | Descripción |
|---|---|
| `/es`, `/en` | Mapa, filtros por categoría, buscador y lista |
| `/es/lugar/[slug]` | Ficha del establecimiento (ISR, SEO, JSON-LD) |
| `/sitemap.xml`, `/robots.txt` | SEO; configurar `NEXT_PUBLIC_SITE_URL` en producción |

## Acceso al panel (`/admin`)

1. En Supabase → Authentication → Users, crea el usuario (correo y contraseña). Desactiva el registro público (Authentication → Sign In / Providers → "Allow new users to sign up": off).
2. Dale rol en el SQL Editor:

```sql
insert into public.administrators (user_id, role)
select id, 'admin' from auth.users where email = 'TU_CORREO';
```

3. Entra en `/admin/login`. Sin sesión, `/admin` redirige al login; con sesión pero sin fila en `administrators`, se cierra la sesión y se muestra "sin permisos".

## Fotos de los establecimientos

1. Ejecuta también `supabase/migrations/0004_storage_delete_staff.sql` (permite a los editores borrar fotos).
2. En el panel: `Establecimientos → (lugar) → Fotos`. Se pueden subir varias a la vez (JPG, PNG o WebP).
3. El navegador reduce cada foto a 1600 px y la convierte a WebP antes de subirla (el límite del almacenamiento es 5 MB).
4. La primera foto es la principal; se puede cambiar y reordenar. Escribe el texto alternativo en español e inglés (accesibilidad) y el crédito.
5. Las fotos solo se pueden subir a un lugar ya guardado.
