# APRENDIZAJE — lo que aprendo con 7DMC Web Redesign

Modo profesor: SÍ · Lo actualiza el Manager al fusionar cada tarea (`R-19`).

## Lecciones (una línea por tarea)

| Fecha | Tarea | PR | Lección (1 línea, palabras simples) | Concepto nuevo | Tipo de error (si hubo) | ¿Repetido? |
|---|---|---|---|---|---|---|
| 2026-12-01 | Arranque | — | Auditar la web actual antes de elegir tecnología descubre los bloqueos reales de negocio (móvil en blanco y falta de sede en citas) | CMS Headless / Auditoría UX | — | — |
| 2026-12-01 | T-01 | #3 | Centralizar colores, tipografías y textos desde el inicio con un check automático (`verify`) evita fallos visuales y deja la web lista para árabe sin rehacer páginas | Tokens semánticos / i18n RTL | — | — |
| 2026-12-01 | T-02 | #6 | Validar el prompt con el Revisor antes de programar atrapó 5 riesgos (firmas de webhook, URLs maliciosas y secretos) y logró un PR aprobado al primer intento | Webhook firmado (HMAC) / Validación defensiva | Seguridad/Compatibilidad en prompt (atrapado antes de código) | No (1.ª vez) |
| 2026-12-01 | T-03 | #9 | Nunca abrir CORS con comodines globales (`*.vercel.app`) con sesión activa, y probar siempre que los tests anti-fuga inyecten valores ficticios para evitar falsos positivos | CORS con credenciales / Pruebas anti-fuga | Seguridad/Compatibilidad en prompt (atrapado antes de código) | Sí (2.ª vez → propuesta `R-20`) |
| 2026-12-01 | T-04 | #12 | Aislar el diseño público en un Route Group `(site)` evita ensuciar `/studio`, y cargar cada bloque con `Promise.allSettled` impide que un fallo parcial tumbe toda la portada | Route Group (Next.js) / Resiliencia por bloque | — | — |
| 2026-12-01 | T-04B | #15 | Auditar la identidad real de la marca (`#2A2A2A`, `#F8F8F8`, `Montserrat` y fotos reales) antes de escalar páginas evita retrabajo, y abrir el vídeo en modal bajo demanda mantiene el móvil veloz | Carga bajo demanda (`youtube-nocookie`) / Identidad de marca | — | — |
| 2026-12-01 | T-05 | #18 | Cargar los mapas de Google solo al pulsar un botón (y resumir listas grandes en Home mientras el directorio completo vive en su página) mantiene el móvil rápido y sin ruido visual | Carga diferida de iframes / Arquitectura Home vs Directorio | — | — |
| 2026-12-01 | T-06 | #20 | Renderizar texto enriquecido del CMS con componentes tipados que validan enlaces `https:` (sin inyectar HTML crudo) previene ataques XSS y mantiene el diseño limpio en cualquier pantalla | Portable Text seguro / Prevención XSS | — | — |
| 2026-12-01 | T-07 | #22 | Extraer una tarjeta reutilizable (`DoctorCard`) y limitar las vistas resumen a 6 perfiles mantiene la misma estética editorial en toda la web sin duplicar código ni alargar páginas | Componentización recursiva / Navegación cruzada | — | — |
| 2026-12-02 | T-08 | #24 | Filtrar las ofertas por fecha en la capa de datos y sanear los enlaces `mailto:` contra saltos de línea evita mostrar promociones caducadas y protege un simple botón de CV frente a inyección de cabeceras | Filtrado de vigencia / Inyección CRLF en `mailto:` | — | — |
| 2026-12-02 | T-09 | #26 | Escapar caracteres peligrosos (`<`, `>`, `&`) al serializar JSON-LD `Article` y diseñar un respaldo visual editorial cuando falta portada protege contra XSS y evita cajas blancas rotas en el blog | JSON-LD seguro / Fallback visual editorial | — | — |
| 2026-12-02 | T-10 | #28 | Verificar contra el comportamiento real de Next.js (`%XX` en URLs árabes) y GROQ (`string::startsWith` en vez de `match`) evita 404 en producción y borrados accidentales que los tests con mocks no detectan | Enrutado `percent-encoded` / GROQ `startsWith` vs `match` | Mocks que ocultaban semántica real (atrapado por Revisor en PR) | No (1.ª vez) |
| 2026-12-02 | T-11 | #30 | Separar estrictamente módulos de cliente y servidor, aplicar defensa en capas en la API de citas y espiar logs en tests garantiza cero fugas de claves o datos personales de pacientes incluso ante errores | Defensa en capas / Aislamiento PII y secretos | — | — |
| 2026-12-02 | T-12 | #32 | Convertir reglas de accesibilidad y SEO (`alt`, cero hex sueltos, único `<h1>`, `sitemap.xml` y `robots.txt` bloqueando `/studio`) en tests automáticos impide que futuras mejoras rompan la calidad | Auditoría estática QA / SEO técnico (`MedicalClinic`) | — | — |
| 2026-12-02 | T-12B | #37 | Limpiar todo texto de prueba (`sample`, licencias ficticias, ofertas caducadas) y respetar el orden de referencias al cargar datos iniciales (*seed*) evita contaminar el CMS real o romper la interfaz | Seed idempotente / Integridad referencial | — | — |
| 2026-12-07 | T-12C | #41 | Usar `IntersectionObserver` sin ocultar el primer pantallazo (Hero) y pausar el carrusel automático al tocar, pasar el ratón o activar `prefers-reduced-motion` da vida editorial sin frenar el móvil | `IntersectionObserver` / Accesibilidad de movimiento | — | — |
| 2026-12-07 | T-12D | #44 | Mover el parallax directo en GPU (`translate3d` vía `ref` + `rAF` solo en pantalla) evita re-renders al deslizar, y separar un directorio clínico escaneable de la estética tipo blog hace que el paciente encuentre su especialidad en segundos | Parallax GPU sin re-renders / Arquitectura de directorio clínico | — | — |
| 2026-12-07 | T-12E | #47 | Despegar los botones flotantes del borde inferior (`bottom-0`), añadir `touch-manipulation` y un `loading.tsx` en rutas con datos del servidor evita que el móvil robe el primer toque o parezca bloqueado | Zona segura táctil / `loading.tsx` en Next.js App Router | UX móvil detectado en prueba real (`R-18`) | No (1.ª vez) |
| 2026-12-08 | T-12F | #50 | Hacer opcional cualquier campo nuevo del CMS (`areasOfExpertise`) protege los datos ya publicados, y validar que existen las referencias en Sanity antes de subir imágenes en un seed parcial (`--only-doctors`) evita archivos huérfanos | Migración retrocompatible de esquema / Seed parcial seguro | Orden de validación en prompt (atrapado por Revisor antes del Coder) | No (1.ª vez) |
| 2026-12-09 | T-12G | #53 | Mostrar una fecha UTC fija en servidor y activar la cuenta regresiva en vivo solo tras montar en cliente (pausándola en segundo plano y omitiéndola si no hay `endsAt`) evita errores de hidratación y urgencia falsa | Hidratación determinista / `useSyncExternalStore` | — | — |
| 2026-12-09 | T-12H | #56 | Mantener la misma firma visual de la oferta al pasar de la portada a `/book` (continuidad visual) y mostrar solo reseñas reales verificadas con enlaces saneados refuerza la confianza sin alterar la lógica crítica de citas | Continuidad visual (*Message Match*) / Prueba social verificada | — | — |
| 2026-12-09 | T-12I | #59 | Auditar los datos curados antes de programar (eliminando enlaces muertos y frases cortadas) e incluir `level: 1` en viñetas Portable Text y validación de sedes previa a subir imágenes garantiza un seed parcial (`--only-services`) limpio en web y en `/studio` | Portable Text `level` / Seed parcial idempotente | Datos curados y compatibilidad Studio en prompt (atrapado por Revisor antes del Coder) | No (1.ª vez) |
| 2026-12-09 | T-12J | #62 | Evolucionar un campo del CMS añadiendo el nuevo estructurado (`treatmentDetails`) y ocultando el legado (`treatments` en solo lectura) mientras el mapper traduce ambos evita romper documentos publicados y da al equipo una sola lista clara en `/studio` | Evolución retrocompatible de esquema CMS / Acordeón accesible | Aserciones en tests existentes omitidas en prompt (atrapado por Revisor antes del Coder) | No (1.ª vez) |
| 2026-12-10 | T-12K | #65 | Normalizar categorías duplicadas o con erratas en una capa pura de mapeo canónico y convertir filtros largos en una fila horizontal deslizable en móvil libera la primera pantalla sin tocar la base de datos ni romper enlaces existentes | Canonicalización de filtros / Affordance de scroll horizontal móvil | — | — |

## Errores que se repiten (candidatos a regla)
- **Candidata `R-20` (propuesta tras `T-02` y `T-03`):** *Checklist previo de seguridad y pruebas en prompts `[DELICADA]`* — Antes de enviar cualquier prompt `[DELICADA]` al Revisor, el Manager verifica 4 puntos fijos: (1) orígenes CORS exactos sin comodines globales con credenciales, (2) filtros/proyecciones de webhooks y endpoints verificados 1:1 contra el código real, (3) tests anti-fuga que inyecten valores ficticios en `process.env` y validen la lista exacta de claves permitidas, y (4) sincronía con `.env.example`, `SECURITY.md` y `README.md`. **Dónde va el control:** plantilla de prompts `[DELICADA]` en `AGENTS.md` y `docs/MANAGER.md` (`R-12`). *(Pendiente OK de Augusto.)*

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
