# ESTADO del proyecto — 7DMC Web Redesign

Última actualización: 2026-12-18 13:05 GST por Manager
Nivel de riesgo del proyecto: 2 *(sube a 3 en producción comercial)* · Modo profesor: SÍ · Lecciones: `docs/APRENDIZAJE.md`

## Ahora mismo
- En curso: `T-12L [DELICADA]` (Modo Demo Privada reversible: puerta de acceso con clave temporal `DEMO_ACCESS_PASSWORD` en toda la web vía Next.js 16 `src/proxy.ts` + anonimización reversible de doctores, fotos, IDs, autores de blog y testimonios con `DEMO_ANONYMIZE_DOCTORS=true`; prompt validado `APTO` por Revisor independiente tras atrapar 5 hallazgos bloqueantes, `R-02`).
- Bloqueado por el humano: Pegar el prompt de `T-12L [DELICADA]` en nueva conversación `"T-12L privacidad"`; tras fusionar y activar ambas variables en Vercel, presentar la demo privada al cliente de 7DMC antes de abrir `T-13 [DELICADA]`.
- Próxima tarea propuesta: Ejecutar y auditar el PR de `T-12L [DELICADA]` con Revisor independiente (`R-02`), fusionar, activar ambas variables en Vercel con Redeploy y confirmar prueba funcional de Augusto (`R-18`).

## Tabla de tareas

| Tarea | Conversación | Rama | Worktree | PR | Estado | Inicio | Merge | Rondas | Errores atrapados | Nota |
|---|---|---|---|---|---|---|---|---|---|---|
| T-01 Base Next.js + diseño + verify | T-01 base | t-01-nextjs-base | — (en serie) | #3 | ✅ Fusionada | 2026-12-01 | 2026-12-01 (`41bd1c9`) | 1 | 0 | CI verde al 1.er intento |
| T-02 Sanity CMS `/studio` y esquemas | T-02 sanity | t-02-sanity-cms | — (en serie) | #6 | ✅ Fusionada | 2026-12-01 | 2026-12-01 (`d318b7e`) | 1 | 5 | `[DELICADA]` 5 hallazgos en prompt antes del Coder; PR `APROBADO` al 1.er intento |
| T-03 `docs/DEPLOY.md` + deploy Vercel | T-03 deploy | t-03-deploy-vercel | — (en serie) | #9 | ✅ Fusionada | 2026-12-01 | 2026-12-01 (`a8985a2`) | 1 | 4 | `[DELICADA]` Vercel conectado y prueba móvil de Augusto `PASÓ` (`R-18`) |
| T-04 Layout global y Home | T-04 home | t-04-layout-home | — (en serie) | #12 | ✅ Fusionada | 2026-12-01 | 2026-12-01 (`8e1f8b9`) | 1 | 0 | Funcionalmente `PASÓ`; dio pie a refinamiento estético `T-04B` |
| T-04B Rediseño *Quiet Luxury* (Propuesta A) | T-04B diseno | t-04b-quiet-luxury-home | — (en serie) | #15 | ✅ Fusionada | 2026-12-01 | 2026-12-01 (`88f4f24`) | 1 | 0 | Aprobada visual y funcionalmente por Augusto en móvil (`PASÓ`) |
| T-05 Sedes (Arjan/Jumeirah) y Aseguradoras | T-05 sedes | t-05-locations-insurance | — (en serie) | #18 | ✅ Fusionada | 2026-12-01 | 2026-12-01 (`6acea75`) | 1 | 0 | CI + Vercel verdes al 1.er intento (96 tests) |
| T-06 Directorio de 17 Servicios + 3 completos | T-06 servicios | t-06-services-directory | — (en serie) | #20 | ✅ Fusionada | 2026-12-01 | 2026-12-01 (`56c0712`) | 1 | 0 | CI + Vercel verdes al 1.er intento (107 tests) |
| T-07 Equipo Médico (directorio y perfiles) | T-07 doctores | t-07-doctors-directory | — (en serie) | #22 | ✅ Fusionada | 2026-12-01 | 2026-12-01 (`c1a9d68`) | 1 | 0 | CI + Vercel verdes al 1.er intento (115 tests, 16 reales) |
| T-08 Ofertas, Paquetes y `Careers` | T-08 ofertas | t-08-offers-careers | — (en serie) | #24 | ✅ Fusionada | 2026-12-01 | 2026-12-02 (`f35631c`) | 1 | 0 | CI + Vercel verdes al 1.er intento (128 tests, `/offers` + `/careers`) |
| T-09 Blog (listado, filtros y artículo) | T-09 blog | t-09-blog-editorial | — (en serie) | #26 | ✅ Fusionada | 2026-12-02 | 2026-12-02 (`2a65d2d`) | 1 | 0 | CI + Vercel verdes al 1.er intento (139 tests, `/blog` + `/blog/[slug]`) |
| T-10 Migración de artículos + 301 SEO | T-10 migracion | t-10-blog-migration-redirects | — (en serie) | #28 | ✅ Fusionada | 2026-12-02 | 2026-12-02 (`d5d33fd`) | 2 | 10 | `[DELICADA]` Revisor `APROBADO` en `a0a7c45`; 8 hallazgos en prompt + 2 bloqueantes en PR corregidos |
| T-11 Flujo inteligente de citas + WhatsApp | T-11 citas | t-11-booking-flow-api | — (en serie) | #30 | ✅ Fusionada | 2026-12-02 | 2026-12-02 (`34572ed`) | 1 | 9 | `[DELICADA]` Revisor `APROBADO` al 1.er intento (`48c0266`, 179 tests, 0 bloqueantes) |
| T-12 QA rendimiento/SEO + `v0.1.0` demo | T-12 demo | t-12-qa-seo-demo-v010 | — (en serie) | #32 | ✅ Fusionada | 2026-12-02 | 2026-12-02 (`6c30038`) | 1 | 0 | CI + Vercel verdes al 1.er intento (191 tests); prueba final Augusto `PASÓ` (`R-18`) → tag `v0.1.0` (+ enlace `BLOG` en Header PR #35 `cc1e822`) |
| T-12B Carga inicial (*seed*) clínica Sanity | T-12B seed | t-12b-sanity-clinic-seed | — (en serie) | #37 | ✅ Fusionada | 2026-12-02 | 2026-12-02 (`282fd8b`) | 1 | 5 | `[DELICADA]` Revisor `APROBADO` al 1.er intento (`bbb5837`, 199 tests); 253 docs + 198 imágenes cargados en Sanity + prueba en vivo `PASÓ` (`R-18`) |
| T-12C About Us, carrusel doctores y scroll | T-12C mejoras | t-12c-about-carousel-scroll | — (en serie) | #41 | ✅ Fusionada | 2026-12-07 | 2026-12-07 (`7e16ae4`) | 1 | 0 | CI + Vercel verdes al 1.er intento (206 tests); `/about`, carrusel automático y `ScrollReveal` |
| T-12D Parallax, menú, flotantes y UX `/services` | T-12D ux | t-12d-parallax-nav-services-ux | — (en serie) | #44 | ✅ Fusionada | 2026-12-07 | 2026-12-07 (`37e60ee`) | 1 | 0 | CI + Vercel verdes al 1.er intento (223 tests); parallax GPU, flotantes, hamburguesa con 17 especialidades y `/services` clínico |
| T-12E Pulido botones flotantes (`WhatsApp` + `Book`) | T-12E flotantes | t-12e-floating-buttons-polish | — (en serie) | #47 | ✅ Fusionada | 2026-12-07 | 2026-12-07 (`88e9597`) | 1 | 0 | CI + Vercel verdes al 1.er intento (225 tests); icono WhatsApp real, dock compacto, `/book/loading.tsx` y prueba de Augusto `PASÓ` (`R-18`) |
| T-12F Especialidades detalladas (`Specialized In`) 16 doctores | T-12F doctores | t-12f-doctor-expertise-profiles | — (en serie) | #50 | ✅ Fusionada | 2026-12-08 | 2026-12-08 (`0e6346f`) | 1 | 3 | `[DELICADA]` Revisor `APROBADO` al 1.er intento (`251ec49`, 233 tests); 16 doctores sincronizados en Sanity vivo y prueba de Augusto `PASÓ` (`R-18`) |
| T-12G Ofertas de alto impacto + cuenta regresiva `endsAt` | T-12G ofertas | t-12g-offers-impact-countdown | — (en serie) | #53 | ✅ Fusionada | 2026-12-08 | 2026-12-09 (`e1fd970`) | 1 | 0 | CI + Vercel verdes al 1.er intento (243 tests); tarjeta *spotlight* carbón + cuadrícula + contador vivo `endsAt` (aprobada en pruebas visuales de Augusto) |
| T-12H Oferta destacada en `/book` + Reseñas reales en Home | T-12H reviews | t-12h-booking-offer-reviews | — (en serie) | #56 | ✅ Fusionada | 2026-12-09 | 2026-12-09 (`2a50927`) | 1 | 0 | CI + Vercel verdes al 1.er intento (249 tests); banner carbón *Spotlight* en `/book` + 4 reseñas reales de `7dmc.ae` en Home |
| T-12I Contenido oficial 17 especialidades + `--only-services` | T-12I servicios | t-12i-complete-17-services | — (en serie) | #59 | ✅ Fusionada | 2026-12-09 | 2026-12-09 (`08e8e38`) | 1 | 3 | `[DELICADA]` Revisor `APROBADO` al 1.er intento (`b952052`, 253 tests); 17 servicios sincronizados en Sanity vivo (`0` duplicados); prueba visual de Augusto detectó tratamientos desplegables → `T-12J` |
| T-12J Tratamientos desplegables 17 especialidades (`/studio` + UI) | T-12J tratamientos | t-12j-expandable-service-treatments | — (en serie) | #62 | ✅ Fusionada | 2026-12-09 | 2026-12-09 (`444dbf4`) | 1 | 3 | `[DELICADA]` Revisor `APROBADO` al 1.er intento (`e5aacd7`, 256 tests); 207 tratamientos desplegables sincronizados en Sanity vivo (`0` duplicados) |
| T-12K UX móvil del Blog + separación botón flotante `BOOK` | T-12K blog-ux | t-12k-blog-mobile-ux-polish | — (en serie) | #65 | ✅ Fusionada | 2026-12-09 | 2026-12-10 (`b159354`) | 1 | 0 | CI + Vercel verdes al 1.er intento (261 tests); tira horizontal móvil, píldoras compactas, `Acupuncture Therapy`, fusión `Family Medicine`, orden editorial + alfabético, halo `BOOK` y prueba móvil de Augusto `PASÓ` (`R-18`) |
| T-12L Clave temporal de acceso + anonimización de doctores | T-12L privacidad | t-12l-private-demo-gate-doctor-privacy | — (en serie) | — | 🛠️ En curso | 2026-12-18 | — | 0 | 5 | `[DELICADA]` Prompt `APTO` tras 5 hallazgos bloqueantes atrapados por Revisor (`R-02`); `DEMO_ACCESS_PASSWORD` + `DEMO_ANONYMIZE_DOCTORS` reversibles |
| T-13 Go-Live Producción (Nivel 3) y Legal | — | — | — (en serie) | — | ⏳ Pendiente | — | — | 0 | 0 | `[DELICADA]` Solo tras OK del cliente |

Estados: `⏳ Pendiente` · `🛠️ En curso` · `🔍 En revisión` · `🔁 Cambios pedidos` · `✅ Fusionada` · `⛔ Bloqueada`

## Pendiente del humano
- [x] Fase D en GitHub completada (repositorio `augustoalr/7dmc-web`, CI `verify` y protección de `main` verificados).
- [x] Conectar `augustoalr/7dmc-web` en cuenta gratuita de **Vercel** (Hobby solo demo) y probar la URL en móvil (`T-03`, `PASÓ`).
- [x] Crear cuentas gratuitas externas de **Sanity** y **Resend** y configurar variables en Vercel (listo 2026-12-02).
- [ ] **Rotación pendiente (`R-11`):** rotar `RESEND_API_KEY` de demo (expuesta en chat 2026-12-02) **antes** de pasar a producción comercial (`T-13`).

## Problemas abiertos conocidos
- **`RESEND_API_KEY` de demo expuesta en chat (2026-12-02, `R-11`):** Augusto decidió mantenerla temporalmente en modo demo sandbox; **bloqueante obligatorio rotarla antes de `T-13` (producción comercial Nivel 3)**.

## Documentos pendientes
- ~~`docs/DEPLOY.md`~~ → ✅ Creado en `T-03` (PR #9, `a8985a2`).
- ~~`CHANGELOG.md`~~ → ✅ Creado en `T-12` (PR #32, `6c30038`, Demo `v0.1.0`).
- Páginas legales (`Privacidad`, `Términos de Uso`, `Protección de Datos` EAU/DHA) → `T-13`, antes de pasar a producción comercial con pacientes reales.

## Métricas (actualizar al cerrar cada tarea)
- Lead time medio: 0 días (< 1 día) · Bugs en producción este mes: 0 · `CAMBIOS NECESARIOS` del Revisor: 10
- CI verde al primer intento: 24 / 24 · Lecciones anotadas: 24
