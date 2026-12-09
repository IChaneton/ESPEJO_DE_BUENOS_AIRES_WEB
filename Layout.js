class Layout {
  constructor(enAltura) {
    // propiedades generales
    this.desdeArriba = !enAltura; // si el punto de fuga vertical está arriba o abajo
    this.desdeIzquierda = random(1) < 0.5; // si el punto de fuga horizontal está a la izquierda o a la derecha
    this.cantHoriz = floor(random(10, 20)); // cantidad de líneas horizontales
    this.cantVert = floor(random(10, 20)); // cantidad de líneas verticales

    // desvíos de textura
    this.maxDesvioUV = 0.0025; // 0.25 % del ancho o alto total de la imagen

    // factores de ruido para tinte y brillo
    this.noiseFactorTinte = 0.0;
    this.noiseFactorBrillo = 0.0;

    // punto de fuga horizontal
    this.fugaHoriz = createVector();
    this.fugaHoriz.x = this.desdeIzquierda ? random(width * -5, width * -1) : random(width * 2, width * 5);
    this.fugaHoriz.y = random(height * 0.2, height * 0.8);

    // punto de fuga vertical
    this.fugaVert = createVector();
    this.fugaVert.x = random(width * 0.2, width * 0.8);
    this.fugaVert.y = this.desdeArriba ? random(height * -3, height * -1) : random(height * 2, height * 4);

    // extremos
    this.definirExtremosHoriz();
    this.definirExtremosVert();

    // grilla de intersecciones: grilla[i][j] = cruce de la horizontal i con la vertical j
    this.grilla = this.calcularGrilla();

    // variaciones por celda
    this.desviosUV = this.generarDesvios();
    this.variacionesTinte = this.generarVariacionesTinte();
    this.variacionesBrillo = this.generarVariacionesBrillo();
  }

  // --- setters para interacción y animación ---
  fugaSet(direccion) {
    const dirHoriz = direccion.copy(); // copio el vector para manipularlo aparte
    dirHoriz.mult(4);
    this.fugaHoriz.add(dirHoriz);
    this.fugaVert.add(direccion);
    this.fugaHoriz.x = this.desdeIzquierda ? constrain(this.fugaHoriz.x, width * -10, width * -0.5) : constrain(this.fugaHoriz.x, width * 1.5, width * 10.5);
    this.fugaHoriz.y = constrain(this.fugaHoriz.y, height * 0.1, height * 0.9);
    this.fugaVert.x = constrain(this.fugaVert.x, width * 0.1, width * 0.9);
    this.fugaVert.y = this.desdeArriba ? constrain(this.fugaVert.y, height * -3, height * -1) : constrain(this.fugaVert.y, height * 2, height * 4);
    this.grilla = this.calcularGrilla();
  }

  // chequea si algún punto de fuga llegó a una posición límite para regenerar imagen y layout
  limiteFuga() {
    const limFugaVertY = this.desdeArriba
      ? this.fugaVert.y >= height * -1 || this.fugaVert.y <= height * -3
      : this.fugaVert.y <= height * 2 || this.fugaVert.y >= height * 4;
    const limFugaHorizX = this.desdeIzquierda
      ? this.fugaHoriz.x <= width * -10 || this.fugaHoriz.x >= width * -0.5
      : this.fugaHoriz.x <= width * 1.5 || this.fugaHoriz.x >= width * 10.5;
    const limFugaVertX = this.fugaVert.x <= width * 0.1 || this.fugaVert.x >= width * 0.9;
    const limFugaHorizY = this.fugaHoriz.y <= height * 0.1 || this.fugaHoriz.y >= height * 0.9;

    return limFugaVertY || limFugaHorizX || limFugaVertX || limFugaHorizY;
  }

  // grilla de intersecciones entre las líneas horizontales y verticales
  calcularGrilla() {
    const grilla = [];
    for (let i = 0; i <= this.cantHoriz; i++) {
      grilla[i] = [];
      // recta horizontal i: pasa por el punto de fuga y por el borde cercano
      const p1 = createVector(this.fugaHoriz.x, this.fugaHoriz.y);
      const d1 = createVector(this.horizXcercana - this.fugaHoriz.x, map(i, 0, this.cantHoriz, 0, height) - this.fugaHoriz.y);

      for (let j = 0; j <= this.cantVert; j++) {
        // recta vertical j: pasa por el punto de fuga y por el borde cercano
        const p2 = createVector(this.fugaVert.x, this.fugaVert.y);
        const d2 = createVector(map(j, 0, this.cantVert, 0, width) - this.fugaVert.x, this.vertYcercana - this.fugaVert.y);
        grilla[i][j] = this.interseccion(p1, d1, p2, d2);
      }
    }
    return grilla;
  }

  // intersección de rectas p1 + t·d1 y p2 + s·d2 (regla de Cramer). Si son paralelas, devuelve p1.
  // https://www.youtube.com/watch?v=TOEi6T2mtHo&t=210s de Daniel Shiffman.
  interseccion(p1, d1, p2, d2) {
    const cruz = d1.x * d2.y - d1.y * d2.x;
    if (abs(cruz) < 0.0001) {
      return p1.copy(); // rectas paralelas
    }
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const t = (dx * d2.y - dy * d2.x) / cruz;
    return createVector(p1.x + t * d1.x, p1.y + t * d1.y);
  }

  // variaciones de tinte para cada celda
  generarVariacionesTinte() {
    this.variacionesTinte = [];
    this.noiseFactorTinte += 0.01;
    for (let i = 0; i < this.cantHoriz; i++) {
      this.variacionesTinte[i] = [];
      for (let j = 0; j < this.cantVert; j++) {
        const r = noise(i * 0.1, j * 0.1, this.noiseFactorTinte) * 255;
        const g = noise(i * 0.1 + 100, j * 0.1 + 100, this.noiseFactorTinte) * 255;
        const b = 255;
        this.variacionesTinte[i][j] = [r, g, b]; // se guarda como array (más liviano que un objeto color)
      }
    }
    return this.variacionesTinte;
  }

  // variaciones de brillo para cada celda
  generarVariacionesBrillo() {
    this.variacionesBrillo = [];
    this.noiseFactorBrillo += 0.01;
    for (let i = 0; i < this.cantHoriz; i++) {
      this.variacionesBrillo[i] = [];
      for (let j = 0; j < this.cantVert; j++) {
        let b = noise(i * 0.1, j * 0.1 + 100, this.noiseFactorBrillo);
        b = map(b, 0, 1, 1, 2);
        this.variacionesBrillo[i][j] = b;
      }
    }
    return this.variacionesBrillo;
  }

  // desvíos aleatorios de la textura en las 4 esquinas de cada celda
  // (0: arriba-izq, 1: arriba-der, 2: abajo-der, 3: abajo-izq)
  generarDesvios() {
    this.desviosUV = [];
    for (let i = 0; i < this.cantHoriz; i++) {
      this.desviosUV[i] = [];
      for (let j = 0; j < this.cantVert; j++) {
        this.desviosUV[i][j] = [];
        for (let k = 0; k < 4; k++) {
          this.desviosUV[i][j][k] = createVector(random(-this.maxDesvioUV, this.maxDesvioUV), random(-this.maxDesvioUV, this.maxDesvioUV));
        }
      }
    }
    return this.desviosUV;
  }

  // "x" cercana y lejana de las líneas horizontales según el lado del punto de fuga
  definirExtremosHoriz() {
    if (this.desdeIzquierda) {
      this.horizXcercana = 0;
      this.horizXlejana = width;
    } else {
      this.horizXcercana = width;
      this.horizXlejana = 0;
    }
  }

  // "y" cercana y lejana de las líneas verticales según dónde esté el punto de fuga
  definirExtremosVert() {
    if (this.desdeArriba) {
      this.vertYcercana = 0;
      this.vertYlejana = height;
    } else {
      this.vertYcercana = height;
      this.vertYlejana = 0;
    }
  }
}
