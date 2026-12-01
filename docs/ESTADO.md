# ESTADO del proyecto — 7DMC Web Redesign

Última actualización: 2026-12-01 20:09 GST por Manager
Nivel de riesgo del proyecto: 2 *(sube a 3 en producción comercial)* · Modo profesor: SÍ · Lecciones: `docs/APRENDIZAJE.md`

## Ahora mismo
- En curso: Ninguna (PR #15 `T-04B` recién fusionado en `main` `88f4f24` y desplegándose en Vercel).
- Bloqueado por el humano: Esperando validación visual/funcional de `T-04B` (*Quiet Luxury Editorial*) en móvil por Augusto (`R-18`) para confirmar el diseño definitivo antes de retomar `T-05`.
- Próxima tarea propuesta: `T-05 — Sedes (Arjan y Jumeirah) y directorio de Aseguradoras` heredando el estilo *Quiet Luxury Editorial* de `T-04B`.

## Tabla de tareas

| Tarea | Conversación | Rama | Worktree | PR | Estado | Inicio | Merge | Rondas | Errores atrapados | Nota |
|---|---|---|---|---|---|---|---|---|---|---|
| T-01 Base Next.js + diseño + verify | T-01 base | t-01-nextjs-base | — (en serie) | #3 | ✅ Fusionada | 2026-12-01 | 2026-12-01 (`41bd1c9`) | 1 | 0 | CI verde al 1.er intento |
| T-02 Sanity CMS `/studio` y esquemas | T-02 sanity | t-02-sanity-cms | — (en serie) | #6 | ✅ Fusionada | 2026-12-01 | 2026-12-01 (`d318b7e`) | 1 | 5 | `[DELICADA]` 5 hallazgos en prompt antes del Coder; PR `APROBADO` al 1.er intento |
| T-03 `docs/DEPLOY.md` + deploy Vercel | T-03 deploy | t-03-deploy-vercel | — (en serie) | #9 | ✅ Fusionada | 2026-12-01 | 2026-12-01 (`a8985a2`) | 1 | 4 | `[DELICADA]` Vercel conectado y prueba móvil de Augusto `PASÓ` (`R-18`) |
| T-04 Layout global y Home | T-04 home | t-04-layout-home | — (en serie) | #12 | ✅ Fusionada | 2026-12-01 | 2026-12-01 (`8e1f8b9`) | 1 | 0 | Funcionalmente `PASÓ`; dio pie a refinamiento estético `T-04B` |
| T-04B Rediseño *Quiet Luxury* (Propuesta A) | T-04B diseno | t-04b-quiet-luxury-home | — (en serie) | #15 | ✅ Fusionada | 2026-12-01 | 2026-12-01 (`88f4f24`) | 1 | 0 | CI + Vercel verdes al 1.er intento; pendiente validación visual de Augusto en móvil |
| T-05 Sedes (Arjan/Jumeirah) y Aseguradoras | — | — | — (en serie) | — | ⏳ Pendiente | — | — | 0 | 0 | Pausada hasta validar visualmente `T-04B` |
| T-06 Directorio de 17 Servicios + 3 completos | — | — | — (en serie) | — | ⏳ Pendiente | — | — | 0 | 0 | Depende de T-04 |
| T-07 Equipo Médico (directorio y perfiles) | — | — | — (en serie) | — | ⏳ Pendiente | — | — | 0 | 0 | Depende de T-04 |
| T-08 Ofertas y Paquetes administrables | — | — | — (en serie) | — | ⏳ Pendiente | — | — | 0 | 0 | Depende de T-04 |
| T-09 Blog (listado, filtros y artículo) | — | — | — (en serie) | — | ⏳ Pendiente | — | — | 0 | 0 | Depende de T-04 |
| T-10 Migración de artículos + 301 SEO | — | — | — (en serie) | — | ⏳ Pendiente | — | — | 0 | 0 | `[DELICADA]` Depende de T-09 |
| T-11 Flujo inteligente de citas + WhatsApp | — | — | — (en serie) | — | ⏳ Pendiente | — | — | 0 | 0 | `[DELICADA]` Depende de T-04 |
| T-12 QA rendimiento/SEO + `v0.1.0` demo | — | — | — (en serie) | — | ⏳ Pendiente | — | — | 0 | 0 | Depende de T-05..T-11 |
| T-13 Go-Live Producción (Nivel 3) y Legal | — | — | — (en serie) | — | ⏳ Pendiente | — | — | 0 | 0 | `[DELICADA]` Solo tras OK del cliente |

Estados: `⏳ Pendiente` · `🛠️ En curso` · `🔍 En revisión` · `🔁 Cambios pedidos` · `✅ Fusionada` · `⛔ Bloqueada`

## Pendiente del humano
- [x] Fase D en GitHub completada (repositorio `augustoalr/7dmc-web`, CI `verify` y protección de `main` verificados).
- [x] Conectar `augustoalr/7dmc-web` en cuenta gratuita de **Vercel** (Hobby solo demo) y probar la URL en móvil (`T-03`, `PASÓ`).
- [ ] Crear cuentas gratuitas externas restantes cuando toque: **Sanity** (para cargar fotos/contenido real en `/studio`) y **Resend** (`T-11`).

## Problemas abiertos conocidos
- Ninguno todavía (repositorio recién inicializado).

## Documentos pendientes
- ~~`docs/DEPLOY.md`~~ → ✅ Creado en `T-03` (PR #9, `a8985a2`).
- `CHANGELOG.md` → `T-12`, al cerrar la versión demo `v0.1.0`.
- Páginas legales (`Privacidad`, `Términos de Uso`, `Protección de Datos` EAU/DHA) → `T-13`, antes de pasar a producción comercial con pacientes reales.

## Métricas (actualizar al cerrar cada tarea)
- Lead time medio: 0 días (< 1 día) · Bugs en producción este mes: 0 · `CAMBIOS NECESARIOS` del Revisor: 2
- CI verde al primer intento: 5 / 5 · Lecciones anotadas: 6
