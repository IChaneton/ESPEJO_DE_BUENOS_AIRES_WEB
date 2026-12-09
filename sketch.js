// Espejo de Buenos Aires — versión p5.js
// Port del sketch de Processing. Las imágenes y la música van en la carpeta /data

// --- Música ---
let satie; // variable para guardar la música

// --- grilla de imagen ---
let grillaImagen; // array 2D para guardar cada instancia Celda de imagen

// --- Play e Interacción ---
let velocidadDesvios = 1; // velocidad de actualización de la imagen (en frames)
let mouseAdentro = false; // variable de validación para el mouse dentro del canvas
let mouseXc; // posición de mouse horizontal centrada en 0
let mouseYc; // posición de mouse vertical centrada en 0
let shiftKey = false; // para validar que SHIFT esté presionado y se pueda combinar con otras teclas
let iniciado = false; // el navegador exige un click antes de reproducir audio
let listo = false; // true cuando setup() terminó y la obra puede arrancar

// --- Imagen ---
const imagenes = [
  "imagen_1_crop.jpeg",
  "imagen_3_crop.jpg",
  "imagen_6_crop.jpg",
  "imagen_8_crop.jpeg",
  "imagen_9_crop.jpg",
  "imagen_10_crop.jpg",
  "imagen_12_crop.jpg",
  "imagen_13_crop.jpg",
  "imagen_14_crop.jpg",
  "imagen_16_top_crop.jpg",
  "imagen_17_top_crop.jpg",
  "imagen_19_top_crop.jpg"
]; // array con imágenes disponibles
let imagenesCargadas = []; // en la web las imágenes se cargan todas al inicio (en preload)

// --- variables para clases ---
let mi_layout;
let mi_imagen;
let mis_lineas;

let archivosConError = []; // si algún archivo no se encuentra, se lista en pantalla

function preload() {
  for (const nombre of imagenes) {
    // con callback de error, p5 no se queda "colgado" si falta una imagen
    imagenesCargadas.push(loadImage("data/" + nombre, () => {}, () => archivosConError.push(nombre)));
  }
}

function setup() {
  // si faltó alguna imagen, se avisa en pantalla y no se sigue
  if (archivosConError.length > 0) {
    mostrarMensaje("No se encontraron estos archivos en la carpeta data/:<br>" + archivosConError.join("<br>"));
    noLoop();
    return;
  }

  // la música se carga aparte (sin bloquear el inicio); si falla, la obra funciona igual sin sonido
  satie = loadSound(
    "data/Satie_1.mp3",
    () => { if (iniciado) satie.loop(); },
    () => console.warn("No se pudo cargar data/Satie_1.mp3")
  );

  createCanvas(1280, 720, WEBGL); // WEBGL reemplaza a P2D para poder usar texture()
  setAttributes("antialias", true); // equivalente a smooth()
  pixelDensity(1);
  textureMode(NORMAL); // coordenadas de textura entre 0 y 1

  // en p5 no existen mouseEntered()/mouseExited(): se escuchan los eventos del canvas
  const lienzo = document.querySelector("canvas");
  lienzo.addEventListener("mouseenter", () => (mouseAdentro = true));
  lienzo.addEventListener("mouseleave", () => (mouseAdentro = false));

  mi_imagen = new Imagen(imagenes, imagenesCargadas);
  mi_layout = new Layout(mi_imagen.imagenEnAltura);
  mis_lineas = new Lineas(mi_layout);
  grillaImagen = crearGrillaImagen();
  listo = true;
  mostrarMensaje("Hacé click para comenzar");
}

function mostrarMensaje(texto) {
  select("#mensaje").html(texto);
}

function draw() {
  if (!listo) return; // no se dibuja si faltan archivos
  // en WEBGL el origen está en el centro: se lleva a la esquina superior izquierda como en Processing
  translate(-width / 2, -height / 2);
  drawingContext.disable(drawingContext.DEPTH_TEST); // dibujo 2D: lo último dibujado queda arriba

  mouseXc = mouseX - width / 2;
  mouseYc = mouseY - height / 2;

  blendMode(BLEND);
  background(255);

  // desvíos en los vértices de las celdas cada cierta cantidad de cuadros
  if (frameCount % floor(60 / velocidadDesvios) === 0) {
    mi_layout.generarDesvios();
  }
  // variaciones continuas de tinte y brillo (por noise)
  mi_layout.generarVariacionesBrillo();
  mi_layout.generarVariacionesTinte();

  // dibujar cada celda de la imagen
  if (mi_imagen.mostrarImagen) {
    for (let i = 0; i < grillaImagen.length; i++) {
      for (let j = 0; j < grillaImagen[i].length; j++) {
        grillaImagen[i][j] = new Celda(mi_layout, mi_imagen, i, j);
        grillaImagen[i][j].dibujar();
      }
    }
  }

  // dibujo líneas
  mis_lineas.dibujar();

  // vector de dirección según el mouse (o quieto si el mouse está afuera)
  let direccion;
  if (mouseAdentro) {
    direccion = createVector(mouseXc / (width / 2.0), mouseYc / (height / 2.0));
  } else {
    direccion = createVector(0, 0);
  }
  mi_layout.fugaSet(direccion);
  mi_imagen.desplazarImagen(direccion);
  mi_imagen.reubicarImagen();

  // si algún punto de fuga o el desplazamiento de la imagen llegó al límite, se regenera
  if (mi_layout.limiteFuga()) {
    regenerar();
  }
  if (mi_imagen.desplHorizImagen < -mi_imagen.margenHorizImagen || mi_imagen.desplHorizImagen > mi_imagen.margenHorizImagen) {
    regenerar();
  }
  if (mi_imagen.desplVertImagen < -mi_imagen.margenVertImagen || mi_imagen.desplVertImagen > mi_imagen.margenVertImagen) {
    regenerar();
  }
}

function crearGrillaImagen() {
  const g = [];
  for (let i = 0; i < mi_layout.cantHoriz; i++) {
    g.push(new Array(mi_layout.cantVert));
  }
  return g;
}

// Regenerar la imagen y recalcular todo
function regenerar() {
  mi_imagen.nuevaImagen();
  mi_layout = new Layout(mi_imagen.imagenEnAltura);
  grillaImagen = crearGrillaImagen();
  mis_lineas = new Lineas(mi_layout);
}

// primer click o tecla: arranca la música y se oculta la pantalla de inicio
function iniciar() {
  iniciado = true;
  userStartAudio();
  if (satie && satie.isLoaded()) satie.loop(); // si todavía no cargó, arranca sola al terminar de cargar
  select("#inicio").addClass("oculto");
  mouseAdentro = mouseDentroDelCanvas();
}

function mouseDentroDelCanvas() {
  return mouseX > 0 && mouseX < width && mouseY > 0 && mouseY < height;
}

// --- Eventos ---
// cualquier tecla regenera, excepto SHIFT + I / S / V (funciones para el desarrollador)
function keyPressed() {
  if (!listo) return;
  if (!iniciado) {
    iniciar();
    return;
  }
  if (keyCode === SHIFT) {
    shiftKey = true;
  }
  if (shiftKey) {
    if (key === "I") mi_imagen.mostrarImagen = !mi_imagen.mostrarImagen;
    if (key === "S") saveCanvas("TPF_beta_" + nf(frameCount, 4), "png");
    if (key === "V") {
      velocidadDesvios++;
      if (velocidadDesvios > 10) {
        velocidadDesvios = 1;
      }
    }
  } else {
    regenerar();
  }
}

function keyReleased() {
  if (keyCode === SHIFT) {
    shiftKey = false;
  }
}

// regenerar imagen y layout con un click sobre el canvas
function mousePressed() {
  if (!listo) return;
  if (!iniciado) {
    iniciar();
    return;
  }
  if (mouseDentroDelCanvas()) {
    regenerar();
  }
}
