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
