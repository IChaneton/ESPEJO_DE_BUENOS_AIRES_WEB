# Espejo de Buenos Aires

Versión p5.js del trabajo final hecho en Processing.

## Estructura

```
index.html   página que carga p5.js, p5.sound y los scripts
style.css    centra el canvas y lo escala a la pantalla
sketch.js    setup / draw / eventos
Layout.js    puntos de fuga, grilla de intersecciones, variaciones
Imagen.js    elección y desplazamiento de la imagen
Celda.js     cada celda texturizada
Lineas.js    trama de líneas y círculos
data/        imágenes y Satie_1.mp3 (copiar desde la carpeta data de Processing)
```

## Interacción

- Mover el mouse sobre la imagen desplaza los puntos de fuga y la imagen.
- Click o cualquier tecla: nueva imagen y nuevo layout.
- SHIFT + I: mostrar/ocultar imagen · SHIFT + S: guardar captura · SHIFT + V: velocidad de desvíos.

## Publicar en GitHub Pages

1. Copiar las 12 imágenes y `Satie_1.mp3` a la carpeta `data/`.
2. Subir todo el contenido de esta carpeta a un repositorio (index.html en la raíz).
3. En el repositorio: Settings → Pages → Source: "Deploy from a branch" → rama `main`, carpeta `/ (root)`.
4. A los pocos minutos queda en `https://TU-USUARIO.github.io/NOMBRE-DEL-REPO/`.

Para probarlo en la compu antes de subirlo hace falta un servidor local (abrir el index.html con doble click no carga las imágenes), por ejemplo con la extensión Live Server de VS Code o con `python3 -m http.server` dentro de la carpeta.
