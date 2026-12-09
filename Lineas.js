class Lineas {
  constructor(layout) {
    this.layout = layout; // guardo layout completo
  }

  dibujar() {
    const layout = this.layout;
    stroke(128, 128);
    strokeWeight(2);
    blendMode(MULTIPLY);
    noFill();

    // líneas horizontales: desde el punto de fuga horizontal hasta su punto en el borde lejano,
    // en razón proporcional con el punto correspondiente en el borde cercano
    const kh = (layout.horizXlejana - layout.fugaHoriz.x) / (layout.horizXcercana - layout.fugaHoriz.x);
    for (let i = 0; i <= layout.cantHoriz; i++) {
      const hyCerca = map(i, 0, layout.cantHoriz, 0, height);
      const hyLejos = layout.fugaHoriz.y + (hyCerca - layout.fugaHoriz.y) * kh;
      line(layout.fugaHoriz.x, layout.fugaHoriz.y, layout.horizXlejana, hyLejos);
    }

    // líneas verticales: misma lógica con el punto de fuga vertical
    const kv = (layout.vertYlejana - layout.fugaVert.y) / (layout.vertYcercana - layout.fugaVert.y);
    for (let j = 0; j <= layout.cantVert; j++) {
      const vxCerca = map(j, 0, layout.cantVert, 0, width);
      const vxLejos = layout.fugaVert.x + (vxCerca - layout.fugaVert.x) * kv;
      line(layout.fugaVert.x, layout.fugaVert.y, vxLejos, layout.vertYlejana);
    }

    // círculos en las intersecciones de la grilla
    fill(128, 128);
    noStroke();
    for (let i = 0; i <= layout.cantHoriz; i++) {
      for (let j = 0; j <= layout.cantVert; j++) {
        circle(layout.grilla[i][j].x, layout.grilla[i][j].y, 5);
      }
    }
  }
}
