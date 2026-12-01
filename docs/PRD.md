# PRD — 7DMC Web Redesign (`7dmc.ae`)

Versión: `1.0` · Estado: Aprobado por Augusto el `2026-12-01`

## 1. Problema
La web actual de **7 Dimensions Medical Centre** (`https://7dmc.ae/`, basada en WordPress + Elementor) presenta bloqueos directos para captar pacientes y proyectar confianza médica:
- **Móvil roto en el primer pantallazo:** al abrir en móvil la zona superior carga en blanco; en escritorio solo muestra un vídeo de YouTube sin titular (`H1`) ni botón de cita.
- **Alta fricción al pedir cita:** el formulario `/enquire-now/` no permite elegir sede (**Arjan** vs **Jumeirah**), tiene desplegables visualmente rotos, errores de reCAPTCHA y un aviso desalentador.
- **Velocidad lenta y errores técnicos:** ~4,1 s de carga, ~50 peticiones, errores `404` y JavaScript en consola, 37/37 imágenes sin `alt`, erratas visibles (`"Jumeriah"`, `"Mircale Garden"`) y un blog con portadas en blanco y etiquetas pegadas.
- **Dependencia técnica frágil:** editar contenido en Elementor arriesga romper el diseño y empeorar el rendimiento.

## 2. Usuarios
- **Principal (Pacientes en Dubái):** personas que buscan desde su móvil una clínica médica, dental o estética de confianza en **Arjan** o **Jumeirah**, comprueban aseguradoras/especialistas y quieren pedir cita o escribir por WhatsApp en menos de 1 minuto.
- **Secundario (Personal no técnico de 7DMC — recepción/marketing):** equipo que necesita añadir o editar doctores (y sus fotos), servicios, categorías, ofertas temporales y artículos del blog de forma autónoma y sin romper el diseño.
- **Tercero (Dirección / Cliente de 7DMC):** aprueba la demo funcional para autorizar el paso a producción comercial.

## 3. Propuesta de valor
Una web clínica minimalista-premium, ultrarrápida en móvil, 100% autoadministrable desde un panel visual seguro y diseñada para convertir visitas en solicitudes de cita y conversaciones de WhatsApp en segundos.

## 4. MVP (versión demo para aprobación del cliente)
1. **Portada (`Home`) rediseñada:** hero rápido *mobile-first* con `H1`, selector de sede (**Arjan / Jumeirah**) y CTA inmediato de cita + WhatsApp; bloques de sedes, especialidades, equipo médico, aseguradoras, testimonios y licencias DHA/MOH.
2. **Sedes y Aseguradoras:** páginas/secciones completas de Arjan y Jumeirah (datos corregidos, horarios, teléfonos, mapas con carga diferida) + directorio de las 15 aseguradoras y aviso de pago con Tabby.
3. **Directorio de los 17 Servicios + 3 páginas de especialidad completas:** listado filtrable por categoría y sede, más 3 páginas de especialidad ricas en detalle (tratamientos, FAQs y CTA contextual) como plantilla demostrable para las 17.
4. **Equipo Médico:** directorio de doctores filtrable por sede y especialidad con perfiles detallados, fotos con recorte facial e idiomas.
5. **Ofertas y Paquetes promocionales:** sección administrable con activación/desactivación instantánea y fecha de caducidad.
6. **Blog completo con migración total:** migración de los ~17–20 artículos reales de `7dmc.ae`, buscador, filtros por categoría/sede, portadas reparadas y redirecciones `301` para conservar el SEO.
7. **Panel Autoadministrable (`/studio` en Sanity):** gestión completa por personal no técnico de blog, categorías, doctores (con fotos), servicios, ofertas, aseguradoras y sedes.
8. **Flujo inteligente de citas + WhatsApp contextual:** formulario guiado en 3 pasos (Sede → Especialidad/Doctor → Fecha/Franja y datos) con envío por email (Resend) y botón de WhatsApp pre-rellenado, desacoplado mediante un adaptador listo para integrar software clínico en el futuro.
9. **Base multi-idioma preparada:** inglés en MVP con todos los textos en capa `i18n` lista para habilitar árabe (`RTL`) en el futuro sin reescribir páginas.

## 5. Fuera de alcance (por ahora)
- Traducción completa y activación pública del idioma árabe (solo se prepara la arquitectura `i18n` y soporte `RTL`).
- Integración directa en tiempo real con software clínico HIS/EMR (Clinicea, Okadoc, etc.) — solo se deja listo el adaptador desacoplado.
- Portal privado de pacientes, historiales médicos electrónicos o pagos online con tarjeta (evita entrar en Nivel de Riesgo 4).
- Redacción completa de las 14 páginas de especialidad restantes más allá de las 3 completas de muestra (el equipo podrá completarlas desde `/studio` tras la aprobación).

## 6. Requisitos
- **Funcionales:**
  - `RF-01`: Un paciente puede elegir sede (Arjan o Jumeirah), especialidad o doctor, fecha/franja y enviar su solicitud de cita o abrir WhatsApp con el contexto pre-rellenado.
  - `RF-02`: Un paciente puede explorar los 17 servicios, filtrar doctores por especialidad/sede, revisar aseguradoras y ver ofertas activas.
  - `RF-03`: Un paciente puede leer, buscar y filtrar todos los artículos migrados del blog.
  - `RF-04`: Un editor no técnico puede iniciar sesión en `/studio` y crear, editar o desactivar artículos, categorías, servicios, doctores (y sus fotos), ofertas, aseguradoras y sedes, reflejándose el cambio en la web pública sin tocar código.
- **No funcionales:**
  - **Estética:** minimalista-premium manteniendo la paleta sobria de 7DMC (blanco, gris perla, carbón/azul marino) y tipografía elegante (serif de titulares + sans-serif legible).
  - **Rendimiento:** diseñado *mobile-first*, carga percibida < 1,5 s y Lighthouse móvil ≥ 90.
  - **SEO y Accesibilidad:** 100% imágenes con `alt`, encabezados semánticos (`H1` único por página), datos estructurados `MedicalClinic` / `Article` y redirecciones `301` de URLs antiguas.
  - **Privacidad y Seguridad:** cero secretos en código/frontend (`R-11`), cero datos personales de pacientes en logs, protección antispam en formulario.

## 7. Plataforma y stack
- **Web responsiva (mobile-first):** Next.js (App Router) + TypeScript + Tailwind CSS + Sanity CMS (`/studio`) + Resend + Vercel + GitHub Actions (`verify`).
- Motivo: 100% gratuito en desarrollo y demo, velocidad excelente, SEO sólido y autoadministración real sin que el personal pueda romper el diseño (ver detalle en `docs/adr/0001-stack.md`).

## 8. Restricciones
- **Presupuesto:** \$0/mes en desarrollo y demo. En producción comercial: hosting comercial (Vercel Pro ~\$20/mes o Cloudflare Pages) + plan gratuito de Sanity/Resend salvo crecimiento muy elevado.
- **Idioma:** Inglés en MVP (preparado para árabe `RTL`).
- **Nivel de riesgo (manual):** Nivel 2 en demo (sin pacientes reales) → sube a Nivel 3 al pasar a producción comercial (datos de contacto reales en formulario de citas).

## 9. Criterio de éxito
1. Demo navegable en URL pública de preview donde Augusto valida todos los flujos en móvil y escritorio (`PASÓ`).
2. Personal no técnico puede editar un doctor, publicar una oferta y crear un artículo en `/studio` y ver el cambio publicado en segundos.
3. Todos los artículos del blog actual están migrados sin portadas rotas y con redirecciones `301` verificadas.
4. Aprobación del cliente para avanzar al despliegue en `7dmc.ae`.

## 10. Riesgos
- **Pérdida de tráfico orgánico al salir de WordPress** → Mitigación: migrar todos los artículos y mapear redirecciones `301` de las URLs antiguas antes del lanzamiento (`T-10`).
- **Imágenes rotas o pesadas en el contenido migrado** → Mitigación: subir activos limpios a Sanity CDN con `alt` obligatorio y optimización automática (`next/image` + hotspot facial).
- **Límite comercial de Vercel Hobby** → Mitigación: usar Hobby solo para demo; documentar cambio a Vercel Pro o Cloudflare Pages en `T-13` antes de apuntar `7dmc.ae`.
- **Spam o exposición de datos en formulario de citas** → Mitigación: validación estricta en servidor, honeypot/rate-limit, cero PII en logs y revisión obligatoria por Revisor en `T-11`.
