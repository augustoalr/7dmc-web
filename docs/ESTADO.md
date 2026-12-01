# ESTADO del proyecto — 7DMC Web Redesign

Última actualización: 2026-12-01 13:21 GST por Manager
Nivel de riesgo del proyecto: 2 *(sube a 3 en producción comercial)* · Modo profesor: SÍ · Lecciones: `docs/APRENDIZAJE.md`

## Ahora mismo
- En curso: `T-03 — Documentación de despliegue (docs/DEPLOY.md) y primer deploy automático en Vercel` (PR #9 fusionado en `main` `a8985a2`).
- Bloqueado por el humano: Augusto debe conectar el repo `augustoalr/7dmc-web` en su cuenta gratuita de Vercel (plan Hobby para demo) y confirmar la prueba funcional en móvil (`R-18`) para cerrar `T-03` (y aprobar si quiere añadir la regla `R-20`).
- Próxima tarea propuesta: `T-04 — Layout global minimalista-premium y página de Inicio (Home)` (en cuanto Augusto valide Vercel Preview).

## Tabla de tareas

| Tarea | Conversación | Rama | Worktree | PR | Estado | Inicio | Merge | Rondas | Errores atrapados | Nota |
|---|---|---|---|---|---|---|---|---|---|---|
| T-01 Base Next.js + diseño + verify | T-01 base | t-01-nextjs-base | — (en serie) | #3 | ✅ Fusionada | 2026-12-01 | 2026-12-01 (`41bd1c9`) | 1 | 0 | CI verde al 1.er intento |
| T-02 Sanity CMS `/studio` y esquemas | T-02 sanity | t-02-sanity-cms | — (en serie) | #6 | ✅ Fusionada | 2026-12-01 | 2026-12-01 (`d318b7e`) | 1 | 5 | `[DELICADA]` 5 hallazgos en prompt antes del Coder; PR `APROBADO` al 1.er intento |
| T-03 `docs/DEPLOY.md` + deploy Vercel | T-03 deploy | t-03-deploy-vercel | — (en serie) | #9 | ⛔ Bloqueada | 2026-12-01 | 2026-12-01 (`a8985a2`) | 1 | 4 | `[DELICADA]` PR #9 `APROBADO` y fusionado; falta que Augusto conecte Vercel y valide preview en móvil (`R-18`) |
| T-04 Layout global y Home | — | — | — (en serie) | — | ⏳ Pendiente | — | — | 0 | 0 | Depende de T-02 |
| T-05 Sedes (Arjan/Jumeirah) y Aseguradoras | — | — | — (en serie) | — | ⏳ Pendiente | — | — | 0 | 0 | Depende de T-04 |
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
- [ ] Conectar `augustoalr/7dmc-web` en cuenta gratuita de **Vercel** (Hobby solo demo) y probar la URL en móvil (`T-03`, `R-18`).
- [ ] Crear cuentas gratuitas externas restantes cuando toque: **Sanity** (para activar `/studio` en vivo) y **Resend** (`T-11`).

## Problemas abiertos conocidos
- Ninguno todavía (repositorio recién inicializado).

## Documentos pendientes
- ~~`docs/DEPLOY.md`~~ → ✅ Creado en `T-03` (PR #9, `a8985a2`).
- `CHANGELOG.md` → `T-12`, al cerrar la versión demo `v0.1.0`.
- Páginas legales (`Privacidad`, `Términos de Uso`, `Protección de Datos` EAU/DHA) → `T-13`, antes de pasar a producción comercial con pacientes reales.

## Métricas (actualizar al cerrar cada tarea)
- Lead time medio: 0 días (< 1 día) · Bugs en producción este mes: 0 · `CAMBIOS NECESARIOS` del Revisor: 2
- CI verde al primer intento: 3 / 3 · Lecciones anotadas: 4
