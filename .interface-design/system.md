# Andiamo — sistema de diseño (dirección y decisiones)

Fuente de verdad de la *dirección* visual. Los tokens viven en `src/app/globals.css`
(`@theme`); las convenciones operativas en `AGENTS.md`. Este archivo registra el
**por qué** y las medidas que no se deducen del código.

## Intención

- **Humano**: Bruno o Katia, en la calle, con una mano, mirando el teléfono entre
  una estación de tren y un hostel. También un recruiter que entra desde el CV.
- **Verbo**: orientarse — ¿dónde estoy, qué sigue, dónde está el voucher?
- **Sensación**: álbum de figuritas Panini + cuaderno de viaje. Cálido, impreso,
  editorial. Nunca "app de productividad", nunca SaaS frío.

## Mundo del producto (domain exploration)

- Dominio: álbum de figuritas (láminas, la dorada rara), pasaporte y sellos,
  boletos de tren Eurail, etiquetas de equipaje, postales, banderines, itinerario
  de mano escrito.
- Mundo de color: papel crema envejecido (`canvas`), ladrillo de techos europeos
  (`brick`), dorado de medallas/marcos (`gold`), verde cancha (`success`), tinta
  de imprenta cálida (`ink`). El violeta `special` es la excepción deliberada
  para "candidata" (fuera del mundo físico a propósito: lo tentativo no existe
  todavía).

## Firma (los movimientos que solo Andiamo hace)

1. **Figurita liviana**: un borde fino y un offset duro de 1,5px (`card-shadow`). Toda
   tarjeta es "figurita pegada al papel". Press de CTA = la figurita se aplasta
   (`translate 1.5px + shadow-none`). Solo lo que flota (barra, toast) lleva difuso.
2. **La figurita dorada**: la parada ACTUAL es la figurita especial del álbum —
   fondo y borde doble gold, el único `border-2` de la app. El momento "estás acá" es
   el más celebrado.
3. **Numerales editoriales**: Archivo 900 (`font-numeral`) para los números
   (orden de la parada, noches, totales). Los totales de `/stops` son una línea
   discreta, sin tarjeta: el foco es la parada actual. Nunca tres cajitas iguales.
4. **La mano (`Mark`)**: en vacíos, errores y al final de las listas largas, como la
   llama en Spitwise. Nunca al lado de un dato.

## Rechazos explícitos (defaults que NO usamos)

- Tres columnas de stats idénticas → una línea con número + palabra.
- Bloques ladrillo a pantalla y otra tipografía (rediseño total 2026-12, revertido a
  pedido de Bruno: "perdió su identidad"). Cambios de estética, de a poco y desde acá.
- Mayúsculas en texto chico y datos encadenados con "·": van en columnas, renglones o
  frases. La mayúscula es de Anton.
- Tarjetas dentro de tarjetas: adentro van filas con línea fina.
- **El timeline de /stops es una lista plana a pedido de Bruno** (2026-08-01):
  bandera en cada card + país en la meta, sin headers por país — se probó la
  agrupación estilo álbum y no gustó; no reintroducirla.
- Iconos genéricos icon-izquierda-label en grillas 2×N sin jerarquía.
- Gradientes decorativos, glassmorphism, sombras negras genéricas, Inter.

## Jerarquía y densidad

- **Un focal point por vista**: `/stops` = la parada de hoy; `/stops/[slug]` = la
  city card; `/guias/[g]/[d]` = la lectura; `/login` = el CTA de demo.
  - `/login` lo cumple literal desde 2026-08: **una sola card** (copy + CTA +
    línea de stack) y el gate de contraseña plegado en un `<details>` discreto,
    abierto server-side solo si hay error. Se fueron el separador "o" y la
    segunda card, que competían con el focal.
  - **Rechazo explícito**: nada de franja de stat editorial en `/login` (se probó
    un numeral "14 regiones con guía propia" y Bruno lo bajó, 2026-08). La card
    dice qué es y manda a la demo; sumar una cifra que nadie pidió le roba
    atención al único focal.
- Escala tipográfica: tokens `text-caption/meta/title-sm/title/title-lg/title-xl/numeral`
  (12/13/14/16/18/22/26) + escala Tailwind estándar. Anton siempre uppercase.
  Jerarquía por peso y color antes que por tamaño (Hanken 400–800).
- Densidad: mobile cómodo — cards `p-4`, listas `gap-3`, grupos separados por
  `space-y-5`+; dentro de un grupo `space-y-2/3`. Base 4px.
- Texto: 4 niveles — `ink` / `ink-2` / `ink-3` / `ink-faint`. Los tres primeros
  pasan WCAG AA sobre canvas/surface (ink-3 también da ≥4.5:1 sobre surface-2 — no aclarar);
  `ink-faint` es solo placeholder/disabled, nunca texto informativo.
- Acentos como texto: `gold` y `brick` NO alcanzan AA en tamaños chicos — para
  labels usar `gold-ink` / `brick-ink` (los tonos "tinta" existen para eso).

## Profundidad y superficie (elegida, no mezclar)

- Estrategia única: **borde fino + offset duro corto**. `border-border` default,
  `border-strong` hover, `border-2` solo en la parada actual.
- Inputs más oscuros que la superficie (`surface-2`), sin borde — se "hunden" para recibir.
- Radios: `xl 12` (cards, campos) / `3xl 24` (hojas) / `full` (botones, chips, barra).
  Concéntrico: exterior = interior + padding.

## Motion

- Tokens en `:root` (transitions.dev): stagger 40 / micro 80 / quick 150 /
  fast 250 / medium 350 / slow 400 / very-slow 500 ms; `--ease-smooth-out`.
- Springs canónicos en `src/lib/motion.ts` (hoja y pill de nav sin rebote, toast 500/32).
- Entradas con `animate-fade-in` + `stagger-*`; cierres más rápidos que aperturas.
- Reduced motion: media query global + `MotionConfig reducedMotion="user"`.

## Componentes con medidas

- `Button` primary — píldora, min-h 50px · Anton uppercase · `hard-shadow-ink` · press
  1,5px. Como link: prop `href`. `sm` — 44px.
- `Card` — `cardClass` (chrome) + `p-4`; hover lift 1px + `hover-shadow-ink`.
- `SectionHeader` — 18px/700 en minúscula normal, contador al lado, acción a la derecha.
- Label — `label-text` (13px/600) + color explícito. Form label: `<Label>`/`labelClass`.
- `SaveBar` — pie de hoja siempre visible; `Fold` — parte del formulario plegada con resumen.
- Touch: 44px mínimo en todo (`rowActionBtn`, `h-11 w-11`, `min-h-[44px]`).
- TabBar — barra flotante: ítems de 48px, píldora `layoutId="tab-pill"`, activo
  `brick-ink` sobre `brick-bg`. Las páginas dejan lugar con `pb-tabbar`.

## Registro

- **2026-12**: rediseño sutil, el mismo tipo de trabajo que en Spitwise. Mismos datos,
  pantallas y secciones; cambian superficies, botones, textos, barra, encabezado y hojas.

## Mejoras de 2026-12 (accesibilidad, uso diario y escritorio)

- Foco en ladrillo pleno; íconos en 14/16/20/24 con trazo 2; un `h1` por pantalla.
- Itinerario: visitadas en un renglón, tentativas sin número, cierre dorado al terminar el viaje.
- Ciudad: documentos antes que notas. "Salir" con confirmación, fuera del header.
- Guías: índice plegado desde 4 secciones, una sola línea entre secciones, listas con sus números.
- Desde 1024px, dos columnas dentro de 896px; el teléfono no cambia.
- Descartado: agrupar el itinerario por país, pantalla de resumen, cifras en el login, otra tipografía.
