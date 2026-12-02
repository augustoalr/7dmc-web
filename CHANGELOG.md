# Changelog — 7DMC Web Redesign (`7dmc.ae`)

Todos los cambios notables de este proyecto se documentan en este archivo.
El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el versionado sigue [SemVer](https://semver.org/lang/es/).

## [0.1.0] - 2026-12-02

Primera demo funcional completa de la nueva web de **7 Dimensions Medical Centre** (`Arjan` y `Jumeirah`, Dubái), lista para validación manual final del dueño del producto (Augusto) y presentación al cliente de 7DMC antes del paso a producción comercial (`T-13`).

### Añadido

- **Base técnica, diseño semántico e i18n (`T-01`):** Inicialización de Next.js (App Router) + TypeScript + Tailwind CSS con `pnpm`, tokens semánticos verificados con contraste WCAG AA (`src/styles/tokens.ts`), capa `i18n` en inglés preparada para árabe (`RTL`), componentes resilientes (`Loading`, `Error`, `Empty`, desbordamiento de texto) y pipeline automático `pnpm verify` (`lint + typecheck + test + build`).
- **CMS autoadministrable Sanity en `/studio` (`T-02`):** Panel visual privado para personal no técnico con 8 esquemas validados (`siteSettings`, `branch`, `service`, `doctor`, `offer`, `insurancePartner`, `blogCategory`, `post`), `alt` obligatorio en imágenes, recorte facial (`hotspot`), wrapper desacoplado `src/lib/cms/`, aviso transparente de `Sample data` cuando no hay credenciales (`R-10`) y revalidación instantánea segura en `/api/revalidate`.
- **Despliegue continuo y documentación operativa (`T-03`):** Documentación `docs/DEPLOY.md` (entornos Local/Preview/Producción, plan de rollback, límites de planes gratuitos y transición comercial), endpoint `/api/health` y despliegue automático en Vercel Preview.
- **Rediseño *Quiet Luxury Editorial* y Portada (`T-04`, `T-04B`):** Paleta real de `7dmc.ae` (carbón, perla, blanco y acento bronce AA), tipografía editorial `Cormorant Garamond` + `Montserrat`, logo oficial, Tabby charcoal, guía de fotografía (`docs/FOTOGRAFIA.md`), cabecera translúcida, menú móvil sin solapamientos, Hero *full-bleed* *mobile-first* con selector `Arjan | Jumeirah`, CTAs píldora y modal bajo demanda `Play Clinic Film`.
- **Sedes y Directorio de Aseguradoras (`T-05`):** Páginas `/locations`, `/locations/arjan` y `/locations/jumeirah` con datos corregidos (sin erratas heredadas), mapas cargados bajo demanda y enlaces `tel:`/WhatsApp; directorio buscable `/insurance` con las 15 aseguradoras aceptadas y bloque de pago flexible con Tabby.
- **Directorio de 17 Especialidades (`T-06`):** Catálogo filtrable en `/services` (disciplina, sede y búsqueda) y plantillas dinámicas `/services/[slug]` con 3 especialidades completas de muestra (Dental Care, Dermatology & Aesthetics y Family Medicine), tratamientos, FAQs accesibles en acordeón, doctores asociados y CTA contextual de cita/WhatsApp.
- **Equipo Médico real (`T-07`):** Directorio filtrable `/doctors` y perfiles individuales `/doctors/[slug]` con los 16 profesionales reales de 7DMC, retratos optimizados con recorte facial (`hotspot`), idiomas y reserva directa con el especialista preseleccionado.
- **Ofertas administrables y página `Careers` (`T-08`):** Sección `/offers` y bloque condicional en portada que filtran automáticamente promociones activas y vigentes por fecha; página editorial `/careers` con envío directo de CV por correo (`mailto:`) y enlace en pie de página.
- **Blog editorial completo (`T-09`):** Listado `/blog` con buscador, filtros por categoría y sede, paginación y portadas limpias con fallback editorial; vista de artículo `/blog/[slug]` con Portable Text, tiempo de lectura, ficha del doctor autor, artículos relacionados, Open Graph y JSON-LD `Article`.
- **Migración WP → Sanity y Redirecciones SEO `301` (`T-10`):** Script idempotente y auditable para migrar los 179 artículos reales auditados desde WordPress (`7dmc.ae`) a Sanity con limpieza de HTML/Elementor y plan de vuelta atrás, más tabla completa de redirecciones permanentes `301` en `next.config.ts` cubriendo rutas heredadas (`/blogs/`, `/enquire-now/`, `/medical-services/...`, `/doctor-profile/...` y artículos previos).
- **Flujo inteligente de citas + WhatsApp contextual + API (`T-11`):** Asistente en 3 pasos en `/book` (Sede → Especialidad/Doctor/Oferta → Fecha en horario de Dubái, franja y contacto) con preselección por URL, enlace de WhatsApp pre-rellenado por sede, wrapper `BookingProvider` (`src/lib/booking/`) preparado para futuro software clínico y endpoint seguro `POST /api/appointments` con validación `zod`, honeypot, rate limiting, envío por Resend y cero PII en logs.
- **SEO técnico, página 404 editorial y QA automatizado (`T-12`):** Generación automática de `/robots.txt` (bloqueando `/studio` y `/api/`) y `/sitemap.xml` (rutas públicas estáticas y dinámicas activas), JSON-LD global `MedicalClinic` con ambas sedes y licencias `DHA`/`MOH`, metadatos `metadataBase` / Open Graph / Twitter globales, página editorial `404 Not Found` con accesos rápidos, pulido menor de validación en `/book` y suites automatizadas de QA SEO y accesibilidad.

### Pendiente antes de Producción Comercial (`v1.0.0` / `T-13`)

- Validación manual final de los 5 flujos críticos de la demo `v0.1.0` por Augusto en móvil real y escritorio (`docs/PRUEBAS.md`).
- Aprobación comercial del cliente, páginas legales (`/privacy-policy`, `/terms-of-use`, `/data-protection`), subida a Nivel de Riesgo 3 y migración a hosting comercial (Vercel Pro o Cloudflare Pages) antes de apuntar `7dmc.ae`.
