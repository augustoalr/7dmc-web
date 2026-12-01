# ESTADO del proyecto — 7DMC Web Redesign

Última actualización: 2026-12-01 09:47 GST por Manager
Nivel de riesgo del proyecto: 2 *(sube a 3 en producción comercial)* · Modo profesor: SÍ · Lecciones: `docs/APRENDIZAJE.md`

## Ahora mismo
- En curso: `T-01 — Inicialización Next.js, tokens de diseño, i18n base y script verify` (conversación `"T-01 base"`, rama `t-01-nextjs-base`).
- Bloqueado por el humano: Ninguno ahora mismo (las cuentas gratuitas de Sanity, Vercel y Resend se pedirán justo al iniciar `T-02`, `T-03` y `T-11`).
- Próxima tarea propuesta: `T-02 — Configuración de Sanity CMS (/studio), esquemas autoadministrables y wrapper src/lib/cms/` (`[DELICADA]`, tras fusionar `T-01`).

## Tabla de tareas

| Tarea | Conversación | Rama | Worktree | PR | Estado | Inicio | Merge | Rondas | Errores atrapados | Nota |
|---|---|---|---|---|---|---|---|---|---|---|
| T-01 Base Next.js + diseño + verify | T-01 base | t-01-nextjs-base | — (en serie) | — | 🛠️ En curso | 2026-12-01 | — | 0 | 0 | Primera tarea tras Fase D |
| T-02 Sanity CMS `/studio` y esquemas | — | — | — (en serie) | — | ⏳ Pendiente | — | — | 0 | 0 | `[DELICADA]` Depende de T-01 |
| T-03 `docs/DEPLOY.md` + deploy Vercel | — | — | — (en serie) | — | ⏳ Pendiente | — | — | 0 | 0 | `[DELICADA]` Depende de T-02 |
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
- [ ] Crear cuentas gratuitas externas cuando toque cada tarea: Sanity (`T-02`), Vercel (`T-03`), Resend (`T-11`).

## Problemas abiertos conocidos
- Ninguno todavía (repositorio recién inicializado).

## Documentos pendientes
- `docs/DEPLOY.md` → `T-03`, antes del primer deploy automático en Vercel.
- `CHANGELOG.md` → `T-12`, al cerrar la versión demo `v0.1.0`.
- Páginas legales (`Privacidad`, `Términos de Uso`, `Protección de Datos` EAU/DHA) → `T-13`, antes de pasar a producción comercial con pacientes reales.

## Métricas (actualizar al cerrar cada tarea)
- Lead time medio: — días · Bugs en producción este mes: 0 · `CAMBIOS NECESARIOS` del Revisor: 0
- CI verde al primer intento: 0 / 0 · Lecciones anotadas: 0
