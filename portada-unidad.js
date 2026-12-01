'use strict';

function crearPortadaConTitulo(imagen, lineas) {
  const portada = document.createElement('div');
  const titulo = document.createElement('div');
  portada.className = 'portada-con-titulo';
  portada.setAttribute('aria-hidden', 'true');
  titulo.className = 'portada-con-titulo-texto';
  for (const linea of lineas) {
    const tramo = document.createElement('span');
    tramo.textContent = linea;
    titulo.append(tramo);
  }
  imagen.alt = '';
  portada.append(titulo, imagen);
  return portada;
}
