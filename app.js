/* ================================================================
   app.js — Funcionalidad interactiva de la homepage
   - Reloj en tiempo real (fecha y hora)
   - Clima de Montevideo desde Open-Meteo (con caché en localStorage)
   - Proverbio japonés aleatorio
   - To-do list con prioridades y persistencia (localStorage)
   - Reproductor de YouTube (playlist en orden aleatorio)
   - Botón de GitHub
   ================================================================ */

'use strict';

/* ================================================================
   VARIABLES GLOBALES
   ================================================================ */

// Referencias a elementos del DOM que se usan en múltiples funciones
const dom = {
  time:      document.getElementById('time'),
  date:      document.getElementById('date'),
  weatherIcon: document.getElementById('weather-icon'),
  weatherTemp: document.getElementById('weather-temp'),
  weatherDesc: document.getElementById('weather-desc'),
  proverbJp: document.getElementById('proverb-jp'),
  proverbEn: document.getElementById('proverb-en'),
  todoInput: document.getElementById('todo-input'),
  todoPriority: document.getElementById('todo-priority'),
  todoAdd:   document.getElementById('todo-add'),
  todoList:  document.getElementById('todo-list'),
  filters:   document.querySelectorAll('.filter-btn'),
  btnYoutube: document.getElementById('btn-youtube'),
  btnGithub: document.getElementById('btn-github'),
};

// Filtro activo actual (por defecto 'all')
let currentFilter = 'all';


/* ================================================================
   1. RELOJ EN TIEMPO REAL
   Actualiza la hora y la fecha cada segundo.
   ================================================================ */

// Array con los nombres de los meses en español
const MONTHS = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];

// Array con los nombres de los días de la semana en español
const WEEKDAYS = [
  'domingo', 'lunes', 'martes', 'miércoles',
  'jueves', 'viernes', 'sábado',
];

/**
 * Actualiza los elementos #time y #date con la hora y fecha actual.
 * Se ejecuta cada 1000 ms (setInterval).
 */
function updateClock() {
  const now = new Date();

  // Formato de hora HH:MM:SS con dos dígitos
  const hours   = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  dom.time.textContent = `${hours}:${minutes}:${seconds}`;

  // Fecha: "lunes, 26 de mayo de 2026"
  const weekday = WEEKDAYS[now.getDay()];
  const day     = now.getDate();
  const month   = MONTHS[now.getMonth()];
  const year    = now.getFullYear();
  dom.date.textContent = `${weekday}, ${day} de ${month} de ${year}`;
}


/* ================================================================
   2. CLIMA EN MONTEVIDEO
   Obtiene datos desde la API gratuita Open-Meteo.
   Almacena en localStorage con un caché de 30 minutos para evitar
   llamadas innecesarias y mantener datos al recargar con F5.
   ================================================================ */

// Coordenadas de Montevideo, Uruguay
const MONTEVIDEO_LAT = -34.9033;
const MONTEVIDEO_LON = -56.1882;

// Mapa de códigos WMO (World Meteorological Organization) a
// descripciones e iconos en español
const WEATHER_CODES = {
  0:  { desc: 'Cielo despejado',       icon: '☀️' },
  1:  { desc: 'Mayormente despejado',  icon: '🌤️' },
  2:  { desc: 'Parcialmente nublado',  icon: '⛅'  },
  3:  { desc: 'Nublado',               icon: '☁️'  },
  45: { desc: 'Niebla',                icon: '🌫️' },
  48: { desc: 'Niebla con escarcha',   icon: '🌫️' },
  51: { desc: 'Llovizna ligera',       icon: '🌦️' },
  53: { desc: 'Llovizna moderada',     icon: '🌦️' },
  55: { desc: 'Llovizna densa',        icon: '🌧️' },
  61: { desc: 'Lluvia ligera',         icon: '🌧️' },
  63: { desc: 'Lluvia moderada',       icon: '🌧️' },
  65: { desc: 'Lluvia fuerte',         icon: '🌧️' },
  71: { desc: 'Nevada ligera',         icon: '🌨️' },
  73: { desc: 'Nevada moderada',       icon: '🌨️' },
  75: { desc: 'Nevada fuerte',         icon: '🌨️' },
  80: { desc: 'Chubascos ligeros',     icon: '🌦️' },
  81: { desc: 'Chubascos moderados',   icon: '🌦️' },
  82: { desc: 'Chubascos violentos',   icon: '🌧️' },
  95: { desc: 'Tormenta',              icon: '⛈️' },
  96: { desc: 'Tormenta con granizo',  icon: '⛈️' },
  99: { desc: 'Tormenta fuerte c/granizo', icon: '⛈️' },
};

/**
 * Determina el icono y descripción según el código WMO.
 * Si el código no está mapeado, devuelve valores genéricos.
 */
function getWeatherInfo(code) {
  return WEATHER_CODES[code] || { desc: 'Desconocido', icon: '🌊' };
}

/**
 * Actualiza el DOM con los datos del clima.
 */
function displayWeather(data) {
  const info = getWeatherInfo(data.weather_code);
  dom.weatherIcon.textContent = info.icon;
  dom.weatherTemp.textContent = `${Math.round(data.temperature_2m)}°C`;
  dom.weatherDesc.textContent = info.desc;
}

/**
 * Obtiene el clima desde la API de Open-Meteo y guarda en caché.
 */
async function fetchWeather() {
  const url = `https://api.open-meteo.com/v1/forecast`
    + `?latitude=${MONTEVIDEO_LAT}`
    + `&longitude=${MONTEVIDEO_LON}`
    + `&current=temperature_2m,weather_code`
    + `&timezone=America/Montevideo`;

  try {
    const res = await fetch(url);
    const json = await res.json();
    const current = json.current;

    // Guardar en localStorage con timestamp para el caché
    const cache = {
      data: current,
      timestamp: Date.now(),
    };
    localStorage.setItem('weatherCache', JSON.stringify(cache));

    displayWeather(current);
  } catch (err) {
    // Si falla la petición, mostrar mensaje de error
    dom.weatherDesc.textContent = 'Error al cargar';
    dom.weatherTemp.textContent = '--°C';
  }
}

/**
 * Carga el clima: primero intenta usar la caché de localStorage
 * (válida por 30 min). Si no hay caché o expiró, hace fetch.
 */
function loadWeather() {
  const cached = localStorage.getItem('weatherCache');

  if (cached) {
    try {
      const { data, timestamp } = JSON.parse(cached);
      const isValid = (Date.now() - timestamp) < 30 * 60 * 1000; // 30 min

      if (isValid && data) {
        displayWeather(data);
        return;                        // Datos en caché — no hacemos fetch
      }
    } catch (_) {
      // Si el parse falla (caché corrupto), se ignora y se hace fetch
    }
  }

  // No hay caché válida — obtener datos frescos
  fetchWeather();
}


/* ================================================================
   3. PROVERBIO JAPONÉS ALEATORIO
   Array de proverbios con su original (japonés) y enseñanza.
   Se selecciona uno al azar al cargar la página.
   ================================================================ */

const PROVERBS = [
  {
    jp: '七転び八起き',
    en: '"Nanakorobi yaoki" — Caerse siete veces, levantarse ocho. La perseverancia lo es todo.',
  },
  {
    jp: '雨降って地固まる',
    en: '"Ame futte ji katamaru" — Después de la lluvia, la tierra se endurece. La adversidad nos fortalece.',
  },
  {
    jp: '継続は力なり',
    en: '"Keizoku wa chikara nari" — La persistencia es poder. El éxito llega a quien no se rinde.',
  },
  {
    jp: '虎穴に入らずんば虎子を得ず',
    en: '"Koketsu ni irazunba koji wo ezu" — Quien no se arriesga, no obtiene recompensa.',
  },
  {
    jp: '知らぬが仏',
    en: '"Shiranu ga hotoke" — No saber es ser feliz. A veces es mejor ignorar ciertas cosas.',
  },
  {
    jp: '石の上にも三年',
    en: '"Ishi no ue ni mo sannen" — Sobre una piedra, tres años. La paciencia y constancia mueven montañas.',
  },
  {
    jp: '百里を行く者は九十里を半ばとす',
    en: '"Hyakuri wo iku mono wa kyuujyuri wo nakaba to su" — Quien recorre 100 km trata los 90 como la mitad. Nunca bajes la guardia cerca del final.',
  },
  {
    jp: '自業自得',
    en: '"Jigou jitoku" — Cosechas lo que siembras. Cada acción tiene su consecuencia.',
  },
  {
    jp: '一期一会',
    en: '"Ichi-go ichi-e" — Un encuentro, una oportunidad. Cada momento es único e irrepetible.',
  },
  {
    jp: '猿も木から落ちる',
    en: '"Saru mo ki kara ochiru" — Hasta los monos caen de los árboles. Nadie es perfecto, todos cometemos errores.',
  },
];

/**
 * Selecciona un proverbio al azar y lo muestra en el DOM.
 */
function showRandomProverb() {
  const index = Math.floor(Math.random() * PROVERBS.length);
  const proverb = PROVERBS[index];
  dom.proverbJp.textContent = proverb.jp;
  dom.proverbEn.textContent = proverb.en;
}


/* ================================================================
   4. TO-DO LIST CON PERSISTENCIA
   CRUD completo (Crear, Leer, Actualizar, Eliminar) de tareas
   con prioridad (alta/media/baja) y filtros.
   Todos los datos se guardan en localStorage para que persistan
   al recargar la página con F5.
   ================================================================ */

// Clave en localStorage para el array de tareas
const STORAGE_TODOS = 'todos';

/**
 * Obtiene el array de tareas desde localStorage.
 * Si no existe o está corrupto, devuelve un array vacío.
 */
function getTodos() {
  try {
    const raw = localStorage.getItem(STORAGE_TODOS);
    return raw ? JSON.parse(raw) : [];
  } catch (_) {
    return [];
  }
}

/**
 * Guarda el array de tareas en localStorage.
 */
function saveTodos(todos) {
  localStorage.setItem(STORAGE_TODOS, JSON.stringify(todos));
}

/**
 * Renderiza la lista de tareas en el DOM aplicando el filtro activo.
 */
function renderTodos() {
  const todos = getTodos();
  dom.todoList.innerHTML = '';          // Limpia la lista actual

  // Filtra las tareas según el filtro activo
  const filtered = currentFilter === 'all'
    ? todos
    : todos.filter(t => t.priority === currentFilter);

  // Si no hay tareas (o ninguna coincide con el filtro), muestra mensaje
  if (filtered.length === 0) {
    dom.todoList.innerHTML = '<li class="todo-empty">✨ No hay tareas por aquí</li>';
    return;
  }

  // Crea un elemento <li> por cada tarea
  filtered.forEach(todo => {
    const li = document.createElement('li');
    li.className = 'todo-item';
    if (todo.completed) li.classList.add('completed');

    // Checkbox para marcar como completada
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'todo-checkbox';
    checkbox.checked = todo.completed;
    checkbox.addEventListener('change', () => toggleTodo(todo.id));

    // Badge de prioridad (barrita lateral de color)
    const badge = document.createElement('span');
    badge.className = `todo-priority-badge ${todo.priority}`;

    // Texto de la tarea
    const text = document.createElement('span');
    text.className = 'todo-text';
    text.textContent = todo.text;

    // Botón de eliminar
    const delBtn = document.createElement('button');
    delBtn.className = 'todo-delete';
    delBtn.textContent = '✕';
    delBtn.title = 'Eliminar tarea';
    delBtn.addEventListener('click', () => deleteTodo(todo.id));

    // Ensambla los elementos dentro del <li>
    li.appendChild(checkbox);
    li.appendChild(badge);
    li.appendChild(text);
    li.appendChild(delBtn);
    dom.todoList.appendChild(li);
  });
}

/**
 * Agrega una nueva tarea a la lista.
 * Lee el texto del input y la prioridad del selector.
 */
function addTodo() {
  const text = dom.todoInput.value.trim();
  if (!text) {
    dom.todoInput.focus();
    return;                              // No agrega tareas vacías
  }

  const todos = getTodos();

  // Crea el objeto de la tarea con ID único (timestamp)
  const todo = {
    id: Date.now(),
    text: text,
    priority: dom.todoPriority.value,    // 'alta', 'media' o 'baja'
    completed: false,
    createdAt: new Date().toISOString(),
  };

  todos.push(todo);
  saveTodos(todos);
  renderTodos();

  // Limpia el input y mantiene el foco para escribir la siguiente tarea
  dom.todoInput.value = '';
  dom.todoInput.focus();
}

/**
 * Marca o desmarca una tarea como completada.
 */
function toggleTodo(id) {
  const todos = getTodos();
  const todo = todos.find(t => t.id === id);
  if (todo) {
    todo.completed = !todo.completed;
    saveTodos(todos);
    renderTodos();
  }
}

/**
 * Elimina una tarea por su ID.
 */
function deleteTodo(id) {
  const todos = getTodos();
  const filtered = todos.filter(t => t.id !== id);
  saveTodos(filtered);
  renderTodos();
}

/**
 * Cambia el filtro activo y actualiza la lista.
 */
function setFilter(filter) {
  currentFilter = filter;

  // Actualiza la clase 'active' en los botones de filtro
  dom.filters.forEach(btn => {
    const btnFilter = btn.getAttribute('data-filter');
    btn.classList.toggle('active', btnFilter === filter);
  });

  renderTodos();
}


/* ================================================================
   5. BOTÓN DE YOUTUBE
   Abre "Robot Voices" de Twenty One Pilots en YouTube en una
   nueva pestaña. No se usa embed porque el error 153 impedía
   la reproducción embebida de la playlist. Se optó por la
   experiencia completa en youtube.com.
   ================================================================ */

const YOUTUBE_URL = 'https://www.youtube.com/watch?v=o-LPIqIGuH0';

function openYouTubeSong() {
  window.open(YOUTUBE_URL, '_blank', 'noopener,noreferrer');
}


/* ================================================================
   6. BOTÓN DE GITHUB
   Abre el perfil de GitHub en una nueva pestaña.
   ================================================================ */

const GITHUB_URL = 'https://github.com/';

function openGitHub() {
  window.open(GITHUB_URL, '_blank', 'noopener,noreferrer');
}


/* ================================================================
   7. EVENT LISTENERS
   Conecta los eventos del DOM con las funciones anteriores.
   ================================================================ */

// Al hacer clic en "Agregar" o presionar Enter en el input
dom.todoAdd.addEventListener('click', addTodo);
dom.todoInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addTodo();
});

// Filtros de prioridad
dom.filters.forEach(btn => {
  btn.addEventListener('click', () => {
    const filter = btn.getAttribute('data-filter');
    setFilter(filter);
  });
});

// Botón de YouTube
dom.btnYoutube.addEventListener('click', openYouTubeSong);

// Botón de GitHub
dom.btnGithub.addEventListener('click', openGitHub);


/* ================================================================
   8. INICIALIZACIÓN
   Se ejecuta al cargar la página para poner todo en marcha.
   ================================================================ */

// Inicia el reloj y lo actualiza cada segundo
updateClock();
setInterval(updateClock, 1000);

// Carga el clima (con caché o fetch)
loadWeather();

// Muestra un proverbio aleatorio
showRandomProverb();

// Renderiza la to-do list con los datos persistidos
renderTodos();
