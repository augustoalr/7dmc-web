# Guía de Sesión Fotográfica (*Shot List*) — 7DMC Web Redesign

Esta guía define el estándar visual **Quiet Luxury Editorial** aprobado para `7dmc.ae` (sedes **Arjan** y **Jumeirah**, Dubái). Las 4 fotografías editoriales actualmente incluidas en `public/images/editorial/` sirven como **referencia exacta de composición, luz y color** para que el fotógrafo de 7DMC las replique con los espacios reales de la clínica.

Una vez entregadas las fotos reales, el equipo de 7DMC podrá sustituirlas directamente desde el panel `/studio` (Sanity CMS) sin tocar código, o reemplazar los archivos base en el repositorio.

---

## 1. Dirección de arte general

- **Sensación:** calma, precisión clínica, privacidad y arquitectura luminosa (referencia editorial tipo *Architectural Digest* / clínica boutique privada en Dubái).
- **Paleta de color:** blanco puro (`#FFFFFF`), gris perla (`#F8F8F8`), piedra alabastro/travertino cálido (`#F5F2EC` / `#F0EEEB`), madera natural clara y acentos discretos en carbón profundo (`#2A2A2A`).
- **Iluminación:** luz natural de mañana o media tarde filtrada por cortinas translúcidas. Evitar flashes duros, sombras muy marcadas o iluminación fluorescente azulada/verdosa.
- **Orden y limpieza visual:** retirar cables visibles, folletos de plástico, carteles temporales, cajas de guantes, papeleras y pantallas encendidas antes de disparar.
- **Lo que NO queremos:** poses artificiales de banco de imágenes, planos médicos invasivos, saturación alta ni filtros cálidos exagerados (amarillentos).

---

## 2. Lista de tomas editoriales (*Shot List* — 4 fotografías clave)

### Toma 1 — Portada / Hero (`hero-clinic.jpg`)
- **Ubicación sugerida:** Recepción o pasillo arquitectónico principal (Arjan o Jumeirah).
- **Proporción obligatoria:** `16:9` horizontal (mínimo `2400 × 1350 px`).
- **Regla crítica de composición (Espacio negativo izquierdo):**
  - El **45 % izquierdo** del encuadre debe mantenerse **claro, despejado y con muy poco detalle** (pared lisa clara, cortina blanca translúcida o luz natural suave). Sobre esta zona se superpone el titular editorial en carbón `#2A2A2A`, el selector `Arjan | Jumeirah` y los botones píldora.
  - Colocar el foco arquitectónico (mostrador de recepción, arcos, mobiliario o vegetación sobria) en la **mitad derecha** del encuadre.
- **Altura de cámara:** a la altura del pecho (~1,35 m), líneas verticales perfectamente rectas (sin distorsión gran angular).
- **Archivo de referencia:** `public/images/editorial/hero-clinic.jpg`.

### Toma 2 — Especialidad Dental (`specialty-dental.jpg`)
- **Ubicación sugerida:** Gabinete dental con mejor entrada de luz natural.
- **Proporción obligatoria:** `4:3` horizontal (mínimo `1600 × 1200 px`).
- **Composición:** plano medio-abierto del sillón dental en ángulo de tres cuartos, integrado con los muebles cerrados, textura de piedra/madera y cortinas translúcidas.
- **Detalles a cuidar:** lámpara articulada en posición elegante y limpia, bandeja vacía o con un único objeto minimalista, cero tubos colgando fuera de sitio.
- **Archivo de referencia:** `public/images/editorial/specialty-dental.jpg`.

### Toma 3 — Dermatología y Estética (`specialty-dermatology.jpg`)
- **Ubicación sugerida:** Sala de dermatología o medicina estética.
- **Proporción obligatoria:** `4:3` horizontal (mínimo `1600 × 1200 px`).
- **Composición:** bodegón editorial en primer plano sobre superficie de piedra/travertino (bandeja oscura mate con 2–3 frascos sobrios sin etiquetas chillonas y una toalla doblada de lino neutro), con la camilla de tratamiento y luz natural suavemente desenfocadas al fondo (`f/2.8 – f/4`).
- **Archivo de referencia:** `public/images/editorial/specialty-dermatology.jpg`.

### Toma 4 — Medicina Familiar y Consulta (`specialty-family.jpg`)
- **Ubicación sugerida:** Despacho médico de consulta en Arjan o Jumeirah.
- **Proporción obligatoria:** `4:3` horizontal (mínimo `1600 × 1200 px`).
- **Composición:** plano abierto de la mesa de consulta despejada (solo una bandeja sobria con estetoscopio discreto y un libro/cerámica neutra), sillas de paciente bien alineadas y luz natural de ventana con vista suave al exterior de Dubái.
- **Archivo de referencia:** `public/images/editorial/specialty-family.jpg`.

---

## 3. Estándar para retratos de equipo médico (`public/images/doctors/`)

Actualmente la web ya utiliza 6 retratos reales extraídos de `7dmc.ae`. Para futuras incorporaciones de doctores:

- **Proporción recomendada:** `4:5` vertical (mínimo `1000 × 1250 px`).
- **Fondo:** blanco puro uniforme (`#FFFFFF`) o fondo neutro liso claro, consistente con el resto del equipo.
- **Encuadre:** plano medio-corto (de cintura/pecho hacia arriba) dejando al menos un **12–15 % de aire sobre la cabeza** para que el recorte automático (`hotspot`) en web y móvil nunca corte el rostro ni el peinado.
- **Vestuario:** bata médica limpia con bordado de 7DMC o uniforme clínico carbón/negro impecable, mirada directa a cámara con expresión tranquila y cercana.

---

## 4. Requisitos técnicos de entrega

| Parámetro | Hero (`hero-clinic`) | Especialidades (`specialty-*`) | Retratos médicos (`dr-*`) |
| --- | --- | --- | --- |
| Orientación y ratio | Horizontal `16:9` | Horizontal `4:3` | Vertical `4:5` |
| Resolución mínima | `2400 × 1350 px` | `1600 × 1200 px` | `1000 × 1250 px` |
| Formato de entrega | JPEG (calidad 90) o WebP | JPEG (calidad 90) o WebP | WebP o PNG/JPEG limpio |
| Perfil de color | `sRGB` | `sRGB` | `sRGB` |
| Peso orientativo final | `< 700 KB` | `< 600 KB` | `< 200 KB` |

- **Texto alternativo (`alt`):** al subir cada imagen a `/studio`, redactar siempre una descripción breve en inglés (ej. *"Sunlit reception lounge at 7 Dimensions Medical Centre in Dubai"*). Nunca dejar el campo `alt` vacío.
