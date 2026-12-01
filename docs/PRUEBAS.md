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
- [ ] Navegación completa por teclado (foco visible)
- [ ] Contraste AA en textos, botones y etiquetas
- [ ] No depender solo del color para estados o errores de formulario
- [ ] 100% de imágenes con atributo `alt` descriptivo (en contraste con 0/37 de la web anterior)
- [ ] Un único `<h1>` claro por página y jerarquía ordenada (`h1` → `h2` → `h3`)

## Registro de pruebas manuales

| Fecha | Tarea | Paso | Esperado | Lo que vi | Resultado |
|---|---|---|---|---|---|
| 2026-12-01 | T-03 | Deploy automático en Vercel + abrir `/`, `/api/health` y `/studio` en móvil real | Carga sin errores 5xx, `Sample data` visible, `/api/health` responde `{"status":"ok","cmsConfigured":false}`, `/studio` muestra aviso limpio | Verificado por Augusto en Vercel móvil | `PASÓ` |
| 2026-12-01 | T-04 | Prueba funcional de la Home en móvil real (Vercel) | Carga sin pantallas blancas, selector de sede y menú móvil operativos | Funcionalmente `PASÓ`; Augusto pidió pausa de producto para rediseñar hacia estilo lujoso Propuesta A (`T-04B`) con activos reales de `7dmc.ae` | `PASÓ` |
| 2026-12-01 | T-04B | Prueba visual y funcional del rediseño *Quiet Luxury* (Propuesta A) en móvil real | Logo original, Hero full-bleed luminoso, selector Arjan/Jumeirah sin cajas, modal `Play Clinic Film`, 6 médicos reales y Home limpia | Aprobado visual y funcionalmente por Augusto en Vercel móvil | `PASÓ` |
