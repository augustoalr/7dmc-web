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

---

## 7. Carga inicial completa de la clínica (`seed:clinic`)

El script idempotente `scripts/seed-clinic-to-sanity.ts` (`T-12B [DELICADA]`) carga el catálogo base completo de 7DMC en Sanity CMS (**54 documentos deterministas**: `1` `siteSettings`, `2` `branch`, `17` `service`, `16` `doctor`, `3` `offer` vigentes y `15` `insurancePartner` sin repetir la tira de logos), subiendo y deduplicando por `sha1hash` las imágenes locales de `public/images/` y limpiando cualquier texto de muestra (`sample`).

### Paso 1 — Backup obligatorio previo (`R-18`)

Antes de ejecutar `--apply`, exporta el dataset actual con el CLI local fijado en el lockfile:

```bash
pnpm exec sanity datasets export production backup-pre-seed-YYYYMMDD.tar.gz -p <PROJECT_ID>
```

### Paso 2 — Simulación sin escritura (`--dry-run`)

Comprueba localmente (sin escribir en Sanity) tanto el seed clínico como la migración del blog:

```bash
pnpm seed:clinic:dry-run
pnpm migrate:blog:dry-run
```

Verifica que `seed:clinic:dry-run` informa `54` documentos validados, `19` imágenes locales únicas comprobadas en disco y `0` errores.

### Paso 3 — Aplicar en orden estricto (`seed` → `blog`)

Con `.env.local` configurado temporalmente en local (`NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET=production` y `SANITY_API_WRITE_TOKEN`, **nunca en Vercel**) y el backup del paso 1 guardado:

```bash
node --env-file-if-exists=.env.local --experimental-strip-types scripts/seed-clinic-to-sanity.ts --apply --confirm-backup
node --env-file-if-exists=.env.local --experimental-strip-types scripts/migrate-blog-to-sanity.ts --apply --confirm-backup
```

Orden interno garantizado de referencias fuertes en `seed:clinic`:
`siteSettings` → `branch` → `service` → `doctor` → `offer` → `insurancePartner` (lotes de 20 con `createOrReplace`).

### Paso 3B — Actualización segura solo de doctores (`--only-doctors`, `T-12F`)

Cuando ya existan en Sanity las sedes (`seed-branch-*`) y los servicios (`seed-service-*`) y necesites refrescar únicamente los 16 perfiles oficiales de doctores (incluyendo `areasOfExpertise`, idiomas y biografía completa):

1. **Simulación sin escritura (sin `.env.local`):**

```bash
node --experimental-strip-types scripts/seed-clinic-to-sanity.ts --dry-run --only-doctors
```

Verifica que valida los `16` doctores (`counts.doctors: 16`, `counts.total: 16`) y sus `16` retratos locales (`uniqueLocalImagesCount: 16`) sin escribir en Sanity.

2. **Aplicación segura con backup previo (`--confirm-backup` obligatorio):**

```bash
node --env-file-if-exists=.env.local --experimental-strip-types scripts/seed-clinic-to-sanity.ts --apply --only-doctors --confirm-backup
```

- **Prerrequisito verificado automáticamente antes de subir imágenes:** el script consulta `*[_id in $ids && _type in ["branch", "service"]]._id` en Sanity antes de tocar ningún *asset*; si falta alguna sede `seed-branch-*` o servicio `seed-service-*` referenciado, aborta inmediatamente listando los `_id` faltantes (cero *assets* huérfanos y cero escrituras parciales).
- **Alcance de sobrescritura:** `--apply --only-doctors` refresca intencionalmente los 16 documentos `seed-doctor-*` mediante `createOrReplace` (reutilizando sus retratos por `sha1hash`), **sin tocar** `siteSettings`, `branch`, `service`, `offer`, `insurancePartner` ni ningún doctor creado manualmente en `/studio`.
- **Combinación prohibida:** **nunca** combines `--rollback` con `--only-doctors` (`--rollback --only-doctors` es rechazado explícitamente por el CLI y por `runClinicSeed`); para revertir el catálogo completo usa siempre el rollback en orden inverso del Paso 4.

### Paso 3C — Actualización segura solo de servicios (`--only-services`, `T-12I`)

Cuando ya existan en Sanity las sedes (`seed-branch-*`) y necesites refrescar únicamente las 17 especialidades oficiales (con descripción estructurada en Portable Text, tratamientos y FAQs reales de `7dmc.ae`):

1. **Simulación sin escritura (sin `.env.local`):**

```bash
node --experimental-strip-types scripts/seed-clinic-to-sanity.ts --dry-run --only-services
```

Verifica que valida los `17` servicios (`counts.services: 17`, `counts.total: 17`) y sus `3` imágenes locales editoriales (`uniqueLocalImagesCount: 3`) sin escribir en Sanity.

2. **Aplicación segura con backup previo (`--confirm-backup` obligatorio):**

```bash
node --env-file-if-exists=.env.local --experimental-strip-types scripts/seed-clinic-to-sanity.ts --apply --only-services --confirm-backup
```

- **Prerrequisito verificado automáticamente antes de subir imágenes:** el script consulta `*[_id in $ids && _type == "branch"]._id` en Sanity antes de tocar ningún *asset*; si falta alguna sede `seed-branch-*` referenciada, aborta inmediatamente listando los `_id` faltantes (cero *assets* huérfanos y cero escrituras parciales).
- **Alcance de sobrescritura:** `--apply --only-services` refresca intencionalmente los 17 documentos `seed-service-*` mediante `createOrReplace` (reutilizando sus 3 imágenes editoriales por `sha1hash`), **sin tocar** `siteSettings`, `branch`, `doctor`, `offer`, `insurancePartner` ni ningún servicio creado manualmente en `/studio`.
- **Combinaciones prohibidas:** **nunca** combines `--only-services` con `--rollback` ni con `--only-doctors` (ambas combinaciones son rechazadas explícitamente por el CLI y por `runClinicSeed`); para revertir el catálogo completo usa siempre el rollback en orden inverso del Paso 4.

### Paso 4 — Rollback completo en orden inverso

Si necesitas deshacer tanto el blog como la carga inicial, ejecuta siempre los borrados en orden inverso y restaura el backup al final:

```bash
node --env-file-if-exists=.env.local --experimental-strip-types scripts/migrate-blog-to-sanity.ts --rollback --confirm-rollback
node --env-file-if-exists=.env.local --experimental-strip-types scripts/seed-clinic-to-sanity.ts --rollback --confirm-rollback
pnpm exec sanity datasets import backup-pre-seed-YYYYMMDD.tar.gz -p <PROJECT_ID> -d production --replace
```

El rollback de `seed:clinic` elimina únicamente documentos con prefijo `seed-*` y cero referencias activas (`count(*[references(^._id)]) == 0`) en orden inverso (`seed-offer-*` → `seed-insurance-*` → `seed-doctor-*` → `seed-service-*` → `seed-branch-*`), preservando `siteSettings` (que se restaura con `datasets import --replace`).

### Paso 5 — Revisión editorial obligatoria para Augusto (`R-10`, `R-11`)

Al terminar la carga inicial en Sanity:

1. Abre `/studio` y **reemplaza los teléfonos y WhatsApp de marcador de posición** en `Site Settings` y en las sedes **Arjan** y **Jumeirah** (sustituyendo `+971 4 000 0001`, `+971 4 000 0002`, `+971500000001` y `+971500000002` por los números reales de 7DMC).
2. En `/studio → Site Settings`, rellena los números reales de licencia **`DHA License`** y **`MOH License`** (el seed los omite a propósito para no publicar datos ficticios).
3. Opcionalmente, sube los logos individuales de aseguradoras en `/studio → Insurance Partner` (cada logo requiere texto alternativo `alt` de al menos 3 caracteres; mientras estén vacíos, la web muestra la tira compuesta oficial).
4. **Revoca inmediatamente `SANITY_API_WRITE_TOKEN`** en **Sanity Manage → API → Tokens** y bórralo de tu `.env.local`.
