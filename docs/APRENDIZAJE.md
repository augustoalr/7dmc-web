# APRENDIZAJE — lo que aprendo con 7DMC Web Redesign

Modo profesor: SÍ · Lo actualiza el Manager al fusionar cada tarea (`R-19`).

## Lecciones (una línea por tarea)

| Fecha | Tarea | PR | Lección (1 línea, palabras simples) | Concepto nuevo | Tipo de error (si hubo) | ¿Repetido? |
|---|---|---|---|---|---|---|
| 2026-12-01 | Arranque | — | Auditar la web actual antes de elegir tecnología descubre los bloqueos reales de negocio (móvil en blanco y falta de sede en citas) | CMS Headless / Auditoría UX | — | — |
| 2026-12-01 | T-01 | #3 | Centralizar colores, tipografías y textos desde el inicio con un check automático (`verify`) evita fallos visuales y deja la web lista para árabe sin rehacer páginas | Tokens semánticos / i18n RTL | — | — |
| 2026-12-01 | T-02 | #6 | Validar el prompt con el Revisor antes de programar atrapó 5 riesgos (firmas de webhook, URLs maliciosas y secretos) y logró un PR aprobado al primer intento | Webhook firmado (HMAC) / Validación defensiva | Seguridad/Compatibilidad en prompt (atrapado antes de código) | No (1.ª vez) |

## Errores que se repiten (candidatos a regla)
- *(Vacío por ahora. Si un mismo tipo de error aparece 2 veces, el Manager propondrá una regla `R-20…` con su "Por qué" y control estructural.)*

## Mi nivel (lo marco yo una vez por semana)

| Tema | Lo puedo explicar | Lo puedo cambiar con ayuda | Lo hago solo |
|---|---|---|---|
| Ramas, Pull Requests y protección de `main` | [ ] | [ ] | [ ] |
| CI automático (`verify`: lint, tipos, tests, build) | [ ] | [ ] | [ ] |
| Next.js App Router y páginas dinámicas | [ ] | [ ] | [ ] |
| CMS Headless (Sanity Studio y esquemas) | [ ] | [ ] | [ ] |
| Variables de entorno y secretos (`.env`) | [ ] | [ ] | [ ] |
| SEO técnico (metadatos, `alt` y redirecciones `301`) | [ ] | [ ] | [ ] |
| Adaptadores desacoplados (formulario de citas / WhatsApp) | [ ] | [ ] | [ ] |
