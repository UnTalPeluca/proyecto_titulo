import { api } from './api.js';
import { state } from './state.js';
import {
  debounce,
  dinero,
  escapeHtml,
  esPerimetral,
  etiquetaLado,
  etiquetaTramoPerimetral,
  numeroPasillo,
} from './utils.js';

const entrada = document.getElementById('busqueda');
const contenedor = document.getElementById('resultados');
const botonLimpiar = document.getElementById('btnLimpiarBusqueda');
let onSelect = () => {};
let consulta = '';

const rangoTramo = (ubicacion) => {
  const pasillo = state.mapa.find((item) => Number(item.id) === Number(ubicacion.pasillo.id));
  const tramo = pasillo?.tramos?.find((item) => Number(item.id) === Number(ubicacion.tramo.id));
  const numero = Number(ubicacion.tramo.numeroMetro ?? tramo?.numeroMetro ?? 1);
  const metros = Number(ubicacion.tramo.metros ?? tramo?.metros ?? 1.2);
  const inicio = pasillo
    ? (pasillo.tramos ?? []).reduce((total, anterior) => {
      const numeroAnterior = Number(anterior.numeroMetro ?? 0);
      if (numeroAnterior >= numero || anterior.lado !== ubicacion.tramo.lado) return total;
      return total + Number(anterior.metros ?? 1.2);
    }, 0)
    : (numero - 1) * metros;
  return { numero, inicio, fin: inicio + metros };
};

const textoUbicacion = (ubicacion) => {
  const { numero, inicio, fin } = rangoTramo(ubicacion);
  if (esPerimetral(ubicacion.pasillo)) {
    return etiquetaTramoPerimetral(ubicacion.pasillo, numero, inicio, fin);
  }
  return `Pasillo ${numeroPasillo(ubicacion.pasillo)} · Tramo ${numero} · ${etiquetaLado(ubicacion.tramo.lado)} · Módulo ${ubicacion.modulo.id} / Nivel ${ubicacion.modulo.nivelAltura}`;
};

const plantillaUbicacion = (ubicacion, productoId) => {
  if (ubicacion.alertaStockMinimo) {
    const critico = ubicacion.cantidadActual === 0;
    const badge = `<span class="badge badge-${critico ? 'critico' : 'alerta'}">${critico ? 'Sin stock' : 'Stock bajo'}</span>`;
    return `<div class="ubicacion" data-tramo-id="${ubicacion.tramo.id}" data-producto-id="${productoId}">
      <span class="ruta">${escapeHtml(textoUbicacion(ubicacion))}</span>
      <span class="stock">${ubicacion.cantidadActual} / mín. ${ubicacion.stockMinimo} ${badge}</span>
    </div>`;
  }

  return `<div class="ubicacion" data-tramo-id="${ubicacion.tramo.id}" data-producto-id="${productoId}">
    <span class="ruta">${escapeHtml(textoUbicacion(ubicacion))}</span>
    <span class="stock">${ubicacion.cantidadActual} / mín. ${ubicacion.stockMinimo}</span>
  </div>`;
};

const avisoMonopallet = (productoId) => {
  const asignaciones = (state.monopallets ?? [])
    .filter((item) => Number(item.productoId) === Number(productoId));
  if (!asignaciones.length) return '';
  const detalle = asignaciones
    .map((item) => `Bloque ${item.bloque} - ${escapeHtml(item.motivo)}`)
    .join(', ');
  return `<div class="aviso-monopallet" role="status">También en Monopallet · Pasillo Central (${detalle})</div>`;
};

export const pintarResultados = () => {
  if (!consulta) {
    contenedor.innerHTML = '';
    return;
  }
  if (!state.resultados.length) {
    contenedor.innerHTML = '<p class="vacio">No se encontraron productos.</p>';
    return;
  }

  contenedor.innerHTML = state.resultados.map((producto) => {
    const primero = producto.ubicaciones[0];
    const tramoId = primero?.tramo.id ?? '';
    const seleccionado = state.seleccion.tramoId === tramoId && state.seleccion.productoId === producto.id;
    return `<article class="resultado${seleccionado ? ' seleccionado' : ''}" data-tramo-id="${tramoId}" data-producto-id="${producto.id}" tabindex="0" role="button" aria-label="Ver ${escapeHtml(producto.nombre)} en el mapa">
      <header class="resultado-cabecera">
        <div>
          <strong>${escapeHtml(producto.nombre)}</strong>
          <span class="sku">${escapeHtml(producto.sku)} · ${escapeHtml(producto.categoria.nombre)}</span>
        </div>
        <span class="precio">${dinero(producto.precio)}</span>
      </header>
      ${avisoMonopallet(producto.id)}
      <div class="resultado-ubicaciones">
        ${producto.ubicaciones.length
          ? producto.ubicaciones.map((ubicacion) => plantillaUbicacion(ubicacion, producto.id)).join('')
          : '<span class="stock">Sin ubicación asignada</span>'}
      </div>
    </article>`;
  }).join('');
};

const buscar = async () => {
  consulta = entrada.value.trim();
  botonLimpiar.hidden = !consulta;

  if (!consulta) {
    state.resultados = [];
    pintarResultados();
    return;
  }

  try {
    state.resultados = await api.listarProductos(consulta);
    pintarResultados();
  } catch (error) {
    contenedor.innerHTML = `<p class="vacio">${escapeHtml(error.message)}</p>`;
  }
};

export const recargar = () => {
  if (consulta) buscar();
};

export const initSearch = ({ onSelect: callback } = {}) => {
  onSelect = callback ?? (() => {});
  entrada.addEventListener('input', debounce(buscar, 220));
  document.getElementById('formBusqueda').addEventListener('submit', (evento) => {
    evento.preventDefault();
    buscar();
  });
  botonLimpiar.addEventListener('click', () => {
    entrada.value = '';
    buscar();
    entrada.focus();
  });

  contenedor.addEventListener('click', (evento) => {
    const destino = evento.target.closest('[data-tramo-id]');
    if (!destino?.dataset.tramoId) return;
    onSelect({ tramoId: Number(destino.dataset.tramoId), productoId: Number(destino.dataset.productoId) });
  });

  contenedor.addEventListener('keydown', (evento) => {
    if (evento.key !== 'Enter') return;
    const destino = evento.target.closest('.resultado[data-tramo-id]');
    if (!destino?.dataset.tramoId) return;
    onSelect({ tramoId: Number(destino.dataset.tramoId), productoId: Number(destino.dataset.productoId) });
  });

};
