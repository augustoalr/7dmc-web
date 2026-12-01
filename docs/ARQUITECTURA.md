# ARQUITECTURA — 7DMC Web Redesign

Última actualización: `2026-12-01`

## Diagrama

```mermaid
flowchart LR
    P["Paciente (Móvil / Desktop)"] --> W["Web Pública: Next.js App Router (Vercel)"]
    E["Equipo 7DMC (No técnico)"] --> ST["Sanity Studio (/studio)"]
    ST --> CMS[("Sanity CMS + CDN Imágenes")]
    CMS -->|"GROQ + ISR Revalidación"| W
    W -->|"POST /api/appointments"| API["BookingAdapter (Servidor)"]
    API --> RS["Resend (Email recepción)"]
    W -->|"Enlace pre-rellenado"| WA["WhatsApp Clínica (Arjan / Jumeirah)"]
    API -.->|"Futuro (sin cambiar UI)"| HIS["Software Clínico / Agenda Online"]
```

## Componentes y Separación de Responsabilidades

| Capa / Pieza | Qué hace | Ruta prevista |
|---|---|---|
| **UI de presentación** | Componentes visuales "tontos" (solo renderizan props), basados en tokens semánticos y resilientes (Loading, Error, Empty, Overflow). | `src/components/` |
| **Páginas y Rutas** | Next.js App Router (Server Components por defecto), SEO/metadata, redirecciones y layouts. | `src/app/` |
| **Capa de Internacionalización (`i18n`)** | Diccionarios centralizados de textos visibles (inglés en MVP, preparado para árabe `RTL`). | `src/i18n/` |
| **Wrapper de CMS** | Interfaz única de lectura y mapeo de tipos hacia Sanity (`getDoctors`, `getServices`, `getPosts`, `getOffers`, etc.). Aísla la UI del proveedor. | `src/lib/cms/` |
| **Wrapper de Citas** | Lógica de validación (`zod`) e interfaz `BookingProvider` (implementación inicial `ResendBookingProvider` + generador de URLs WhatsApp). | `src/lib/booking/` |
| **Panel Autoadministrable** | Sanity Studio embebido en `/studio` + definición de esquemas y validaciones editoriales. | `src/sanity/` |

## Modelo de contenidos (Sanity CMS)

| Tipo de documento | Clave / Identificador | Campos principales | Quién lee / escribe |
|---|---|---|---|
| `siteSettings` | singleton | Nombre marca, teléfonos globales, licencias DHA/MOH, enlace Tabby, redes sociales | Lectura pública / Escritura solo editores autenticados en Studio |
| `branch` | `slug` (`arjan`, `jumeirah`) | Nombre, dirección exacta, mapa (coords/embed), teléfonos, WhatsApp, horarios, estado | Lectura pública / Escritura editores Studio |
| `service` | `slug` | Título, categoría, resumen, descripción rica, tratamientos, FAQs, imagen (`alt` obligatorio), sedes, destacado | Lectura pública / Escritura editores Studio |
| `doctor` | `slug` | Nombre, foto (con `hotspot` facial y `alt`), cargo, especialidades (ref), sedes (ref), idiomas, bio, orden, activo | Lectura pública / Escritura editores Studio |
| `offer` | `slug` | Título, descripción, etiqueta precio/descuento, servicio (ref), sedes (ref), fecha inicio/fin, interruptor `active` | Lectura pública / Escritura editores Studio |
| `insurancePartner` | `_id` | Nombre aseguradora, logo optimizado (`alt`), nivel/cobertura, orden | Lectura pública / Escritura editores Studio |
| `blogCategory` | `slug` | Nombre categoría, descripción | Lectura pública / Escritura editores Studio |
| `post` | `slug` | Título, portada (`alt` obligatorio), extracto, cuerpo Portable Text, categoría (ref), autor doctor (ref opcional), sedes, fecha publicación, tiempo de lectura, SEO | Lectura pública / Escritura editores Studio |

## Flujos importantes
1. **Edición por personal no técnico:** El equipo entra a `/studio` → edita un médico, oferta o artículo → pulsa *Publish* → Sanity dispara webhook a `/api/revalidate` (verificado con `SANITY_REVALIDATE_SECRET`) → Next.js refresca solo las páginas afectadas en segundos.
2. **Solicitud de cita inteligente:** Paciente elige Sede (`Arjan`/`Jumeirah`) → elige Especialidad o Doctor → selecciona fecha/franja y datos de contacto → `POST /api/appointments` valida datos y antispam en servidor → `BookingProvider` envía correo a recepción vía Resend (sin loggear PII) y devuelve confirmación + opción de abrir WhatsApp con el resumen pre-rellenado.
3. **Migración SEO sin pérdidas:** URLs antiguas de WordPress (`/blogs/`, `/enquire-now/`, `/medical-services/...`) redirigen con código HTTP `301` hacia las rutas limpias nuevas.

## Decisiones técnicas (ADRs)
- Ver `docs/adr/0001-stack.md` (elección de Next.js + Sanity + Resend + Vercel).
