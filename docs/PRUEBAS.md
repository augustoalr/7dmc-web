# Plan de pruebas — 7DMC Web Redesign

## Qué se prueba y cómo

| Tipo | Herramienta | Qué cubre | Dónde |
|---|---|---|---|
| Lint y Tipos | ESLint + TypeScript (`tsc --noEmit`) | Estilo de código, reglas de accesibilidad básicas y contratos de tipos | Local y CI (`verify`) |
| Unitarias | Vitest | Lógica de negocio: validación de citas, generador de enlaces WhatsApp, vigencia de ofertas, filtrado de servicios/doctores y mapeo del wrapper CMS | Local y CI (`verify`) |
| Integración | Vitest (route handlers) | Endpoint `POST /api/appointments` (validación, antispam, respuestas de error) y `/api/revalidate` (secreto válido/inválido) | Local y CI (`verify`) |
| Build y Redirecciones | `next build` + test de rutas `301` | Compilación limpia y verificación de redirecciones desde URLs antiguas de WordPress | Local y CI (`verify`) |
| Funcional Manual (Augusto) | Móvil real + Desktop | Flujos completos en Vercel Preview (`PASÓ / FALLÓ / NO PUDE PROBAR`, `R-18`) | Preview / tras deploy |

## Flujos críticos (nunca pueden romperse)
1. **Primer pantallazo en móvil (`390x844`):** Home carga con `H1`, propuesta de valor, selector de sede y botones de Cita + WhatsApp visibles sin pantalla en blanco ni solapamientos.
2. **Solicitud de cita inteligente:** Elegir sede (`Arjan` o `Jumeirah`) → Especialidad o Doctor → Fecha/franja y datos → envío exitoso + enlace de WhatsApp pre-rellenado con la sede correcta.
3. **Autoadministración en `/studio`:** Editar un doctor, activar/desactivar una oferta y publicar un artículo → el cambio aparece en la web pública sin romper diseño ni velocidad.
4. **Exploración clínica:** Filtrar los 17 servicios y el equipo médico por sede y especialidad, consultar aseguradoras y leer cualquier artículo migrado del blog sin imágenes rotas.
5. **Preservación SEO:** URLs antiguas de WordPress (`/blogs/`, `/enquire-now/`, `/medical-services/...`) redirigen con `301` a las nuevas rutas sin devolver `404`.

## Dispositivos de prueba
- Móvil real de Augusto (iOS/Android) en viewport pequeño (`~390px`)
- Navegador de escritorio (Chrome/Safari/Edge, `1440px`)

## Presupuesto de rendimiento (límites propios)
- **Móvil gama media 4G:** LCP < `2,0 s` (objetivo < `1,5 s`) · CLS < `0,05` · Lighthouse móvil ≥ `90` en Rendimiento, Accesibilidad, Buenas Prácticas y SEO.
- **Imágenes:** 100% servidas en formato moderno (WebP/AVIF vía `next/image` / Sanity CDN) con dimensiones definidas y `alt` obligatorio.
- **Mapas y terceros:** Carga diferida (*lazy load*) fuera del primer pantallazo.

## Accesibilidad
- [x] Navegación completa por teclado (foco visible y enlace *Skip to main content* verificados en `src/lib/qa/accessibility.test.ts` y `SiteLayout`)
- [x] Contraste AA en textos, botones y etiquetas (verificado automáticamente `>= 4.5:1` en `src/styles/tokens.test.ts`)
- [x] No depender solo del color para estados o errores de formulario (`StatePanel`, badges con texto y mensajes inline `aria-invalid` / `aria-describedby` en `/book`)
- [x] 100% de imágenes con atributo `alt` descriptivo (verificado automáticamente sobre todo `src/app/(site)/` y `src/components/` en `src/lib/qa/accessibility.test.ts`, en contraste con 0/37 de la web anterior)
- [x] Un único `<h1>` claro por página y jerarquía ordenada (`h1` → `h2` → `h3`) (verificado automáticamente en `src/lib/qa/accessibility.test.ts`)

## Checklist de prueba final Demo `v0.1.0` (Augusto)
Validar en **móvil real (`~390px`)** y **escritorio (`1440px`)** sobre la URL de Vercel Preview:
- [x] **1. Portada y navegación móvil:** Hero *Quiet Luxury* carga en el primer pantallazo sin pantalla en blanco ni solapamientos; selector `Arjan | Jumeirah`, menú móvil y modal `Play Clinic Film` funcionan con fluidez.
- [x] **2. Sedes, Aseguradoras, Especialidades y Equipo:** Explorar `/locations/arjan` y `/locations/jumeirah` (mapa bajo demanda y teléfonos), buscar en `/insurance`, filtrar `/services` (17) y `/doctors` (16) sin imágenes rotas ni rostros cortados.
- [x] **3. Ofertas, Careers y Blog:** Comprobar `/offers`, `/careers` (enlace `mailto:` limpio), `/blog` (buscador, filtros, paginación y lectura de artículo sin portadas rotas) y una URL inexistente (muestra la página editorial `404` con accesos rápidos).
- [x] **4. Flujo de cita `/book` + WhatsApp contextual:** Completar los 3 pasos eligiendo sede, especialidad/doctor y fecha/franja; comprobar validación de campos, confirmación o aviso honesto en preview y que el botón de WhatsApp abre el número de la sede elegida con los datos pre-rellenados.
- [x] **5. SEO técnico, redirecciones y `/studio`:** Verificar `/robots.txt`, `/sitemap.xml`, redirección `301` de `/enquire-now` → `/book` y `/blogs` → `/blog`, y acceso/aviso limpio en `/studio`.

## Registro de pruebas manuales

| Fecha | Tarea | Paso | Esperado | Lo que vi | Resultado |
|---|---|---|---|---|---|
| 2026-12-01 | T-03 | Deploy automático en Vercel + abrir `/`, `/api/health` y `/studio` en móvil real | Carga sin errores 5xx, `Sample data` visible, `/api/health` responde `{"status":"ok","cmsConfigured":false}`, `/studio` muestra aviso limpio | Verificado por Augusto en Vercel móvil | `PASÓ` |
| 2026-12-01 | T-04 | Prueba funcional de la Home en móvil real (Vercel) | Carga sin pantallas blancas, selector de sede y menú móvil operativos | Funcionalmente `PASÓ`; Augusto pidió pausa de producto para rediseñar hacia estilo lujoso Propuesta A (`T-04B`) con activos reales de `7dmc.ae` | `PASÓ` |
| 2026-12-01 | T-04B | Prueba visual y funcional del rediseño *Quiet Luxury* (Propuesta A) en móvil real | Logo original, Hero full-bleed luminoso, selector Arjan/Jumeirah sin cajas, modal `Play Clinic Film`, 6 médicos reales y Home limpia | Aprobado visual y funcionalmente por Augusto en Vercel móvil | `PASÓ` |
| 2026-12-02 | T-12 | Validación integral Demo `v0.1.0` (los 5 flujos críticos en móvil `~390px` y escritorio + `/robots.txt`, `/sitemap.xml` y 404 editorial) | Todos los flujos críticos, SEO técnico y experiencia visual aprobados sin errores en Vercel Preview | Aprobado por Augusto en Vercel (`v0.1.0`); preguntó si subir el enlace del Blog al menú superior | `PASÓ` |
| 2026-12-02 | T-12B | Prueba en vivo con Sanity CMS real (`gewx1tub/production`, 253 docs + 198 imágenes) y Resend real en Vercel (`/studio`, `/blog`, `/services`, `/doctors`, `/book`) | Sin banner de *Sample data*, 180 artículos reales del blog, edición en vivo desde `/studio` y correo real de cita recibido vía Resend | Aprobado por Augusto en vivo sobre Vercel conectado a Sanity + Resend | `PASÓ` |
