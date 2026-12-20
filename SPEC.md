# SPEC — La Correspondencia de Santa

## 1. Objetivo

**La Correspondencia de Santa** es una aplicación web interactiva con estética navideña que permite a cualquier persona escribir una carta dirigida a Santa Claus, enviarla al Polo Norte y recibir de inmediato una respuesta personalizada en formato de postal festiva, además de consultar las cartas enviadas recientemente en un buzón compartido.

La aplicación está diseñada desde el inicio con una arquitectura limpia y lista para ejecutarse en producción sobre **Google Cloud Run**.

---

## 2. Stack técnico

- **Framework:** Next.js `16.5.1` (App Router, Turbopack, `output: "standalone"`)
- **Lenguaje:** TypeScript `^5`
- **UI y Estilos:** React `19.3.1` + Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`)
- **Tipografías:** `Playfair Display` (títulos), `Plus Jakarta Sans` (interfaz) y `Caveat` (tipografía manuscrita para el mensaje y la firma de la postal), cargadas con `next/font/google`
- **Contenedor y Despliegue:** Docker multi-etapa (`node:22-alpine`), escuchando en `0.0.0.0:8080` para Google Cloud Run

---

## 3. Funcionalidades

### Formulario de envío (`src/app/page.tsx`)
- Diseño responsivo en dos paneles (una columna en dispositivos móviles, dos columnas en escritorio).
- Tres campos obligatorios: **"Tu nombre"**, **"Tu ciudad"** y **"Tu carta para Santa"**.
- Validación en cliente y servidor: ningún campo puede enviarse vacío y la carta tiene un límite máximo de **500 caracteres** con contador en tiempo real.
- **Chips de sugerencias rápidas** para insertar o complementar ideas en la carta con un clic.
- Botón **"Enviar carta al Polo Norte"** con estado de carga: *"Los elfos están entregando tu carta..."*.

### Postal de Santa (`POST /api/carta`)
- Al enviar la carta, el servidor genera una respuesta cálida y festiva mediante `generarRespuesta({ nombre, ciudad, carta })` en `src/lib/santa.ts`.
- La respuesta se muestra en el panel derecho bajo la pestaña **"Postal de Santa"** con diseño de postal real: borde exterior tipo sello postal perforado (`.postcard-stamp-shell`), franja de correo aéreo, matasellos y estampilla perforada del Polo Norte (`.postage-stamp-perforated`), destinatario, ciudad, mensaje en tipografía manuscrita (`Caveat`), firma **"Santa Claus, Polo Norte"** y fecha de envío.

### Animación ambiental de nieve (`src/components/Snowfall.tsx`)
- Efecto sutil de nieve cayendo en el fondo implementado con CSS puro (`@keyframes snowfall` usando `transform: translate3d`) sin bucles en JavaScript.
- Optimizado para celular y legibilidad: renderiza menos copos en pantallas pequeñas (`hidden sm:block`), se ubica detrás del contenido (`z-0` con `pointer-events-none` frente a `z-10` en encabezado y paneles) y respeta `prefers-reduced-motion: reduce`.

### Cartas recientes (`GET /api/carta`)
- La pestaña **"Cartas recientes"** consulta `GET /api/carta` y lista las cartas enviadas en orden cronológico inverso (de la más reciente a la más antigua).
- Muestra remitente, ciudad, fecha/hora y el texto de la carta, con un acceso directo (**"Ver postal de Santa →"**) para volver a visualizar la postal correspondiente.

---

## 4. Estructura de archivos

```text
carta_santa/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── carta/
│   │   │       └── route.ts    # Endpoints GET y POST /api/carta
│   │   ├── globals.css         # Paleta navideña, bordes de postal y animación snowfall
│   │   ├── layout.tsx          # Layout raíz, metadatos y fuentes Google
│   │   └── page.tsx            # Interfaz principal de dos paneles
│   ├── components/
│   │   └── Snowfall.tsx        # Nieve ambiental ligera en CSS
│   └── lib/
│       └── santa.ts            # Plantillas de respuesta y almacén en memoria
├── .dockerignore               # Exclusiones para build de Docker
├── .gcloudignore               # Exclusiones para Google Cloud Build / Run
├── .gitignore                  # Exclusiones de Git (incluye .env*)
├── Dockerfile                  # Imagen multi-etapa para Cloud Run (puerto 8080)
├── next.config.ts              # Configuración Next.js con output: "standalone"
├── package.json                # Dependencias y scripts npm
├── SPEC.md                     # Especificación del proyecto
└── tsconfig.json               # Configuración de TypeScript
```

---

## 5. Cómo correr en local

1. **Instalar dependencias** (si aún no se han instalado):
   ```bash
   npm install
   ```

2. **Iniciar servidor de desarrollo**:
   ```bash
   npm run dev
   ```
   La aplicación estará disponible en `http://localhost:3000`.

3. **Compilar y probar en modo producción local**:
   ```bash
   npm run build
   npm start
   ```

---

## 6. Cómo desplegar en Cloud Run

El proyecto incluye `output: "standalone"` en `next.config.ts`, un `Dockerfile` multi-etapa configurado en `0.0.0.0:8080` y los archivos `.dockerignore` y `.gcloudignore`.

### Despliegue directo desde el código fuente

```bash
gcloud run deploy carta-santa \
  --source . \
  --region us-central1 \
  --port 8080 \
  --allow-unauthenticated
```

### Construcción y prueba local de la imagen Docker (opcional)

```bash
docker build -t carta-santa .
docker run -p 8080:8080 carta-santa
```

---

## 7. Decisiones tomadas

- **Respuestas prediseñadas en esta etapa:** La función `generarRespuesta({ nombre, ciudad, carta })` en `src/lib/santa.ts` selecciona entre 5 plantillas festivas en español sin depender aún de servicios externos ni llaves de API. Se aisló en un módulo dedicado para poder reemplazar su implementación por un modelo de IA sin cambiar la UI ni la ruta API.
- **Almacenamiento en memoria del servidor:** Las cartas recientes se guardan en `globalThis.__santaCartasStore` (con un tope de 50 registros en memoria). Esto simplifica la primera versión sin requerir base de datos, aunque los datos se reinician si el contenedor se reinicia o escala a múltiples instancias.
- **Salida `standalone` de Next.js:** Reduce drásticamente el tamaño final de la imagen Docker para arranques rápidos en Cloud Run.
- **Nieve ambiental con CSS puro (`translate3d`):** Se evitó usar `canvas` o `requestAnimationFrame` para no consumir CPU/batería en celulares; los copos usan capas compuestas por GPU, menor densidad en móvil y se desactivan con `prefers-reduced-motion: reduce`.

---

## 8. Pendientes

- **Conectar un modelo de IA para las respuestas de Santa:** Reemplazar la lógica de plantillas en `generarRespuesta` (p. ej. integrando la API de Gemini) para generar respuestas únicas basadas en el contenido real de cada carta.
- **Persistencia permanente de las cartas:** Migrar el almacén en memoria hacia una base de datos persistente (p. ej. Cloud Firestore, Cloud SQL / PostgreSQL o Supabase) para conservar las cartas entre reinicios y réplicas de Cloud Run.
- **Moderación y seguridad:** Agregar control básico de tasa (rate limiting) y moderación de contenido antes de publicar cartas en la pestaña **"Cartas recientes"**.
