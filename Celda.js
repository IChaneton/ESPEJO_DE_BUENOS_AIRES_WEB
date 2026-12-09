// Clase para dibujar cada celda de la imagen...
// https://thecodingtrain.com/tracks/webgl/webgl/8-3d-custom-shapes
// https://thecodingtrain.com/tracks/webgl/webgl/4-texture
// ...con las variaciones de tinte, brillo y desvíos

class Celda {
  // recibe el layout, la instancia de Imagen y el paso actual de iteración desde draw()
  constructor(layout, imagen, i, j) {
    this.layout = layout;
    this.imagen = imagen;
    this.img = imagen.imagenOriginal;
    this.i = i;
    this.j = j;
    this.a = layout.grilla[i][j]; // esquina superior izquierda
    this.b = layout.grilla[i][j + 1]; // esquina superior derecha
    this.c = layout.grilla[i + 1][j + 1]; // esquina inferior derecha
    this.e = layout.grilla[i + 1][j]; // esquina inferior izquierda
    this.desviosUV = layout.desviosUV;
    this.u0 = j / layout.cantVert;
    this.u1 = (j + 1) / layout.cantVert;
    this.v0 = i / layout.cantHoriz;
    this.v1 = (i + 1) / layout.cantHoriz;
    this.t = layout.variacionesTinte[i][j]; // [r, g, b]
    this.br = layout.variacionesBrillo[i][j];
  }

  dibujar() {
    noStroke();
    tint(this.t[0] * this.br, this.t[1] * this.br, this.t[2] * this.br); // tinte y brillo de la celda
    texture(this.img);
    beginShape(QUADS);
    this.verticeConTextura(this.a, this.u0, this.v0, 0);
    this.verticeConTextura(this.b, this.u1, this.v0, 1);
    this.verticeConTextura(this.c, this.u1, this.v1, 2);
    this.verticeConTextura(this.e, this.u0, this.v1, 3);
    endShape();
  }

  // vértice con su desvío, llevado a la parte visible de la imagen original
  verticeConTextura(p, u, v, k) {
    const d = this.desviosUV[this.i][this.j][k];
    const im = this.imagen;
    vertex(p.x, p.y, 0, im.u0 + (u + d.x) * im.uEscala, im.v0 + (v + d.y) * im.vEscala);
  }
}
