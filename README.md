# Portafolio de Karel Lázaro González Ruíz

Sitio personal con mi experiencia, mis proyectos, mis certificaciones y mi CV.

**[karelgonzalezruiz.github.io](https://karelgonzalezruiz.github.io/)**

Está hecho con HTML, CSS y JavaScript, sin frameworks ni dependencias que instalar. GitHub Pages
publica los archivos tal como están en la rama `main`.

## Páginas

| Página | Qué muestra |
|---|---|
| `index.html` | Presentación, experiencia, cuatro proyectos, concurso, certificaciones, carpetas por materia, habilidades, formación, CV y contacto |
| `catalogo.html` | Los ocho proyectos, ordenados en cinco materias |
| `visor.html` | El CV y los cuatro certificados de AWS |

### Cómo se conectan

- Las carpetas de la portada llevan a su materia dentro del catálogo, por ejemplo
  `catalogo.html#sistemas-distribuidos`. También las tarjetas de proyectos y la lista de formación.
- El catálogo y el visor tienen un botón para volver al inicio.
- El visor es una sola página para todos los documentos. El parámetro `doc` indica cuál abrir:
  `visor.html?doc=cv` o `visor.html?doc=cloud-developing`. Muestra una imagen del documento, que se
  ve igual en todos los navegadores y en el celular, con botones para abrir o descargar el PDF.

## Estructura

```text
.
├── index.html
├── catalogo.html
├── visor.html
├── css/
│   └── styles.css       estilos de las tres páginas
├── js/
│   └── main.js          comportamiento de las tres páginas
├── img/
│   ├── proyectos/       portadas de los proyectos
│   ├── documentos/      imagen del CV y de cada certificado
│   ├── insignias/       insignias de AWS Academy
│   └── marca/           logo e icono de la pestaña
└── docs/                CV y certificados en PDF
```

## Cómo funciona

### Diseño

Los colores, sombras, radios y la curva de animación son variables al inicio de `styles.css`. La
paleta es blanca, con azul como color principal y naranja para lo que debe destacar. El modo oscuro
cambia los valores de esas mismas variables con la clase `oscuro`.

El efecto de cristal (clase `vidrio`) usa `backdrop-filter`, que desenfoca lo que hay detrás. Por eso
las secciones de certificaciones y materias tienen manchas de color en el fondo.

### Tema claro y oscuro

Un script corto en el `<head>` aplica el tema antes de pintar la página, para que no parpadee. La
primera vez usa la preferencia del sistema. Al pulsar el botón, la elección se guarda en
`localStorage`.

### Menú

En cada scroll se revisa qué hay debajo del menú. Sobre una franja azul las letras pasan a blanco y
sobre fondo claro a azul marino. `data-desde` y `data-hasta` marcan qué parte de cada franja cuenta
como azul, porque los bordes se funden con el fondo.

### Proyectos apilados

Cada tarjeta usa `position: sticky` con un margen superior un poco mayor que la anterior, así que
la siguiente sube y la cubre. JavaScript solo calcula cuánto está cubierta cada una para encogerla y
marcar el proyecto activo en el índice. Si una tarjeta es más alta que la pantalla, se fija cuando
ya se pudo leer completa.

### Animaciones

| Efecto | Cómo está hecho |
|---|---|
| Barras de luz en las franjas azules | `canvas`, que solo se dibuja mientras está en pantalla |
| Iconos colgantes, cinta de habilidades y líneas | Animaciones de CSS |
| Texto de presentación que se desvanece | Distancia entre cada palabra y el mouse |
| Aparición de elementos y contadores | `IntersectionObserver` |
| Inclinación de las insignias | Posición del mouse sobre la tarjeta |
| Cambio entre páginas | View Transitions, en los navegadores que lo permiten |

Si el sistema pide menos movimiento, el sitio carga sin animaciones y el menú muestra un botón para
activarlas.

## Ver el sitio en local

Basta con abrir `index.html` en el navegador. Para probarlo como en producción:

```bash
python -m http.server 8000
```

y abrir `http://localhost:8000`.

## Cambios frecuentes

- **Actualizar el CV:** reemplazar `docs/CV-Karel-Gonzalez.pdf` y su imagen
  `img/documentos/cv.webp`, con los mismos nombres.
- **Agregar un proyecto:** guardar su portada en `img/proyectos/`, copiar un bloque
  `<article class="trabajo">` en su materia de `catalogo.html` y sumar la portada y el número en la
  carpeta de las dos páginas. Las carpetas van de más a menos proyectos.
- **Agregar un certificado:** guardar el PDF en `docs/`, su imagen en `img/documentos/` con el nombre
  que usará `doc` y la insignia en `img/insignias/`, sumar un
  enlace en la barra de `visor.html` y una tarjeta en `index.html`.
- **Cambiar estilos, scripts o imágenes:** subir el número de `?v=` en las tres páginas, también en los
  enlaces a `visor.html`, para que los navegadores no usen la versión anterior guardada.

## Contacto

[GitHub](https://github.com/karelgonzalezruiz) · [Instagram](https://www.instagram.com/karel_lgr) · karelg2006@gmail.com

Los iconos de interfaz son de [Lucide](https://lucide.dev) y los de tecnologías, de
[Simple Icons](https://simpleicons.org) y [Devicon](https://devicon.dev).
