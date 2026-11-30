const entidades = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export const escapeHtml = (valor) => String(valor ?? '').replace(/[&<>"']/g, (caracter) => entidades[caracter]);

export const debounce = (funcion, espera = 250) => {
  let temporizador;
  return (...argumentos) => {
    clearTimeout(temporizador);
    temporizador = setTimeout(() => funcion(...argumentos), espera);
  };
};

export const dinero = (valor) => `$${Number(valor).toFixed(2)}`;

export const estadoStock = (item) => {
  if (!item) return 'vacio';
  if (item.cantidadActual === 0) return 'critico';
  if (item.alertaStockMinimo) return 'alerta';
  return 'normal';
};

export const etiquetaLado = (lado) => (lado === 'izquierda' ? 'Izq.' : 'Der.');

export const numeroPasillo = (pasillo) => Number(
  pasillo?.numeroPasillo ?? pasillo?.numero_pasillo ?? 0,
);

export const esPerimetral = (pasillo) => numeroPasillo(pasillo) > 16;

export const nombreZonaPerimetral = (pasillo) => String(
  pasillo?.nombreSeccion ?? pasillo?.nombre_seccion ?? '',
).split('·')[0].trim();

export const detalleZonaPerimetral = (pasillo) => String(
  pasillo?.nombreSeccion ?? pasillo?.nombre_seccion ?? '',
).split('·').slice(1).join('·').trim();

export const etiquetaZonaPerimetral = (pasillo) => `Zona Perimetral · ${nombreZonaPerimetral(pasillo)}`;

export const etiquetaTramoPerimetral = (pasillo, numeroMetro, inicio, fin) => (
  `${etiquetaZonaPerimetral(pasillo)} · Tramo ${numeroMetro} ${Number(inicio).toFixed(1)}–${Number(fin).toFixed(1)} m`
);

export const etiquetaPasillo = (pasillo) => (
  esPerimetral(pasillo) ? etiquetaZonaPerimetral(pasillo) : `P${numeroPasillo(pasillo)}`
);

let temporizadorToast;

export const notificar = (mensaje, tipo = 'ok') => {
  const toast = document.getElementById('toast');
  toast.textContent = mensaje;
  toast.className = `toast ${tipo}`;
  toast.hidden = false;
  clearTimeout(temporizadorToast);
  temporizadorToast = setTimeout(() => {
    toast.hidden = true;
  }, 3200);
};
