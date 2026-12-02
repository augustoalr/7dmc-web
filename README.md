# 7DMC Web Redesign (`7dmc.ae`)

Rediseño web completo, rápido, autoadministrable y orientado a conversión (solicitud de citas y WhatsApp) para **7 Dimensions Medical Centre (7DMC)**, clínica multiespecialidad con dos sedes en Dubái (**Arjan** y **Jumeirah**).

## Stack principal
- **Framework:** Next.js (App Router) + TypeScript + Tailwind CSS (`pnpm`)
- **CMS Autoadministrable:** Sanity CMS con Studio embebido en `/studio` (blog, especialidades, doctores, ofertas, aseguradoras y sedes)
- **Citas:** Formulario inteligente en 3 pasos + WhatsApp contextual + adaptador desacoplado (`Resend` en MVP, listo para futura conexión a software clínico)
- **Idiomas:** Inglés en MVP, arquitectura `i18n` preparada para árabe (`RTL`)
- **Hosting y CI:** Vercel + GitHub Actions (`verify`)

## Requisitos previos
- Node.js `22+`
- `pnpm` `10+`

## Instalación y ejecución
```bash
# 1. Instalar dependencias
pnpm install

# 2. Copiar variables de entorno (pedir valores al dueño del producto)
cp .env.example .env.local

# 3. Arrancar en desarrollo local
pnpm dev
```

## Verificación local (mismo check que el CI)
```bash
pnpm verify
```
Ejecuta `lint`, comprobación de tipos (`typecheck`), tests unitarios y `build`.

## Documentación del proyecto
- `AGENTS.md` — Reglas permanentes del proyecto (`R-01` a `R-19`), Modo profesor y nivel de riesgo.
- `docs/PRD.md` — Requisitos de producto, MVP, alcance y criterios de éxito.
- `docs/ARQUITECTURA.md` — Diagrama técnico, modelo de contenidos del CMS y flujos clave.
- `docs/adr/0001-stack.md` — Decisión de stack y alternativas valoradas.
- `docs/MANAGER.md` — Reglamento operativo del Manager.
- `docs/ESTADO.md` — Estado actual de tareas, PRs y métricas (vive en `main`).
- `docs/TAREAS.md` — Backlog ordenado (`T-01` a `T-13`).
- `docs/PRUEBAS.md` — Estrategia de QA, flujos críticos y presupuesto de rendimiento.
- `docs/DEPLOY.md` — Entornos, configuración en Vercel/Sanity, matriz de variables, verificación post-deploy y rollback.
- `docs/MIGRACION-BLOG.md` — Runbook operativo de migración WordPress → Sanity (`T-10`), backup obligatorio, rollback y redirecciones SEO `301`.
- `docs/FOTOGRAFIA.md` — Guía de sesión fotográfica (*Shot List* *Quiet Luxury Editorial*) para replicar las tomas editoriales en Arjan y Jumeirah.
- `docs/APRENDIZAJE.md` — Cuaderno de aprendizaje guiado (`Modo profesor: SÍ`).
- `SECURITY.md` — Inventario de secretos (solo nombres) y política de seguridad.
