// Clase para elegir, guardar y desplazar la imagen de base
class Imagen {
  constructor(nombres, imagenesCargadas) {
    this.nombres = nombres; // nombres de las imágenes (para saber si están "en altura")
    this.imagenes = imagenesCargadas; // imágenes ya cargadas en preload()
    this.imgCargadas = []; // índices de imágenes ya usadas, para no repetirlas en lo inmediato
    this.mostrarImagen = true; // para "apagar y prender" la imagen (control de la trama de líneas)
    this.invVelDesplImagen = 4;
    this.nuevaImagen();
  }

  // carga de una nueva imagen
  nuevaImagen() {
    this.imagenOriginal = this.randomImagen();
    this.desplHorizImagen = 0;
    this.desplVertImagen = 0;
    this.margenHorizImagen = floor((this.imagenOriginal.width - width) / 2); // "resto" horizontal de la imagen centrada
    this.margenVertImagen = floor((this.imagenOriginal.height - height) / 2); // "resto" vertical de la imagen centrada
    this.reubicarImagen();
  }

  // imagen aleatoria sin repetir hasta haber usado todas
  randomImagen() {
    if (this.imgCargadas.length === this.imagenes.length) {
      this.imgCargadas = [];
    }
    let i = floor(random(this.imagenes.length));
    while (this.imgCargadas.includes(i)) {
      i = floor(random(this.imagenes.length));
    }
    this.imagenEnAltura = this.alturaImagen(this.nombres[i]);
    this.imgCargadas.push(i);
    return this.imagenes[i];
  }

  // si el nombre contiene "top", la imagen fue tomada en altura
  alturaImagen(nombreImagen) {
    return nombreImagen.includes("top");
  }

  // En Processing se copiaba un recorte de la imagen con get() en cada frame.
  // En el navegador eso es muy lento, así que en lugar de copiar se calcula qué parte
  // de la imagen original se ve, en coordenadas de textura (0 a 1). Celda usa estos valores.
  reubicarImagen() {
    const img = this.imagenOriginal;
    this.u0 = (this.margenHorizImagen + this.desplHorizImagen) / img.width; // borde izquierdo del recorte
    this.v0 = (this.margenVertImagen + this.desplVertImagen) / img.height; // borde superior del recorte
    this.uEscala = width / img.width; // ancho del recorte
    this.vEscala = height / img.height; // alto del recorte
  }

  // desplazar la imagen según la interacción del usuario
  desplazarImagen(direccion) {
    this.desplHorizImagen -= direccion.x / this.invVelDesplImagen;
    this.desplVertImagen -= direccion.y / this.invVelDesplImagen;
  }
}
