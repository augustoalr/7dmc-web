# ADR 0001 — Stack técnico: Next.js + Sanity CMS + Resend + Vercel

Fecha: `2026-12-01` · Estado: Aceptada (aprobada por Augusto en Fase B)

## Contexto
7 Dimensions Medical Centre (`7dmc.ae`) necesita salir de WordPress + Elementor por problemas severos de rendimiento (~4,1 s), móvil roto en el primer pantallazo, fricción en citas y fragilidad editorial. El proyecto tiene presupuesto \$0/mes para desarrollo y demo, exige un sitio 100% autoadministrable por personal no técnico (doctores, fotos, servicios, ofertas y blog), migración completa de ~17–20 artículos sin perder SEO, y base preparada para futuro árabe (`RTL`) y futura integración de software clínico de citas.

## Opciones
1. **Next.js (App Router) + Sanity CMS (`/studio`) + Resend + Vercel**
   - *Pros:* Gratis en desarrollo/demo; panel `/studio` embebido e intuitivo con esquemas cerrados (el personal no puede romper el diseño); recorte inteligente de fotos de doctores; revalidación instantánea al publicar; rutas API nativas para formulario inteligente y futuro adaptador clínico; excelente SEO e `i18n`.
   - *Contras:* Al pasar a producción comercial, Vercel Hobby no permite uso comercial y requiere migrar a Vercel Pro (~\$20/mes) o Cloudflare Pages.
2. **Astro + CMS basado en Git (Keystatic / Decap)**
   - *Pros:* Muy ligero y rápido en páginas estáticas.
   - *Contras:* Menos cómodo para personal clínico no técnico (gestión de fotos/recortes y relaciones entre doctores-sedes-servicios más limitada) y requiere reconstrucción completa del sitio en cada cambio editorial.
3. **WordPress Headless + Next.js**
   - *Pros:* Conserva WordPress como backend.
   - *Contras:* Mantiene el coste y la carga de seguridad/mantenimiento de un servidor WordPress activo, contradiciendo el objetivo de migrar fuera de WordPress.

## Decisión
Elegimos **Next.js (App Router) + TypeScript + Tailwind CSS + Sanity CMS embebido (`/studio`) + Resend + Vercel**. Aislaremos Sanity y Resend detrás de interfaces propias (`src/lib/cms/` y `src/lib/booking/`) para mantener agnosticismo de dependencias y poder enchufar un software de citas clínico en el futuro sin rehacer la interfaz.

## Consecuencias
- **Ganamos:** Velocidad *mobile-first*, autoadministración real a prueba de roturas de diseño, coste \$0 en demo y SEO limpio con redirecciones `301`.
- **Vigilaremos:** Plan de hosting al pasar a producción comercial (`T-13`), límites de la capa gratuita de Sanity/Resend y revisión obligatoria con Revisor en esquemas, migración y API de citas (`R-02`).
