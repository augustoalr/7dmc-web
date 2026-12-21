# Seguridad — 7DMC Web Redesign

## Avisar de un fallo
- Escribe directamente al dueño del producto (Augusto) o al canal privado del proyecto. **Nunca** abras un issue público con detalles de una vulnerabilidad ni compartas valores de claves en el chat.

## Inventario de secretos (solo NOMBRES, nunca valores)

| Variable | Para qué | Dónde vive | Entorno | Última rotación |
|---|---|---|---|---|
| `SANITY_API_READ_TOKEN` | Lectura de borradores/previews desde servidor (opcional) | Panel Sanity / Vercel | preview / prod (opcional) | Pendiente creación (`T-03`, opcional) |
| `SANITY_API_WRITE_TOKEN` | Scripts puntuales de carga inicial clínica (`T-12B`) y migración de artículos (`T-10`) | Solo local `.env.local` (nunca en Vercel; revocar al terminar) | local / migración | Pendiente creación (`T-10` / `T-12B`) |
| `SANITY_REVALIDATE_SECRET` | Validar webhooks HMAC de Sanity hacia `/api/revalidate` | Panel Sanity / Vercel | preview / prod | Pendiente creación (`T-03`) |
| `RESEND_API_KEY` | Envío de solicitudes de cita por email desde servidor (`POST /api/appointments`) | Panel Resend / Vercel | preview / prod | Pendiente creación (`T-11`) |
| `APPOINTMENTS_TO_EMAIL` | Buzón de recepción donde llegan las solicitudes de cita | Panel Vercel | preview / prod | Pendiente creación (`T-11`) |
| `APPOINTMENTS_FROM_EMAIL` | Dirección remitente verificada en Resend para los correos de citas | Panel Resend / Vercel | preview / prod | Pendiente creación (`T-11`) |
| `DEMO_ACCESS_PASSWORD` | Clave temporal opcional para restringir el acceso a toda la web durante demos privadas (cookie firmada HMAC-SHA256) | Panel Vercel / `.env.local` (nunca en git) | preview / demo privada (opcional; eliminar en prod) | Opcional temporal (`T-12L`) |
| `DEMO_ANONYMIZE_DOCTORS` | Bandera booleana (`true` / `1`) que anonimiza temporalmente nombres, biografías, slugs y fotos reales de doctores en demo privada | Panel Vercel / `.env.local` (nunca en git) | preview / demo privada (opcional; eliminar en prod) | Opcional temporal (`T-12L`) |

> Las variables `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET`, `NEXT_PUBLIC_WHATSAPP_ARJAN` y `NEXT_PUBLIC_WHATSAPP_JUMEIRAH` son identificadores o teléfonos públicos de contacto no secretos y pueden llegar al navegador. Consulta la matriz completa de entornos, CORS y webhooks en `docs/DEPLOY.md`.

## Reglas no negociables (`R-11`, `R-16`, `R-17`)
- Ningún secreto en git, en el frontend ni en variables `NEXT_PUBLIC_*`.
- Ningún dato personal de pacientes (nombre, teléfono, correo, motivo de consulta) en logs del servidor ni en herramientas de depuración.
- El panel `/studio` solo concede acceso de edición a usuarios autorizados en Sanity con permisos mínimos.
- Un secreto expuesto se **ROTA inmediatamente** (no basta con borrarlo del historial) y se anota la fecha en la tabla superior.
- Cambios en esquemas CMS, permisos, API de citas, migraciones o variables/secretos llevan etiqueta `[DELICADA]` y requieren Revisor (`R-02`).

## Revisión periódica (antes de demo y antes de producción)
- [ ] `pnpm audit` de dependencias
- [ ] Revisión de usuarios y roles activos en Sanity Studio
- [ ] Revisión de variables de entorno en Vercel (sin claves sobrantes ni tokens de migración activos)
- [ ] Verificación de protección de `main` y check `verify` obligatorio en GitHub
