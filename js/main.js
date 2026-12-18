const raiz = document.documentElement;
const quieto = raiz.classList.contains("quieto");
const conMouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
const uno = (selector, base = document) => base.querySelector(selector);
const todos = (selector, base = document) => [...base.querySelectorAll(selector)];
const limitar = (valor, min, max) => Math.min(max, Math.max(min, valor));

/* ---------- Tema claro y oscuro ---------- */
const botonTema = uno(".boton-tema");

function describirTema() {
  const oscuro = raiz.classList.contains("oscuro");
  botonTema.setAttribute("aria-label", oscuro ? "Cambiar a modo claro" : "Cambiar a modo oscuro");
}

if (botonTema) {
  describirTema();
  botonTema.addEventListener("click", () => {
    const oscuro = raiz.classList.toggle("oscuro");
    localStorage.setItem("theme", oscuro ? "dark" : "light");
    describirTema();
  });
}

/* ---------- Animaciones ---------- */
// Si el sistema pide menos movimiento, el sitio carga quieto y aparece un botón para activarlo.
const botonMover = uno(".boton-mover");

if (botonMover && matchMedia("(prefers-reduced-motion: reduce)").matches) {
  botonMover.hidden = false;
  const accion = quieto ? "Activar animaciones" : "Detener animaciones";
  botonMover.setAttribute("aria-label", accion);
  botonMover.title = accion;
  botonMover.addEventListener("click", () => {
    localStorage.setItem("movimiento", quieto ? "si" : "no");
    location.reload();
  });
}

/* ---------- Menú en pantallas pequeñas ---------- */
const menu = uno(".menu");
const botonMenu = uno(".boton-menu");

function abrirMenu(abierto) {
  menu.classList.toggle("abierto", abierto);
  botonMenu.setAttribute("aria-expanded", String(abierto));
  botonMenu.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");
}

if (botonMenu) {
  botonMenu.addEventListener("click", () => abrirMenu(!menu.classList.contains("abierto")));
  todos(".menu-enlaces a").forEach((enlace) => enlace.addEventListener("click", () => abrirMenu(false)));
  document.addEventListener("click", (e) => { if (!menu.contains(e.target)) abrirMenu(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") abrirMenu(false); });
}

/* ---------- Frase que se ilumina palabra por palabra ---------- */
const frase = uno(".frase");
let palabras = [];

if (frase && !quieto) {
  const texto = frase.textContent.trim().split(/\s+/);
  frase.textContent = "";
  texto.forEach((palabra, i) => {
    const span = document.createElement("span");
    span.className = "palabra";
    span.textContent = palabra;
    frase.append(span, i < texto.length - 1 ? " " : "");
  });
  palabras = todos(".palabra", frase);
}

function iluminar() {
  if (!palabras.length) return;
  const { top, height } = frase.getBoundingClientRect();
  const avance = (innerHeight * 0.82 - top) / (height + innerHeight * 0.3);
  const leidas = Math.round(limitar(avance, 0, 1) * palabras.length);
  palabras.forEach((palabra, i) => palabra.classList.toggle("leida", i < leidas));
}

/* ---------- Menú según el fondo y la sección ---------- */
const franjas = todos(".azul");
const enlacesMenu = todos('.menu-enlaces a[href^="#"]');
const secciones = enlacesMenu.map((enlace) => uno(enlace.getAttribute("href")));
const marcador = uno(".menu-marcador");
let seccionActiva = null;

// Letras blancas sobre las franjas azules y azul marino sobre el fondo blanco.
// data-desde y data-hasta indican qué parte de la franja es realmente azul.
function pintarMenu() {
  const { top: arriba, height: alto } = menu.getBoundingClientRect();
  const linea = arriba + alto / 2;
  const azul = franjas.some((franja) => {
    const { top, height } = franja.getBoundingClientRect();
    const avance = (linea - top) / height;
    return avance >= Number(franja.dataset.desde || 0) && avance <= Number(franja.dataset.hasta || 1);
  });
  menu.classList.toggle("sobre-azul", azul);
}

function moverMarcador() {
  if (!marcador) return;
  marcador.classList.toggle("visible", Boolean(seccionActiva));
  if (!seccionActiva) return;
  marcador.style.width = `${seccionActiva.offsetWidth}px`;
  marcador.style.transform = `translateX(${seccionActiva.offsetLeft}px)`;
}

function marcarSeccion() {
  const linea = innerHeight * 0.4;
  let actual = null;
  secciones.forEach((seccion, i) => {
    if (!seccion) return;
    const { top, bottom } = seccion.getBoundingClientRect();
    if (top <= linea && bottom > linea) actual = enlacesMenu[i];
  });
  if (actual === seccionActiva) return;
  seccionActiva = actual;
  enlacesMenu.forEach((enlace) => {
    enlace.classList.toggle("activo", enlace === actual);
    if (enlace === actual) enlace.setAttribute("aria-current", "location");
    else enlace.removeAttribute("aria-current");
  });
  moverMarcador();
}

/* ---------- Proyectos apilados ---------- */
const proyectos = todos(".proyecto");
const enlacesPila = todos(".pila-indice a[data-n]");
const barraPila = uno(".pila-barra");
let proyectoActivo = -1;

// El CSS necesita el alto de cada tarjeta para saber en qué punto fijarla.
function medirPila() {
  proyectos.forEach((proyecto) => {
    proyecto.style.setProperty("--alto-real", `${proyecto.offsetHeight}px`);
  });
}

// Cada tarjeta se encoge un poco a medida que la siguiente la cubre.
function apilar() {
  if (!proyectos.length) return;
  const rects = proyectos.map((proyecto) => proyecto.getBoundingClientRect());
  let activo = 0;
  proyectos.forEach((proyecto, i) => {
    const siguiente = rects[i + 1];
    const tapada = siguiente
      ? limitar((rects[i].bottom - siguiente.top) / rects[i].height, 0, 1)
      : 0;
    if (!quieto) proyecto.style.setProperty("--tapada", tapada.toFixed(3));
    if (rects[i].top < innerHeight * 0.45) activo = i;
  });
  if (activo === proyectoActivo) return;
  proyectoActivo = activo;
  enlacesPila.forEach((enlace, i) => enlace.classList.toggle("activo", i === activo));
  const enlace = enlacesPila[activo];
  barraPila.style.transform = `translateY(${enlace.offsetTop + (enlace.offsetHeight - 24) / 2}px)`;
}

/* ---------- Un solo cálculo por cuadro al hacer scroll ---------- */
let enCola = false;

function alMover() {
  enCola = false;
  if (menu) {
    pintarMenu();
    marcarSeccion();
  }
  apilar();
  iluminar();
}

function encolar() {
  if (enCola) return;
  enCola = true;
  requestAnimationFrame(alMover);
}

function alMedir() {
  medirPila();
  alMover();
  moverMarcador();
}

addEventListener("scroll", encolar, { passive: true });
addEventListener("resize", alMedir);
addEventListener("load", alMedir);
alMedir();

/* ---------- Aparición y contadores ---------- */
function contar(elemento) {
  const final = Number(elemento.dataset.contar);
  const inicio = performance.now();
  const paso = (ahora) => {
    const t = limitar((ahora - inicio) / 1500, 0, 1);
    elemento.textContent = Math.round(final * (1 - (1 - t) ** 4));
    if (t < 1) requestAnimationFrame(paso);
  };
  paso(inicio);
}

const observador = new IntersectionObserver((entradas) => {
  entradas.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    observador.unobserve(target);
    if (!target.dataset.contar) target.classList.add("visto");
    else if (!quieto) contar(target);
  });
}, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });

todos(".aparece, .fases, [data-contar]").forEach((elemento) => observador.observe(elemento));

/* ---------- Insignias que se inclinan con el mouse ---------- */
if (conMouse && !quieto) {
  todos(".insignia").forEach((tarjeta) => {
    const poner = (nombre, valor) => tarjeta.style.setProperty(nombre, valor);
    tarjeta.addEventListener("pointermove", (e) => {
      const caja = tarjeta.parentElement.getBoundingClientRect();
      const x = (e.clientX - caja.left) / caja.width;
      const y = (e.clientY - caja.top) / caja.height;
      poner("--ry", `${(x - 0.5) * 12}deg`);
      poner("--rx", `${(0.5 - y) * 10}deg`);
      poner("--mx", `${x * 100}%`);
      poner("--my", `${y * 100}%`);
    });
    tarjeta.addEventListener("pointerleave", () => {
      poner("--rx", "0deg");
      poner("--ry", "0deg");
    });
  });
}

/* ---------- Barras de luz en las franjas azules ---------- */
function encenderBarras(lienzo) {
  const ctx = lienzo.getContext("2d");
  const franja = lienzo.parentElement;
  const pasoX = 18;
  const pasoY = 21;
  const mouse = { x: -999, y: -999 };
  let ancho = 0;
  let alto = 0;
  let visible = false;
  let ultimo = 0;

  function dibujar(tiempo) {
    const t = tiempo / 1000;
    const niveles = Array.from({ length: 10 }, () => []);
    for (let x = pasoX / 2; x < ancho; x += pasoX) {
      const lado = Math.abs(x / ancho - 0.5) * 2;
      const borde = limitar((lado - 0.34) / 0.5, 0, 1);
      const columna = Math.sin(x * 0.021 + t * 0.55) + Math.sin(x * 0.047 - t * 0.8);
      for (let y = pasoY / 2; y < alto; y += pasoY) {
        const onda = (columna + Math.sin(y * 0.013 - t * 0.9 + x * 0.006) + 3) / 6;
        const cerca = Math.max(0, 1 - Math.hypot(x - mouse.x, y - mouse.y) / 190);
        const brillo = limitar((0.07 + onda ** 4 * 0.95) * borde + cerca * 0.6, 0, 0.99);
        if (brillo > 0.03) niveles[Math.floor(brillo * 10)].push(x, y);
      }
    }
    ctx.clearRect(0, 0, ancho, alto);
    niveles.forEach((puntos, i) => {
      const largo = 6 + i * 0.9;
      ctx.fillStyle = `rgba(214, 228, 255, ${(i + 0.6) * 0.075})`;
      for (let p = 0; p < puntos.length; p += 2) {
        ctx.fillRect(puntos[p], puntos[p + 1] - largo / 2, 2, largo);
      }
    });
  }

  function medir() {
    const escala = Math.min(devicePixelRatio || 1, 2);
    ancho = franja.clientWidth;
    alto = franja.clientHeight;
    lienzo.width = ancho * escala;
    lienzo.height = alto * escala;
    ctx.setTransform(escala, 0, 0, escala, 0, 0);
    dibujar(performance.now());
  }

  function ciclo(tiempo) {
    if (!visible) return;
    if (tiempo - ultimo > 33) {
      ultimo = tiempo;
      dibujar(tiempo);
    }
    requestAnimationFrame(ciclo);
  }

  new ResizeObserver(medir).observe(franja);
  if (quieto) return;

  new IntersectionObserver(([entrada]) => {
    const estaba = visible;
    visible = entrada.isIntersecting;
    if (visible && !estaba) requestAnimationFrame(ciclo);
  }).observe(franja);

  if (!conMouse) return;
  franja.addEventListener("pointermove", (e) => {
    const caja = franja.getBoundingClientRect();
    mouse.x = e.clientX - caja.left;
    mouse.y = e.clientY - caja.top;
  });
  franja.addEventListener("pointerleave", () => { mouse.x = mouse.y = -999; });
}

todos(".barras").forEach(encenderBarras);

/* ---------- Visor de documentos ---------- */
const visor = uno(".visor");

if (visor) {
  const enlaces = todos(".visor-docs a");
  const pedido = new URLSearchParams(location.search).get("doc");
  const actual = enlaces.find((enlace) => enlace.dataset.doc === pedido) || enlaces[0];
  const { doc, pdf, titulo } = actual.dataset;
  const esCv = doc === "cv";
  const marco = uno("iframe", visor);
  const imprimir = uno(".imprimir", visor);

  actual.setAttribute("aria-current", "page");
  document.title = `${titulo} | Karel González Ruíz`;
  uno("h1", visor).textContent = titulo;
  uno(".volver", visor).href = esCv ? "index.html#cv" : "index.html#certificaciones";
  uno(".descargar", visor).href = pdf;
  uno(".abrir-pdf", visor).href = pdf;

  // Muchos celulares no muestran PDF dentro de una página: ahí se ofrece abrirlo aparte.
  if (navigator.pdfViewerEnabled === false) {
    uno(".visor-aviso", visor).hidden = false;
    imprimir.hidden = true;
  } else {
    marco.hidden = false;
    marco.title = titulo;
    marco.classList.toggle("apaisado", !esCv);
    marco.src = `${pdf}#toolbar=0&navpanes=0&view=${esCv ? "FitH" : "Fit"}`;
  }

  imprimir.addEventListener("click", () => {
    try {
      marco.contentWindow.focus();
      marco.contentWindow.print();
    } catch {
      open(pdf, "_blank");
    }
  });
}
