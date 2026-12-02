# TAREAS (backlog) — 7DMC Web Redesign

Reglas: tareas pequeñas (1–2 días como máximo). Marca `[DELICADA]` si toca esquema/CMS, permisos, auth, API/datos personales, migraciones, SEO crítico o despliegue/secretos (`R-02`).

---

## T-01 — Inicialización Next.js, tokens de diseño, i18n base y script `verify`
- **Historia de usuario:** Como dueño del producto quiero tener la base técnica del proyecto con la identidad visual minimalista-premium de 7DMC y verificación automática, para construir cada sección con consistencia y calidad desde el primer día.
- **Objetivo:** Crear la app Next.js (App Router + TypeScript + Tailwind CSS + pnpm), definir los tokens de diseño semánticos (paleta sobria 7DMC y tipografía serif/sans), crear la capa `i18n` en inglés (preparada para futuro árabe `RTL`), configurar Vitest y ESLint, y garantizar que `pnpm verify` (`lint + typecheck + test + build`) pase en verde.
- **Criterios de aceptación:**
  - [ ] `package.json` configurado con `pnpm dev`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build` y `pnpm verify`.
  - [ ] Tokens de diseño semánticos definidos (colores, tipografía, espaciado) sin valores arbitrarios sueltos.
  - [ ] Capa `src/i18n/` con diccionario inglés y helper listo para añadir `ar` (`dir="rtl"`).
  - [ ] Al menos 2 tests unitarios iniciales pasando con Vitest.
  - [ ] `pnpm verify` pasa en verde en local y en CI.
- **Depende de:** Ninguna (tras completar Fase D).
- **Marca:** —
- **Estado:** ⏳

## T-02 — Configuración de Sanity CMS (`/studio`), esquemas autoadministrables y wrapper `src/lib/cms/`
- **Historia de usuario:** Como miembro del equipo de 7DMC quiero un panel visual privado donde añadir y editar doctores, fotos, servicios, categorías, ofertas, aseguradoras, sedes y blog sin tocar código.
- **Objetivo:** Integrar Sanity CMS con Studio embebido en `/studio`, definir los 8 esquemas validados (`siteSettings`, `branch`, `service`, `doctor`, `offer`, `insurancePartner`, `blogCategory`, `post`) con `alt` obligatorio y recorte facial (`hotspot`), crear la capa wrapper `src/lib/cms/` y el endpoint seguro `/api/revalidate` para actualización instantánea.
- **Criterios de aceptación:**
  - [ ] `/studio` carga correctamente y exige autenticación de Sanity (permisos mínimos).
  - [ ] Los 8 esquemas existen con validaciones claras (campos obligatorios, `alt` en imágenes, `hotspot` en fotos de doctores, interruptor `active` y fecha límite en ofertas).
  - [ ] Wrapper `src/lib/cms/` aísla las consultas GROQ; la UI nunca importa el cliente de Sanity directamente.
  - [ ] Endpoint `/api/revalidate` valida `SANITY_REVALIDATE_SECRET` en servidor sin exponer secretos (`R-11`).
  - [ ] Si Sanity no está configurado en entorno local de prueba, muestra fallback claro con etiqueta visible de "datos de ejemplo" (`R-10`).
  - [ ] Tests unitarios de mapeo/validación del wrapper y `pnpm verify` en verde.
- **Depende de:** `T-01`
- **Marca:** `[DELICADA]`
- **Estado:** ⏳

## T-03 — Documentación de despliegue (`docs/DEPLOY.md`) y primer deploy automático en Vercel
- **Historia de usuario:** Como dueño del producto quiero ver la web desplegada en una URL de preview automática por cada cambio para probarla en mi móvil antes de aprobar.
- **Objetivo:** Crear `docs/DEPLOY.md` (entornos Local/Preview/Producción, procedimiento de rollback, límites de planes gratuitos y transición comercial), verificar variables de entorno seguras en Vercel y confirmar el primer deploy automático desde `main`.
- **Criterios de aceptación:**
  - [ ] `docs/DEPLOY.md` creado siguiendo la plantilla del manual, incluyendo plan de rollback y límites de Vercel/Sanity/Resend.
  - [ ] Ningún secreto en el repositorio ni en `NEXT_PUBLIC_*` (`R-11`).
  - [ ] Preview deploy automático funcional en Vercel y comprobado por Augusto en móvil (`R-18`).
- **Depende de:** `T-02`
- **Marca:** `[DELICADA]`
- **Estado:** ⏳

## T-04 — Layout global minimalista-premium y página de Inicio (`Home`)
- **Historia de usuario:** Como paciente desde el móvil quiero entender en 3 segundos qué ofrece 7DMC, elegir mi sede (Arjan o Jumeirah) y pedir cita o abrir WhatsApp sin pantallas en blanco ni botones molestos.
- **Objetivo:** Construir Header limpio, menú móvil sin solapamientos, Footer con sedes, aseguradoras, Tabby y licencias DHA/MOH, y la página de Inicio conectada al wrapper `src/lib/cms/` (Hero con `H1` y CTAs, Sedes, Especialidades destacadas, Equipo destacado, Aseguradoras, Testimonios y CTA final).
- **Criterios de aceptación:**
  - [ ] En móvil (`390x844`) el Hero muestra titular `H1`, propuesta de valor, selector de sede y CTAs en el primer pantallazo (cero pantallas blancas).
  - [ ] Cero solapamientos de cabecera o botones flotantes; mapas cargados de forma diferida.
  - [ ] Estados de carga, vacío y error manejados limpiamente en todos los bloques.
  - [ ] Todos los textos salen de `src/i18n/` (`R-14`).
  - [ ] Tests de componentes clave y `pnpm verify` en verde.
- **Depende de:** `T-02`
- **Marca:** —
- **Estado:** ✅

## T-04B — Rediseño visual *Quiet Luxury Editorial* (Propuesta A), activos reales 7DMC y limpieza de Home
- **Historia de usuario:** Como dueño del producto quiero que la web proyecte el lujo silencioso real de 7DMC (paleta carbón `#2A2A2A` / perla `#F8F8F8` / blanco `#FFFFFF`, logo original, retratos reales de los médicos y fotografía editorial de guía para el fotógrafo) eliminando cajas y contenido redundante antes de construir el resto de páginas.
- **Objetivo:** Aplicar la dirección visual **Propuesta A (*Quiet Luxury Editorial*)** aprobada por Augusto: actualizar los tokens a la paleta exacta de `7dmc.ae` y tipografía `Cormorant Garamond` + `Montserrat`, incorporar el logo original, Tabby charcoal y 6 retratos reales de médicos extraídos de `7dmc.ae` más las 4 fotografías editoriales creadas (con guía `docs/FOTOGRAFIA.md` para el fotógrafo), rediseñar Header transparente + Hero full-bleed con botón bajo demanda `Play Clinic Film` (YouTube oficial `ZKTthO4-Dn8` solo al hacer clic) y simplificar la Home eliminando repeticiones y tarjetas pesadas.
- **Criterios de aceptación:**
  - [ ] Paleta real de `7dmc.ae` (`#2A2A2A`, `#F8F8F8`, `#FFFFFF`, acento piedra/bronce AA) y fuentes `Cormorant Garamond` + `Montserrat` sincronizadas en `globals.css` y `tokens.ts` con contraste WCAG AA en verde.
  - [ ] Logo original de 7DMC, Tabby charcoal, 6 retratos reales de doctores extraídos de `7dmc.ae` y 4 fotos editoriales limpias servidos desde `public/images/` con `next/image` y `alt` descriptivo, más `docs/FOTOGRAFIA.md` como guía de sesión para el fotógrafo.
  - [ ] Header translúcido minimalista + Hero full-bleed luminoso (Propuesta A) con selector limpio sin cajas `Arjan | Jumeirah`, botones píldora (`Book Appointment` + `WhatsApp`) y modal bajo demanda `Play Clinic Film` (cero impacto en carga inicial).
  - [ ] Home podada y sin repeticiones (5 bloques editoriales con mucho aire y sin cajas SaaS), manteniendo aviso honesto pero discreto de `Sample data` (`R-10`) y resiliencia (`error`/`empty`) intactos.
  - [ ] `pnpm verify` en verde y validación visual `PASÓ` de Augusto en móvil real en Vercel.
- **Depende de:** `T-04`
- **Marca:** —
- **Estado:** ✅

## T-05 — Sedes (Arjan y Jumeirah) y directorio de Aseguradoras
- **Historia de usuario:** Como paciente quiero consultar fácilmente la dirección exacta, horarios, teléfonos, mapa y WhatsApp de Arjan o Jumeirah, y comprobar si aceptan mi seguro médico o Tabby.
- **Objetivo:** Crear las vistas de Sedes (`/locations` o `/locations/arjan` y `/locations/jumeirah`) con datos 100% corregidos (sin `"Jumeriah"` ni `"Mircale Garden"`, teléfonos bien formateados) y la página de Aseguradoras (`/insurance`) conectadas a Sanity.
- **Criterios de aceptación:**
  - [ ] Información de Arjan y Jumeirah administrable desde Sanity, con enlaces `tel:` y Google Maps válidos y carga diferida de iframes de mapa.
  - [ ] Listado de las 15 aseguradoras con logos optimizados + `alt` y bloque de pago flexible Tabby.
  - [ ] `pnpm verify` en verde y prueba funcional en móvil.
- **Depende de:** `T-04`
- **Marca:** —
- **Estado:** ✅

## T-06 — Directorio de 17 Servicios y 3 páginas de especialidad completas
- **Historia de usuario:** Como paciente quiero encontrar rápidamente mi tratamiento entre las 17 especialidades, filtrar por sede y ver qué incluye antes de reservar.
- **Objetivo:** Crear `/services` (listado filtrable por categoría médica/dental/estética y por sede) y la plantilla dinámica `/services/[slug]` con 3 especialidades completas de ejemplo cargadas en Sanity (Dental, Dermatology & Aesthetics, Family Medicine) con tratamientos, FAQs, doctores relacionados y CTA contextual de cita.
- **Criterios de aceptación:**
  - [ ] Directorio muestra los 17 servicios con filtros instantáneos y estado vacío claro.
  - [ ] `/services/[slug]` genera metadatos SEO dinámicos y muestra tratamientos, FAQs en acordeón accesible, sedes y doctores vinculados.
  - [ ] CTA de cita pasa automáticamente la especialidad seleccionada al flujo de reserva y a WhatsApp.
  - [ ] Tests de filtrado y `pnpm verify` en verde.
- **Depende de:** `T-04`
- **Marca:** —
- **Estado:** ✅

## T-07 — Equipo Médico (directorio filtrable y perfiles de doctores)
- **Historia de usuario:** Como paciente quiero ver los médicos disponibles por especialidad y sede, conocer su experiencia e idiomas y pedir cita directamente con el doctor que prefiera.
- **Objetivo:** Crear `/doctors` (filtros por especialidad y sede Arjan/Jumeirah) y `/doctors/[slug]` alimentados desde Sanity, usando recorte facial (`hotspot`) en fotografías y enlace directo de cita pre-seleccionando al doctor.
- **Criterios de aceptación:**
  - [ ] Filtros por especialidad y sede funcionan sin recargar la página y muestran contador/estado vacío.
  - [ ] Fotos de doctores con `alt` y recorte facial limpio (sin rostros cortados ni superposiciones).
  - [ ] Botón "Pedir cita con Dr. X" abre el flujo de cita/WhatsApp con ese doctor y su sede pre-seleccionados.
  - [ ] `pnpm verify` en verde.
- **Depende de:** `T-04`
- **Marca:** —
- **Estado:** ✅

## T-08 — Ofertas, Paquetes promocionales administrables y página `Careers`
- **Historia de usuario:** Como equipo de marketing y RRHH de 7DMC quiero publicar y desactivar promociones temporales desde `/studio` y ofrecer una página sobria de `Careers` para recibir CVs por correo sin depender de un programador.
- **Objetivo:** Crear `/offers` y un bloque opcional en Home que muestren únicamente las ofertas activas y vigentes (filtrando por `active === true` y fecha no caducada), con etiqueta de sede y CTA directo a cita/WhatsApp; y añadir la página editorial `/careers` (decisión de producto Opción 1 aprobada por Augusto: presentación del entorno clínico y botón de envío de CV por correo al buzón de RRHH, sin carga de archivos en servidor).
- **Criterios de aceptación:**
  - [ ] Si no hay ofertas activas, la sección se oculta en Home y muestra un estado vacío elegante en `/offers` (sin tarjetas rotas).
  - [ ] Las ofertas caducadas dejan de mostrarse automáticamente.
  - [ ] CTA pre-rellena la oferta seleccionada en el flujo de cita/WhatsApp.
  - [ ] Página `/careers` creada con estilo *Quiet Luxury Editorial*, enlace `mailto:` limpio para envío de CV y enlace desde Footer (con redirección `301` de `/careers/` prevista en `T-10`).
  - [ ] Tests de lógica de vigencia de ofertas y `pnpm verify` en verde.
- **Depende de:** `T-04`
- **Marca:** —
- **Estado:** ✅

## T-09 — Blog completo (listado con buscador/filtros y página de artículo)
- **Historia de usuario:** Como paciente quiero buscar y leer artículos médicos fiables desde el móvil sin imágenes rotas ni etiquetas amontonadas.
- **Objetivo:** Crear `/blog` (buscador, filtros por categoría y sede, paginación limpia, miniaturas optimizadas) y `/blog/[slug]` (lectura tipográfica cómoda, tiempo de lectura, doctor autor, artículos relacionados, CTA de cita y JSON-LD `Article`).
- **Criterios de aceptación:**
  - [ ] Miniaturas y portadas siempre con `alt` y fallback visual limpio (cero cajas blancas vacías).
  - [ ] Categoría, tiempo de lectura y sede mostrados en etiquetas separadas y legibles.
  - [ ] Buscador y filtros por categoría/sede operativos con tests.
  - [ ] Datos estructurados `Article` y Open Graph generados dinámicamente.
  - [ ] `pnpm verify` en verde.
- **Depende de:** `T-04`
- **Marca:** —
- **Estado:** ✅

## T-10 — Migración de todos los artículos del blog actual (179 reales auditados) y redirecciones SEO `301`
- **Historia de usuario:** Como dueño del producto quiero migrar todos los artículos existentes de `7dmc.ae` y redirigir las URLs antiguas para no perder ni una visita de Google al cambiar de plataforma.
- **Objetivo:** Escribir un script idempotente y auditable para migrar los ~17–20 artículos reales de `https://7dmc.ae/blogs/` a Sanity (limpiando HTML sucio de Elementor, recuperando portadas y añadiendo `alt` descriptivos), y configurar redirecciones `301` en `next.config` desde todas las rutas antiguas de WordPress (`/blogs/`, `/enquire-now/`, `/medical-services/...`, `/doctor-profile/`, etc.).
- **Criterios de aceptación:**
  - [ ] Script de migración documentado, revisado por Revisor y con plan de vuelta atrás (backup export de Sanity previo).
  - [ ] 100% de los artículos actuales publicados en Sanity sin portadas rotas ni errores de formato.
  - [ ] Tabla de redirecciones `301` probada automáticamente (verifica que ninguna URL antigua clave devuelve `404`).
  - [ ] `pnpm verify` en verde.
- **Depende de:** `T-09`
- **Marca:** `[DELICADA]`
- **Estado:** ✅

## T-11 — Flujo inteligente de solicitud de citas + WhatsApp contextual + API de envío
- **Historia de usuario:** Como paciente quiero solicitar cita en menos de 1 minuto eligiendo sede (Arjan o Jumeirah), especialidad o doctor y franja horaria, o continuar directamente por WhatsApp sin repetir mis datos.
- **Objetivo:** Implementar `/book` (y modal/acceso rápido) con asistente en 3 pasos, construir el wrapper `src/lib/booking/` con interfaz `BookingProvider` (implementación inicial `ResendBookingProvider` + helper WhatsApp contextual por sede, listo para enchufar un software clínico externo en el futuro), y crear `POST /api/appointments` con validación `zod`, protección antispam (honeypot + rate limit) y cero datos personales en logs.
- **Criterios de aceptación:**
  - [ ] Paso 1: Sede (`Arjan` / `Jumeirah`) obligatoria. Paso 2: Especialidad o Doctor (pre-rellenable por query params). Paso 3: Fecha, franja (`Morning`/`Afternoon`/`Evening`) y datos de contacto.
  - [ ] Validación estricta en cliente y servidor; manejo claro de errores de red o envío.
  - [ ] Envío real de correo vía Resend en servidor (clave solo en variable privada `RESEND_API_KEY`, `R-11`) y opción de WhatsApp con mensaje pre-rellenado de la sede correcta.
  - [ ] Cero datos personales (nombre, teléfono, email) escritos en `console.log` o logs del servidor.
  - [ ] Tests unitarios e integración de validación, antispam y generador WhatsApp; `pnpm verify` en verde.
- **Depende de:** `T-04`
- **Marca:** `[DELICADA]`
- **Estado:** ✅

## T-12 — Auditoría de rendimiento, accesibilidad, SEO técnico y cierre Demo `v0.1.0`
- **Historia de usuario:** Como dueño del producto quiero presentar al cliente una demo pulida, veloz, accesible y con su historial de versión `v0.1.0` lista para aprobar.
- **Objetivo:** Ejecutar auditoría completa (Lighthouse móvil ≥ 90, 100% imágenes con `alt`, navegación por teclado, contraste, `sitemap.xml`, `robots.txt`, JSON-LD `MedicalClinic`), completar el registro de pruebas manuales con Augusto en `docs/PRUEBAS.md` y crear `CHANGELOG.md` con la versión `0.1.0`.
- **Criterios de aceptación:**
  - [ ] Lighthouse móvil ≥ 90 en Rendimiento, Accesibilidad, Buenas Prácticas y SEO.
  - [ ] `sitemap.xml`, `robots.txt` y Schema `MedicalClinic` (con ambas sedes y licencias DHA/MOH) validados.
  - [ ] `CHANGELOG.md` creado con `v0.1.0` y prueba funcional completa de Augusto registrada como `PASÓ`.
  - [ ] `pnpm verify` en verde.
- **Depende de:** `T-05`, `T-06`, `T-07`, `T-08`, `T-10`, `T-11`
- **Marca:** —
- **Estado:** ⏳

## T-13 — Preparación a Producción Comercial (Nivel de Riesgo 3): Privacidad, Términos y Go-Live
- **Historia de usuario:** Como dueño del producto quiero garantizar el cumplimiento legal, la seguridad y el plan comercial correcto antes de apuntar el dominio real `7dmc.ae` a la nueva web.
- **Objetivo:** Crear borradores de Política de Privacidad, Términos de Uso y Protección de Datos (normativa EAU / DHA) para aprobación de Augusto/cliente, subir el proyecto en `AGENTS.md` a **Nivel de Riesgo 3**, configurar plan comercial de hosting (Vercel Pro o Cloudflare Pages), verificar dominio/DNS y alertas de errores/disponibilidad.
- **Criterios de aceptación:**
  - [ ] Páginas legales (`/privacy-policy`, `/terms-of-use`, `/data-protection`) revisadas y aprobadas explícitamente por el dueño del producto.
  - [ ] Verificación de plan comercial y límites documentada en `docs/DEPLOY.md`.
  - [ ] Prueba de rollback y checklist de seguridad (`SECURITY.md`) verificados por Revisor.
  - [ ] Prueba funcional completa en preview ANTES del merge (`R-18` Nivel 3).
- **Depende de:** `T-12` + aprobación comercial del cliente.
- **Marca:** `[DELICADA]`
- **Estado:** ⏳
