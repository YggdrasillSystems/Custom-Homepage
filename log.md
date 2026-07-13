# Log de desarrollo — Yggdrasill Systems Homepage

## Progreso desde 0

### Paso 1 — `index.html` (estructura completa)

Se creó el archivo HTML con la siguiente arquitectura:

- **`<head>`:** Configuración de charset, viewport responsive, título de la página.
- **Fuentes:** Google Fonts — `Cinzel` para la marca (elegante/ornamental) e `Inter` para el contenido (moderna/limpia).
- **Burbujas de fondo:** 8 elementos `.bubble` con propiedades CSS personalizadas (`--size`, `--left`, `--delay`, `--duration`) para crear un efecto submarino animado.
- **`<header>`:** Reloj (hora actualizada cada segundo), fecha en español y clima de Montevideo desde Open-Meteo.
- **`<main>`:** Tres secciones:
  - Proverbio japonés aleatorio con su traducción/enseñanza.
  - To-do list con input, selector de prioridad (alta/media/baja), botón de agregar, filtros y lista renderizada dinámicamente.
  - Botones de acción: YouTube playlist (con shuffle) y GitHub.
- **`<footer>`:** Marca "Yggdrasill Systems" en tipografía Cinzel con degradado cian, y subtítulo "Deep Blue · Dev Dashboard".
- **Reproductor YouTube:** Contenedor oculto que se muestra al activar el botón.
- **Scripts:** API de YouTube IFrame y `app.js`.

### Paso 2 — `styles.css` (estilizado deep blue + tiburones)

- **Variables CSS:** Paleta completa con azules profundos (#02040c, #0a0e27), cian neón (#00d4ff), blanco azulado (#e0e0ff), colores de prioridad (rojo/naranja/verde).
- **Body:** Fondo con gradientes radiales para simular profundidad oceánica.
- **Burbujas:** Animación `@keyframes float` con trayectoria vertical, escalado y opacidad variable.
- **Glassmorphism:** Tarjetas con `backdrop-filter: blur(12px)` y bordes traslúcidos.
- **To-do list:** Checkbox, badge de prioridad (barrita de color), botón de eliminar, scroll personalizado.
- **Botones:** Efecto glow al hover con sombra cian y elevación (`translateY(-2px)`).
- **Marca:** Texto con gradiente lineal en `background-clip` para el efecto de color degradado.
- **Responsive:** Media query para pantallas ≤600px apilando elementos verticalmente.
- **Scrollbar:** Personalizada (delgada, cian, con track oscuro).

### Paso 3 — `app.js` (funcionalidad interactiva)

- **Reloj:** `updateClock()` con `setInterval` cada 1000ms. Formato HH:MM:SS y fecha en español.
- **Clima:** `fetchWeather()` llama a Open-Meteo (gratis, sin API key). Los datos se guardan en `localStorage` con un caché de 30 minutos para persistir al recargar con F5. Mapa de códigos WMO → descripciones e iconos.
- **Proverbios:** Array de 10 proverbios japoneses con su enseñanza. `showRandomProverb()` elige uno al azar.
- **To-do list:**
  - `getTodos()` / `saveTodos()` lee/escribe en `localStorage`.
  - `renderTodos()` pinta la lista filtrando por prioridad.
  - `addTodo()` agrega con ID único (`Date.now()`).
  - `toggleTodo()` marca/desmarca completada.
  - `deleteTodo()` elimina por ID.
  - `setFilter()` cambia el filtro activo y actualiza botones/clase.
- **YouTube:** Se usa un iframe directo con índice aleatorio (pseudo-shuffle), porque la API de YouTube IFrame devolvía error 153 (embedding bloqueado por la playlist).
- **GitHub:** `window.open()` con `noopener,noreferrer` por seguridad.
- **Event Listeners:** Click en botón agregar, Enter en input, clics en filtros, botones YouTube/GitHub.
- **Inicialización:** Se ejecuta todo al cargar la página.

### Paso 4 — Vista en navegador + `log.md`

Se abrió `index.html` en el navegador para verificar el diseño y funcionalidad. Se documentó todo el progreso en este archivo `log.md`.

### Paso 5 — Comentarios explicativos

Cada archivo (`index.html`, `styles.css`, `app.js`) tiene comentarios detallados en español explicando la función de cada bloque, selector y función.

---

## Resumen técnico

| Archivo | Líneas aprox. | Propósito |
|---------|--------------|-----------|
| `index.html` | ~185 | Estructura semántica de la página |
| `styles.css` | ~670 | Estilos visuales con temática deep blue |
| `app.js` | ~540 | Lógica interactiva y persistencia |
| `log.md` | — | Documentación del progreso |

**APIs externas utilizadas:**
- Open-Meteo (clima) — gratuita, sin API key
- Google Fonts (Cinzel + Inter)

**Persistencia:** `localStorage` para tareas y caché del clima.

---

## Refactors y correcciones posteriores

### 🐛 Bugfix — Reproductor de YouTube no se reproducía

**Problema:** El callback `onYouTubeIframeAPIReady` se definía como `window.onYouTubeIframeAPIReady = function()` en `app.js`, pero el script estático `<script src="https://www.youtube.com/iframe_api">` se cargaba antes en el HTML. Esto generaba una condición de carrera: si la API de YouTube terminaba de cargar antes de que `app.js` se ejecutara, el callback nunca existía y el reproductor no se creaba.

**Solución:**
- Se eliminó la etiqueta `<script src="https://www.youtube.com/iframe_api">` del HTML.
- En `app.js` se implementó `loadYouTubeAPI()` que:
  1. Define `window.onYouTubeIframeAPIReady` primero.
  2. Crea dinámicamente la etiqueta `<script>` y la agrega al `<body>`.
  3. En `onReady` del player se llama a `setShuffle(true)` + `playVideo()` automáticamente.
- `playPlaylist()` invoca `loadYouTubeAPI()` al hacer clic, garantizando que el callback ya exista cuando la API termine de cargar.

### 🔄 Mejora responsive — 3 breakpoints

Se reemplazó la única media query a 600px por tres puntos de quiebre:

| Breakpoint | Target | Cambios principales |
|-----------|--------|-------------------|
| ≤ 1100px | Laptops pequeñas / tablets grandes | Contenedor más angosto, hora y temp reducidas |
| ≤ 768px | Tablets | Header en columna, padding general reducido, brand más pequeño |
| ≤ 480px | Móviles | Inputs apilados verticalmente, botones en columna, reproductor YouTube más pequeño |

### 🎨 Botón Playlist — solo icono

- Se eliminó la etiqueta `<span class="btn-label">Playlist</span>` del botón de YouTube.
- Se agregó la clase `.play-triangle` al span del icono.
- CSS nuevo: triángulo más grande (`font-size: 2rem`), con glow (`drop-shadow`) y animación de escala al hover.

### 🦈 Favicon con tiburón

Se agregó al `<head>` de `index.html` un favicon inline en formato SVG que renderiza el emoji 🦈:

```html
<link rel="icon" href="data:image/svg+xml,...🦈...">
```
Esto evita tener que generar un archivo .ico o .png externo.

### 📝 Actualización de comentarios

Todos los archivos fueron revisados y los comentarios nuevos se añadieron en español explicando cada cambio.

---

## Segunda ronda de correcciones

### 🐛 Error 153 — Reproductor YouTube no embebe la playlist

**Problema:** Al hacer clic en el botón "Playlist", el reproductor se mostraba pero con el error "Error 153" de YouTube, impidiendo la reproducción.

**Causa:** El error 153 significa "Invalid parameter value" en la API de YouTube IFrame. Ocurre porque al usar `listType: 'playlist'` con `list`, YouTube detecta ciertos parámetros como inválidos para el embed. Además, algunas playlists o videos tienen restricciones de embedding (`<embed>` no permitido), y la API IFrame es más restrictiva que un iframe directo.

**Solución:** Se reemplazó toda la lógica de la API de YouTube IFrame por un iframe directo:

1. Se eliminaron las variables globales `youtubePlayer` y `youtubeReady`.
2. Se eliminó la función `loadYouTubeAPI()` y el callback `onYouTubeIframeAPIReady`.
3. **Nueva `playPlaylist()`**:
   - Crea un elemento `<iframe>` directamente.
   - Apunta a `https://www.youtube.com/embed/videoseries?list=...`.
   - Agrega `&index=N` con un número aleatorio (1–50) para que cada clic comience desde un video distinto (**pseudo-shuffle**).
   - Usa `&autoplay=1` para reproducción automática.
   - Se inyecta el iframe dentro del contenedor `#youtube-player`.
4. Se limpiaron los comentarios en HTML y JS que referenciaban la API IFrame.
5. Se eliminó la referencia a la API de YouTube de la lista de dependencias.

**Ventajas del iframe directo:**
- Sin condiciones de carrera ni scripts externos que cargar.
- El índice aleatorio da la sensación de shuffle.
- Funciona incluso si la playlist tiene restricciones parciales de embedding.
- Menos código, más mantenible.

### 🔄 Actualización de `log.md`

Se corrigió la entrada de YouTube en el resumen técnico y se documentó esta segunda corrección.

---

## Tercera ronda de correcciones

### 🐛 Error 153 persistente — Cambio de estrategia: abrir en YouTube

**Problema:** El iframe directo de la playlist seguía mostrando error 153. El error indica que YouTube rechaza el embedding del contenido específico, ya sea por restricciones de la playlist o de videos individuales.

**Solución definitiva:** Se reemplazó el embed por una apertura directa en YouTube:

1. **`app.js`:** 
   - Se eliminó `playPlaylist()` (creaba iframe) y se reemplazó por `openYouTubeSong()`.
   - Ahora al hacer clic en ▶ se ejecuta `window.open('https://www.youtube.com/watch?v=o-LPIqIGuH0', '_blank', 'noopener,noreferrer')`.
   - Se eliminó la referencia `playerContainer` del objeto `dom`.
   - Se actualizó el event listener a `openYouTubeSong`.

2. **`index.html`:**
   - Se eliminó el `<div id="youtube-player">` que ya no se usa.
   - Se actualizó el comentario del botón de YouTube.

3. **`styles.css`:**
   - Se eliminaron los estilos de `#youtube-player` y su referencia responsive.

4. **`log.md`:** Se documentó este cambio.

**Por qué esta solución:**
- Error 153 = embedding bloqueado por el contenido. No hay forma de forzarlo desde el cliente.
- Abrir en YouTube da la experiencia completa: shuffle real, calidad adaptativa, letra, etc.
- El usuario puede elegir reproducir en segundo plano, lista completa, etc.
