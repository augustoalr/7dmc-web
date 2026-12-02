# Migración del Blog WordPress → Sanity y Redirecciones SEO (`T-10`)

Última actualización: `2026-12-02` · Tarea: **`T-10 [DELICADA]`**

---

## 1. Estado actual y alcance

- **Estado de ejecución en Sanity real:** **pendiente** hasta que Augusto cree el proyecto de Sanity y proporcione `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET` y un `SANITY_API_WRITE_TOKEN` temporal en local. En el PR de `T-10` **no** se ejecuta `--apply` contra producción.
- **Cobertura real auditada:** aunque la estimación inicial de `docs/TAREAS.md` hablaba de ~17–20 artículos, la auditoría directa de `https://7dmc.ae/wp-json/wp/v2/posts` confirmó **179 artículos publicados**:
  - **178 artículos con slug ASCII** (`^[a-z0-9-]+$`, longitud máxima 73 caracteres, cero colisiones con rutas activas de Next.js).
  - **1 artículo en árabe** (WordPress ID `2091`, URL original de 199 caracteres *percent-encoded*) normalizado al slug determinista **`ar-post-2091`** con redirección `301` hacia `/blog/ar-post-2091`.
- El motor de migración (`src/lib/migration/` + `scripts/migrate-blog-to-sanity.ts`) pagina automáticamente todos los artículos y categorías de WordPress, limpia el HTML de Elementor a Portable Text seguro y es **100 % idempotente** (IDs deterministas `blogCategory-<slug>` y `post-wp-<wpId>`, reutilizando imágenes por `sha1hash`).

---

## 2. Requisitos de seguridad (`R-11`, `R-16`, `R-17`)

1. **`SANITY_API_WRITE_TOKEN` vive SOLO en `.env.local` durante la migración:**
   - **NUNCA** configures `SANITY_API_WRITE_TOKEN` en Vercel (ni en Preview ni en Production).
   - **NUNCA** subas `.env.local`, archivos `backup-*.tar.gz` ni `*.ndjson` a git (protegidos en `.gitignore`).
2. **Permisos mínimos:** crea el token en **Sanity Manage → Project → API → Tokens** con rol **Editor** exclusivamente para esta ejecución.
3. **Revocación inmediata:** en cuanto termine la verificación del paso 6, **revoca/elimina** `SANITY_API_WRITE_TOKEN` en Sanity Manage y bórralo de `.env.local`.
4. **Defensas del script frente a contenido remoto (`R-17`):**
   - Allowlist anti-SSRF estricta (`https://7dmc.ae` y `https://www.7dmc.ae`, puerto `443`, validación manual en cada redirección máx. 3 saltos).
   - Límite de descarga por *streaming* (`10 MB`) y timeout de `15 s`.
   - Allowlist MIME de imágenes raster (`jpeg`, `png`, `webp`, `gif`, `avif`), rechazando `image/svg+xml` y `text/html`.
   - Redacción automática de secretos y cabeceras `Authorization` / `Bearer` en todos los logs y errores.

---

## 3. Backup obligatorio previo (`R-18`)

Antes de ejecutar `--apply`, toma un snapshot completo del dataset de Sanity usando **el CLI local fijado en el lockfile** (NO `pnpm dlx`):

```bash
pnpm exec sanity datasets export production backup-pre-t10-YYYYMMDD.tar.gz -p <PROJECT_ID>
```

> Comprueba que el archivo `backup-pre-t10-YYYYMMDD.tar.gz` se creó correctamente y guárdalo en local fuera de git (`.gitignore` bloquea `backup-*.tar.gz` y `*.ndjson`).

---

## 4. Ejecución segura (paso a paso)

### Paso 1 — Simulación sin escritura (`--dry-run`)

Valida los 179 artículos, sus categorías, bloques Portable Text, tiempos de lectura y metadatos SEO contra el esquema de Sanity **sin escribir nada**:

```bash
pnpm migrate:blog:dry-run
```

*(También puede probarse 100 % offline con un archivo JSON local: `pnpm migrate:blog:dry-run -- --input ruta/fixture.json`.)*

Revisa el resumen JSON impreso en consola (`categoriesCount`, `postsCount`, `fallbackCoversCount`, `warnings`).

### Paso 2 — Aplicar migración real (`--apply --confirm-backup`)

Con `.env.local` configurado (`NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET=production` y `SANITY_API_WRITE_TOKEN`) y el backup del paso 3 ya guardado:

```bash
node --env-file-if-exists=.env.local --experimental-strip-types scripts/migrate-blog-to-sanity.ts --apply --confirm-backup
```

Orden de escritura garantizado para respetar referencias fuertes en Sanity:
1. Comitea **todas** las categorías `blogCategory-*` en lotes de 20 (`createOrReplace`), incluyendo la categoría garantizada `blogCategory-clinic-journal`.
2. Resuelve/sube las portadas en Sanity CDN deduplicando por `sha1hash` (la portada local de respaldo `public/images/editorial/hero-clinic.jpg` se sube una sola vez por ejecución). En re-ejecuciones conserva la portada ya guardada salvo que se pase `--force-images`.
3. Comitea los documentos `post-wp-*` en lotes de 20 (`createOrReplace`).

---

## 5. Plan completo de vuelta atrás (Rollback)

> **Importante sobre Sanity:** `datasets import --replace` sobrescribe documentos existentes con el mismo `_id`, **pero NO elimina documentos nuevos** creados después del backup. Por eso el rollback se hace siempre en **dos pasos en orden inverso**.

### Paso A — Limpiar documentos creados por la migración (orden inverso)

```bash
node --env-file-if-exists=.env.local --experimental-strip-types scripts/migrate-blog-to-sanity.ts --rollback --confirm-rollback
```

El modo `--rollback --confirm-rollback`:
1. Elimina primero todos los artículos `post-wp-*` (liberando las referencias fuertes).
2. Elimina después únicamente los documentos `blogCategory-*` que queden con **cero referencias activas** (`count(*[references(^._id)]) == 0`).

### Paso B — Restaurar el snapshot exacto previo

```bash
pnpm exec sanity datasets import backup-pre-t10-YYYYMMDD.tar.gz -p <PROJECT_ID> -d production --replace
```

---

## 6. Verificación post-migración y cierre de seguridad

1. Abre `/studio` y comprueba que:
   - Aparecen los 179 artículos publicados con portada visible y texto `alt` completo.
   - No hay errores de validación en los campos `slug`, `excerpt`, `body`, `category`, `publishedAt`, `readTimeMinutes` ni `seo`.
2. Abre `/blog` y verifica búsqueda, filtro por categoría y lectura de varios artículos (incluido `/blog/ar-post-2091`).
3. Comprueba una muestra de redirecciones SEO `301` (`src/lib/seo/redirects.ts` activas en `next.config.ts`):
   - `/blogs/` → `/blog` (`301`)
   - `/medical-services/dentistry` → `/services/dental-care` (`301`)
   - `/doctor-profile/dr-nycole-echeverry-plastic-surgeon-dubai` → `/doctors/dr-nycole-echeverry-alvis` (`301`)
   - `/invisalign-in-dubai` → `/blog/invisalign-in-dubai` (`301`)
   - `/enquire-now` → `/#book-cta` (`307` temporal hasta `T-11`)
4. **Revoca inmediatamente `SANITY_API_WRITE_TOKEN`** en **Sanity Manage → API → Tokens** y elimínalo de `.env.local`.
