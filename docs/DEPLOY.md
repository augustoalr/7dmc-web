# Despliegue y Operación — 7DMC Web Redesign (`7dmc.ae`)

Última actualización: `2026-12-01` · Nivel de riesgo actual: **2** *(sube a **3** en `T-13` al pasar a producción comercial con pacientes reales)*

> **Regla `R-11`:** este documento contiene únicamente **NOMBRES** de variables de entorno, nunca valores reales ni credenciales. Los secretos viven solo en los paneles de Vercel / Sanity / Resend o en `.env.local` (ignorado por git).

---

## 1. Entornos del proyecto

| Entorno | URL | Rama / Origen | Datos y comportamiento | Plan / Riesgo |
|---|---|---|---|---|
| **Local** | `http://localhost:3000` | Rama de trabajo local | `.env.local` (nunca en git). Si Sanity no está configurado, muestra datos de ejemplo con banner visible (`Sample data`, `R-10`). | Local / Desarrollo |
| **Preview** | `https://<proyecto>-git-<rama>-<scope>.vercel.app` | Cada Pull Request en GitHub | Despliegue automático por PR con datos de prueba o `Sample data` con banner visible (`R-10`). Sirve para pruebas en móvil antes del merge (`R-18`). | Vercel Hobby / Riesgo 2 |
| **Producción Demo** | `https://<proyecto>.vercel.app` | Rama `main` (solo tras merge con CI `verify` en verde) | Demo funcional para validación interna y aprobación del cliente de 7DMC (sin pacientes reales ni dominio comercial). | Vercel Hobby (solo uso no comercial) / Riesgo 2 |
| **Producción Comercial futura** | `https://7dmc.ae` | Rama `main` (activación exclusiva en `T-13`) | Sitio público con pacientes reales, páginas legales aprobadas, dominio verificado en Resend y alertas de disponibilidad. | **Vercel Pro** o **Cloudflare Pages** / **Riesgo 3** |

---

## 2. Configuración exacta en Vercel (paso a paso para Augusto)

1. Inicia sesión en [Vercel](https://vercel.com/) con tu cuenta personal (no ejecutar `vercel login` desde agentes ni guardar tokens en el repositorio).
2. Pulsa **Add New → Project** e importa el repositorio GitHub **`augustoalr/7dmc-web`**.
3. Verifica estos ajustes exactos en **Build and Development Settings**:
   - **Framework Preset:** `Next.js`
   - **Root Directory:** `./` (raíz del repositorio)
   - **Node.js Version:** `22.x` *(requisito en `package.json`: `node >= 22.12.0`)*
   - **Install Command:** `pnpm install --frozen-lockfile` *(requisito: `pnpm >= 10.0.0`)*
   - **Build Command:** `pnpm build`
   - **Output Directory:** *(dejar por defecto de Next.js)*
4. Configura en **Project Settings → Environment Variables** únicamente las variables necesarias para el entorno correspondiente (ver matriz en la sección 3).
5. Comprueba en **Project Settings → Git** que:
   - Cada Pull Request genera automáticamente un **Preview Deploy** con URL propia.
   - La rama de producción es `main`, protegida en GitHub con el check obligatorio **`verify`** (nunca push directo a `main`).
6. Al completar el primer despliegue, verifica el checklist de la sección 5 en móvil (`390px`) y escritorio (`R-18`).

---

## 3. Matriz de variables de entorno (sincronizada 1:1 con `.env.example` y `SECURITY.md`)

Solo se listan **nombres de variables**, nunca valores reales.

| Variable | Clasificación | Obligatoria | Tarea de activación | Entornos en Vercel | Uso |
|---|---|---|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Pública (navegador) | Recomendada (obligatoria en Preview / Prod) | `T-03` | Preview, Production *(y `.env.local` en Local)* | URL base canónica del sitio para metadatos y enlaces absolutos. |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | Pública (navegador) | Obligatoria para CMS real *(sin ella, modo `Sample data`)* | `T-03` | Preview, Production *(y `.env.local` en Local)* | Identificador público del proyecto Sanity. |
| `NEXT_PUBLIC_SANITY_DATASET` | Pública (navegador) | Obligatoria *(por defecto `production`)* | `T-03` | Preview, Production *(y `.env.local` en Local)* | Nombre del dataset de Sanity (ej. `production`). |
| `NEXT_PUBLIC_WHATSAPP_ARJAN` | Pública (navegador) | Obligatoria al activar CTAs de WhatsApp | `T-04` / `T-11` | Preview, Production *(y `.env.local` en Local)* | Número de WhatsApp público de la sede Arjan (formato internacional sin símbolos). |
| `NEXT_PUBLIC_WHATSAPP_JUMEIRAH` | Pública (navegador) | Obligatoria al activar CTAs de WhatsApp | `T-04` / `T-11` | Preview, Production *(y `.env.local` en Local)* | Número de WhatsApp público de la sede Jumeirah (formato internacional sin símbolos). |
| `SANITY_API_READ_TOKEN` | Privada (solo servidor) | **Opcional** | `T-03` *(solo si se usa dataset privado o borradores)* | Preview, Production *(solo si aplica)* | Token de solo lectura en servidor para borradores/previews. Si el dataset es público, puede dejarse sin definir. |
| `SANITY_API_WRITE_TOKEN` | Privada (solo servidor) | Puntual solo en seed / migración | `T-10` / `T-12B` | **NUNCA en Vercel** *(solo `.env.local` temporal)* | Escritura puntual para carga inicial clínica (`T-12B`) y migración de artículos (`T-10`) en Sanity. |
| `SANITY_REVALIDATE_SECRET` | Privada (solo servidor) | Obligatoria para revalidación instantánea | `T-03` | Preview, Production | Secreto compartido HMAC para verificar firmas del webhook de Sanity en `POST /api/revalidate`. |
| `RESEND_API_KEY` | Privada (solo servidor) | Obligatoria para envío de citas | `T-11` | Preview, Production *(y `.env.local` en Local)* | Clave de API de Resend usada exclusivamente en servidor (`POST /api/appointments`). |
| `APPOINTMENTS_TO_EMAIL` | Privada (solo servidor) | Obligatoria para envío de citas | `T-11` | Preview, Production *(y `.env.local` en Local)* | Buzón de recepción clínica que recibe las solicitudes de cita. |
| `APPOINTMENTS_FROM_EMAIL` | Privada (solo servidor) | Obligatoria para envío de citas | `T-11` | Preview, Production *(y `.env.local` en Local)* | Dirección remitente verificada en Resend desde la que salen los correos de citas. |
| `DEMO_ACCESS_PASSWORD` | Privada (solo servidor) | **Opcional** *(solo demo privada)* | `T-12L` | Preview, Production Demo *(eliminar antes de producción comercial)* | Clave temporal que activa la pantalla de acceso `/preview-access` para toda la web y bloquea rastreadores (`noindex` + `robots.txt`). |
| `DEMO_ANONYMIZE_DOCTORS` | Privada (solo servidor) | **Opcional** *(solo demo privada)* | `T-12L` | Preview, Production Demo *(eliminar antes de producción comercial)* | Bandera (`true` o `1`) que sustituye temporalmente nombres, slugs, biografías, autorías de blog, testimonios y retratos reales de doctores por perfiles genéricos neutros y bloquea `/images/doctors/*` con `404`. |

> **Advertencia crítica sobre `SANITY_API_WRITE_TOKEN`:** esta variable **NUNCA** debe configurarse en Vercel (ni en Preview ni en Production). Solo se crea puntualmente para `T-10` / `T-12B`, se coloca únicamente en `.env.local` para ejecutar los scripts de carga inicial (*seed*) y migración en local y se **revoca inmediatamente** en el panel de Sanity al terminar. Consulta el procedimiento completo de backup, ejecución y rollback en `docs/MIGRACION-BLOG.md`.

---

## 4. Conexión segura de Sanity CMS con Vercel

### 4.1 Orígenes CORS en Sanity (seguridad crítica)

En **Sanity Manage → Project → API → CORS origins**, añade **únicamente orígenes exactos** con la casilla **`Allow credentials`** activada para que el equipo pueda iniciar sesión en `/studio`:

- `http://localhost:3000` *(desarrollo local)*
- `https://<proyecto>.vercel.app` *(Producción Demo en Vercel)*
- `https://7dmc.ae` *(Producción Comercial futura en `T-13`)*
- URL exacta de una Preview concreta **solo de forma temporal** si se necesita probar `/studio` en ese PR, eliminándola al cerrar la prueba.

> **PROHIBICIÓN EXPLÍCITA:** **NUNCA** añadas el comodín global `https://*.vercel.app` con `Allow credentials` activado. Ese comodín permitiría que cualquier web de terceros alojada en cualquier subdominio de Vercel utilizara la sesión autenticada de un editor de 7DMC contra la API de Sanity.

### 4.2 Webhook de revalidación (`POST /api/revalidate`)

En **Sanity Manage → Project → API → Webhooks**, crea un webhook con esta configuración exacta alineada con `src/app/api/revalidate/route.ts` y `src/lib/cms/revalidation.ts`:

- **URL:** `https://<dominio>/api/revalidate` *(sustituir `<dominio>` por `<proyecto>.vercel.app` en Demo o `7dmc.ae` en Producción Comercial; jamás añadir `?secret=...` en la URL)*.
- **HTTP method:** `POST`
- **Trigger on:** `Create`, `Update`, `Delete`
- **Dataset:** `production`
- **Secret (firma HMAC `sanity-webhook-signature`):** exactamente el mismo valor guardado en `SANITY_REVALIDATE_SECRET` en Vercel. El endpoint valida la firma criptográfica con `parseBody` de `next-sanity/webhook` y rechaza cualquier intento por query string (`401`).
- **Filter (filtro GROQ exacto — allowlist de los 8 tipos del esquema):**

```groq
_type in ["siteSettings", "branch", "service", "doctor", "offer", "insurancePartner", "blogCategory", "post"]
```

- **Projection (proyección mínima exacta — evita enviar documentos completos o assets que devolverían `400`):**

```groq
{"_type": _type, "slug": slug.current}
```

---

## 5. Verificación post-deploy (checklist rápido)

Ejecuta esta comprobación tras el primer despliegue y tras cada despliegue relevante:

1. **Endpoint de salud (`GET /api/health`):**
   - Devuelve HTTP **`200`**.
   - Incluye cabecera **`Cache-Control: no-store, max-age=0`**.
   - Devuelve únicamente el JSON mínimo: `{"status":"ok","cmsConfigured":true}` *(o `false` si Sanity aún no tiene variables configuradas)*.
   - Comprobar que no expone `projectId`, `dataset`, tokens, versiones internas ni datos personales.
2. **Portada (`/`) en móvil (`390px`) y escritorio:**
   - Carga limpia sin pantallas en blanco ni errores `5xx`.
   - Si Sanity no está configurado, se muestra el banner visible de `Sample data` (`R-10`).
3. **Panel editorial (`/studio`):**
   - Metadatos `robots: noindex, nofollow` presentes.
   - Sin variables de Sanity, muestra el estado seguro de configuración pendiente (sin revelar secretos).
   - Con variables de Sanity y CORS exacto configurado, muestra la pantalla de acceso/login de Sanity.
4. **Cabeceras HTTP de seguridad (definidas en `next.config.ts`):**
   - `X-Content-Type-Options: nosniff`
   - `Referrer-Policy: strict-origin-when-cross-origin`
   - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
   - `X-Frame-Options: SAMEORIGIN`
   - Sin cabecera `X-Powered-By` (`poweredByHeader: false`).

---

## 6. Procedimiento de Rollback (vuelta atrás rápida)

Si un despliegue introduce un fallo visible, un error `5xx` o un problema de configuración:

### Opción A — Instant Rollback en Vercel (< 2 minutos)
1. Abre **Vercel Dashboard → Proyecto `7dmc-web` → Deployments**.
2. Localiza el último despliegue sano marcado como estable (con commit verificado en `main`).
3. Abre el menú `...` del despliegue sano y selecciona **Instant Rollback** *(o **Promote to Production**)*.
4. Confirma el cambio: el tráfico vuelve al artefacto anterior en segundos sin esperar una nueva compilación.

### Opción B — Vuelta atrás en código (permanente)
1. Nunca hagas `git push --force` a `main` (la rama está protegida).
2. Crea una rama nueva desde `main` y revierte el commit problemático:
   ```bash
   git checkout main
   git pull
   git checkout -b revert-t-xx-incidente
   git revert <sha>
   ```
3. Ejecuta `pnpm verify` en local, abre Pull Request contra `main` y espera el check `verify` en verde antes de fusionar.

### Verificación inmediata post-rollback
- Comprobar `GET https://<dominio>/api/health` → HTTP `200` y `{"status":"ok",...}`.
- Comprobar la portada `/` en móvil (`390px`) y escritorio verificando que el síntoma desapareció.
- Documentar el incidente y la causa raíz antes de volver a desplegar el cambio corregido.

---

## 7. Modo Demo Privada (clave temporal + anonimización de doctores)

Antes de enseñar la demo a terceros o mientras se aprueban retratos y nombres del equipo médico, puedes activar de forma 100 % reversible las dos protecciones de solo servidor añadidas en `T-12L` sin modificar código ni borrar fotos del repositorio:

### Cómo activar en Vercel
1. Abre **Vercel Dashboard → Proyecto `7dmc-web` → Settings → Environment Variables**.
2. Añade (solo nombres aquí; escribe los valores directamente en Vercel, nunca en git):
   - `DEMO_ACCESS_PASSWORD`: define una clave temporal robusta para exigir acceso mediante `/preview-access` en toda la web (con cookie `HttpOnly` firmada con HMAC-SHA256, `X-Robots-Tag: noindex, nofollow` y `robots.txt` en modo `Disallow: /`).
   - `DEMO_ANONYMIZE_DOCTORS`: establece el valor `true` para mostrar perfiles genéricos (`Clinical Specialist 01`..`16`, slugs `specialist-01`..`16`, fotos editoriales neutras, testimonios y autorías de blog anonimizadas) y devolver `404` directo en `/images/doctors/*` y en `/_next/image` apuntando a retratos de doctores.
3. **Importante — Redeploy obligatorio:** tras añadir, rotar o eliminar cualquier variable de entorno en Vercel, ejecuta un **Redeploy** en el último despliegue para que los cambios entren en vigor en el entorno activo.
4. Si necesitas revocar sesiones anteriores al instante, cambia el valor de `DEMO_ACCESS_PASSWORD` en Vercel y haz **Redeploy**: todas las cookies emitidas con la clave anterior quedarán invalidadas inmediatamente.

### Cómo desactivar en 30 segundos al pasar a producción
1. En **Vercel Dashboard → Settings → Environment Variables**, elimina `DEMO_ACCESS_PASSWORD` y `DEMO_ANONYMIZE_DOCTORS` (o déjalas vacías).
2. Pulsa **Redeploy** en el despliegue activo de `main`.
3. En segundos la web vuelve a ser pública con todos los perfiles, nombres, biografías, fotos reales de `public/images/doctors/`, `robots.txt` público y `sitemap.xml` completo.

---

## 8. Límites de planes gratuitos y transición comercial (`T-13`)

Antes de apuntar el dominio real **`7dmc.ae`** con pacientes reales (subida a **Nivel de Riesgo 3** en `T-13`), revisa estos límites y decisiones de cuenta (decisión del dueño del producto):

### Vercel Hobby → Vercel Pro o Cloudflare Pages
- **Vercel Hobby (actual en demo):** es gratuito, pero sus términos de servicio restringen el plan **estrictamente a uso no comercial** (solo demo, prototipo y validación interna).
- **Obligatorio antes de producción comercial (`T-13`):** migrar a **Vercel Pro** (~\$20/mes por asiento) o evaluar despliegue en **Cloudflare Pages** (con soporte comercial), configurar dominio `7dmc.ae` con HTTPS gestionado, activar monitorización/alertas de errores y validar el rollback.

### Sanity Free
- Adecuado para demo y tráfico inicial de una clínica, pero vigila sus cuotas gratuitas:
  - Número de usuarios/asientos editores incluidos en el plan gratuito.
  - Cuota mensual de peticiones API, tráfico de CDN (imágenes optimizadas con `next/image` y recorte `hotspot`) y ancho de banda.
- Revisa periódicamente los usuarios y roles en `/studio` aplicando principio de permisos mínimos (`R-16`).

### Resend Free (`T-11` y `T-13`)
- El plan gratuito incluye cuotas diarias y mensuales de envío suficientes para pruebas y volumen inicial de citas, pero requiere vigilar el tope diario si crecen las solicitudes.
- **Antes de producción comercial (`T-13`):** verificar el dominio **`7dmc.ae`** en Resend configurando los registros DNS **SPF** y **DKIM** correspondientes, y usar una dirección corporativa verificada en `APPOINTMENTS_FROM_EMAIL` para evitar rebotes o carpeta de spam.
