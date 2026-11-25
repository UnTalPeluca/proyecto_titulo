import { api } from './api.js';
import { puedeAjustar } from './state.js';
import { escapeHtml, notificar } from './utils.js';

let onAdjusted = () => {};

export const controlesStock = (item) => {
  if (!puedeAjustar()) return '';
  return `<div class="stock-controles">
    <label class="sr-only" for="cantidad-${item.ubicacionId}">Cantidad para ${escapeHtml(item.nombre)}</label>
    <input id="cantidad-${item.ubicacionId}" data-cantidad="${item.ubicacionId}" type="number" min="0" value="1">
    <button type="button" class="btn btn-suave" data-accion="reposicion" data-ubicacion="${item.ubicacionId}">+ Reponer</button>
    <button type="button" class="btn btn-suave" data-accion="descuento" data-ubicacion="${item.ubicacionId}">− Descontar</button>
    <button type="button" class="btn btn-suave" data-accion="fijar" data-ubicacion="${item.ubicacionId}">Fijar</button>
  </div>`;
};

export const initStock = ({ onAdjusted: callback } = {}) => {
  onAdjusted = callback ?? (() => {});

  document.getElementById('contenidoDetalle').addEventListener('click', async (evento) => {
    const boton = evento.target.closest('[data-accion][data-ubicacion]');
    if (!boton || !puedeAjustar()) return;

    const id = Number(boton.dataset.ubicacion);
    const cantidad = Number(document.querySelector(`[data-cantidad="${id}"]`)?.value);
    if (!Number.isInteger(cantidad) || cantidad < 0) {
      notificar('Ingresa una cantidad válida', 'error');
      return;
    }

    const accion = boton.dataset.accion;
    const payload = accion === 'fijar'
      ? { tipo: 'fijar', cantidad_actual: cantidad }
      : { tipo: accion, cantidad };

    boton.disabled = true;
    try {
      const resultado = await api.ajustarStock(id, payload);
      notificar(`Stock actualizado a ${resultado.cantidadActual}`);
      onAdjusted(resultado);
    } catch (error) {
      notificar(error.message, 'error');
    } finally {
      boton.disabled = false;
    }
  });
};
