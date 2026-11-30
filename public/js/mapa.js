import { api } from './api.js';
import { recargar as recargarAdmin } from './admin.js';
import { pintarResultados, recargar as recargarBusqueda } from './search.js';
import { puedeAjustar, puedeConfigurarMetros, rolNormalizado, state } from './state.js';
import { controlesStock } from './stock.js';
import {
  detalleZonaPerimetral,
  escapeHtml,
  esPerimetral,
  etiquetaLado,
  etiquetaTramoPerimetral,
  etiquetaZonaPerimetral,
  nombreZonaPerimetral,
  notificar,
} from './utils.js';

const contenedor = document.getElementById('mapa');
const seccionMapa = document.querySelector('.mapa-seccion');
const detalle = document.getElementById('detalle');
const contenidoDetalle = document.getElementById('contenidoDetalle');
const resultados = document.getElementById('resultados');

const ANCHO_PLANO = 1560;
const ALTO_PLANO = 980;
const ZOOM_MIN = 0.25;
const ZOOM_MAX = 2.6;
const FACTOR_ENCUADRE = 0.94;
const METROS_REPISA = [0.5, 1, 1.5, 2];
const ROLES_OPERATIVOS = new Set(['admin', 'administrador', 'reponedor', 'supervisor']);

const esOperativo = () => ROLES_OPERATIVOS.has(rolNormalizado());

const actualizarLeyenda = () => {
  const leyenda = document.querySelector('.leyenda-operativa');
  if (!leyenda) return;
  const textos = ['En piso', 'Reponer', 'Quiebre', 'Sin producto'];
  leyenda.querySelectorAll('li').forEach((item, indice) => {
    if (textos[indice] == null) return;
    const punto = item.querySelector('.punto');
    item.textContent = textos[indice];
    if (punto) item.prepend(punto);
  });
};

const sincronizarModo = () => {
  const operativo = esOperativo();
  document.body?.classList.toggle('publico', !operativo);
  document.body?.classList.toggle('operativo', operativo);
  detalle.classList.toggle('detalle-publico', !operativo);
  detalle.classList.toggle('detalle-operativo', operativo);
  actualizarLeyenda();
  sanitizarResultados();
};

const cerrarResultados = () => {
  if (resultados) resultados.innerHTML = '';
};

const etiquetasEstado = {
  normal: 'En piso',
  alerta: 'Reponer',
  critico: 'Quiebre',
  vacio: 'Sin producto',
};

let onSelect = () => {};
let plano = null;
let zoom = 1;
let traslacionX = 0;
let traslacionY = 0;
let ajustado = false;
let interactuado = false;
let ignorarClic = false;
let moduloClic = null;
let observadorResultados = null;

const MOTIVOS_CENTRAL = ['Promoción', 'Alta rotación', 'Sobrestock'];
const BLOQUES_CENTRAL = 4;
let editorCentral = null;
let enfocarMetrosTramo = false;

const monopalletPorBloque = (bloque) => (state.monopallets ?? [])
  .find((asignacion) => Number(asignacion.bloque) === Number(bloque)) ?? null;

const monopalletPorIndice = (indice) => monopalletPorBloque(indice + 1);

const monopalletDelProducto = (productoId) => (productoId == null ? [] : (state.monopallets ?? [])
  .filter((asignacion) => Number(asignacion.productoId) === Number(productoId)));

const indiceCentralDelProducto = (productoId) => (state.monopallets ?? [])
  .findIndex((asignacion) => Number(asignacion.productoId) === Number(productoId));

const monopalletEnResultados = () => (state.resultados ?? []).flatMap((producto) => (
  monopalletDelProducto(producto.id).map((asignacion) => ({ ...asignacion, productoId: producto.id }))
));

const tramosMonopalletEnResultados = () => (state.resultados ?? [])
  .filter((producto) => monopalletDelProducto(producto.id).length)
  .flatMap((producto) => (producto.ubicaciones ?? [])
    .map((ubicacion) => Number(ubicacion.tramo?.id))
    .filter((id) => Number.isInteger(id) && id > 0));

const aplicarFocoMonopalletBusqueda = () => {
  const bloques = new Set([
    ...monopalletEnResultados().map((asignacion) => Number(asignacion.bloque)),
    ...monopalletDelProducto(state.seleccion.productoId).map((asignacion) => Number(asignacion.bloque)),
  ]);
  const tramos = new Set([
    ...tramosMonopalletEnResultados(),
    ...(state.seleccion.tramoId == null ? [] : [Number(state.seleccion.tramoId)]),
  ]);

  contenedor.querySelectorAll('.isla').forEach((isla) => {
    isla.classList.toggle('resaltada', bloques.has(Number(isla.dataset.isla) + 1));
  });

  contenedor.querySelectorAll('[data-tramo-id]').forEach((nodo) => {
    const debeResaltar = tramos.has(Number(nodo.dataset.tramoId));
    if (nodo.classList.contains('tramo')) nodo.classList.toggle('resaltado', debeResaltar);
    if (nodo.classList.contains('segmento-publico')) nodo.classList.toggle('seleccionado', debeResaltar);
    if (nodo.classList.contains('mural-tramo')) nodo.classList.toggle('resaltado', debeResaltar);
    if (nodo.classList.contains('barra-nivel')) nodo.classList.toggle('seleccionada', debeResaltar);
  });
};

const limitarValor = (valor, minimo, maximo) => Math.min(maximo, Math.max(minimo, valor));

const textoDato = (origen, camel, snake, defecto = '') => {
  const valor = origen?.[camel] ?? origen?.[snake];
  return valor === undefined || valor === null || valor === '' ? defecto : String(valor);
};

const numeroDato = (origen, camel, snake, defecto = 0) => {
  const valor = origen?.[camel] ?? origen?.[snake];
  const numero = Number(valor);
  return Number.isFinite(numero) ? numero : defecto;
};

const nombreLado = (lado) => {
  const valor = String(lado ?? '').toLowerCase();
  if (valor.includes('izq')) return 'Lado izquierdo';
  if (valor.includes('der')) return 'Lado derecho';
  return 'Lado frontal';
};

const metrosAsignados = (item) => {
  const valor = numeroDato(item, 'metrosAsignados', 'metros_asignados', 1);
  return METROS_REPISA.reduce((cercano, opcion) => (
    Math.abs(opcion - valor) < Math.abs(cercano - valor) ? opcion : cercano
  ), 1);
};

const actualizarMetrosEnEstado = (productoId, metros) => {
  let encontrado = null;
  for (const pasillo of state.mapa) {
    for (const tramo of pasillo.tramos ?? []) {
      for (const modulo of tramo.modulos ?? []) {
        for (const item of modulo.stock ?? []) {
          if (Number(item.productoId) !== Number(productoId)) continue;
          item.metrosAsignados = metros;
          encontrado ??= item;
        }
      }
    }
  }
  for (const producto of state.resultados ?? []) {
    if (Number(producto.id) === Number(productoId)) producto.metrosAsignados = metros;
  }
  return encontrado;
};

const stockItem = (item) => Math.max(0, numeroDato(item, 'cantidadActual', 'cantidad_actual', 0));
const stockMinimoItem = (item) => Math.max(0, numeroDato(item, 'stockMinimo', 'stock_minimo', 0));

const stockPiso = (modulo) => (modulo.stock ?? []).reduce(
  (total, item) => total + stockItem(item),
  0,
);

const stockBin = (item) => Math.max(0, numeroDato(item, 'stockBin', 'stock_bin', 0));

const alertaProducto = (item) => {
  const cantidad = stockItem(item);
  if (cantidad === 0) return { clase: 'critico', etiqueta: 'Agotado' };
  if (cantidad <= stockMinimoItem(item)) return { clase: 'alerta', etiqueta: 'Reponer' };
  return { clase: 'normal', etiqueta: 'En piso' };
};

export const estadoModulo = (modulo) => {
  const items = modulo.stock ?? [];
  if (!items.length) return 'vacio';
  if (items.some((item) => stockItem(item) === 0)) return 'critico';
  if (items.some((item) => alertaProducto(item).clase === 'alerta')) return 'alerta';
  return 'normal';
};

export const estadoTramo = (tramo) => {
  const estados = (tramo.modulos ?? []).map(estadoModulo);
  if (estados.includes('critico')) return 'critico';
  if (estados.includes('alerta')) return 'alerta';
  if (estados.length && estados.every((estado) => estado === 'vacio')) return 'vacio';
  return 'normal';
};

const anchoUtil = () => Math.max(240, contenedor.clientWidth);

const aplicarTransformacion = () => {
  if (!plano) return;
  plano.style.transform = `translate3d(${traslacionX}px, ${traslacionY}px, 0) scale(${zoom})`;
};

const mantenerEnVista = () => {
  const ancho = anchoUtil();
  const alto = contenedor.clientHeight;
  const anchoEscalado = ANCHO_PLANO * zoom;
  const altoEscalado = ALTO_PLANO * zoom;
  const margen = 48;

  traslacionX = anchoEscalado <= ancho
    ? (ancho - anchoEscalado) / 2
    : limitarValor(traslacionX, ancho - anchoEscalado - margen, margen);
  traslacionY = altoEscalado <= alto
    ? (alto - altoEscalado) / 2
    : limitarValor(traslacionY, alto - altoEscalado - margen, margen);
};

const ajustarMapa = () => {
  if (!plano) return;
  const ancho = anchoUtil();
  const alto = contenedor.clientHeight;

  zoom = limitarValor(
    Math.min((ancho * FACTOR_ENCUADRE) / ANCHO_PLANO, (alto * FACTOR_ENCUADRE) / ALTO_PLANO),
    ZOOM_MIN,
    ZOOM_MAX,
  );
  traslacionX = (ancho - ANCHO_PLANO * zoom) / 2;
  traslacionY = (alto - ALTO_PLANO * zoom) / 2;
  aplicarTransformacion();
};

const zoomEn = (factor, puntoX, puntoY) => {
  if (!plano) return;
  const zoomAnterior = zoom;
  const zoomNuevo = limitarValor(zoomAnterior * factor, ZOOM_MIN, ZOOM_MAX);
  if (zoomNuevo === zoomAnterior) return;

  const mundoX = (puntoX - traslacionX) / zoomAnterior;
  const mundoY = (puntoY - traslacionY) / zoomAnterior;
  zoom = zoomNuevo;
  traslacionX = puntoX - mundoX * zoom;
  traslacionY = puntoY - mundoY * zoom;
  interactuado = true;
  mantenerEnVista();
  aplicarTransformacion();
};

const prepararPlano = () => {
  plano = contenedor.querySelector('.plano');
  if (!plano) return;

  if (!ajustado) {
    ajustarMapa();
    ajustado = true;
  } else {
    mantenerEnVista();
    aplicarTransformacion();
  }
};

const encontrarTramo = (tramoId) => {
  for (const pasillo of state.mapa) {
    const tramo = pasillo.tramos.find((item) => item.id === tramoId);
    if (tramo) return { pasillo, tramo };
  }
  return null;
};

const sanitizarResultados = () => {
  if (!resultados) return;
  const publico = !esOperativo();
  observadorResultados?.disconnect();

  resultados.querySelectorAll('.resultado .ubicacion').forEach((ubicacion) => {
    const ruta = ubicacion.querySelector('.ruta');
    if (!ruta) return;
    if (ruta.dataset.rutaOriginal == null) ruta.dataset.rutaOriginal = ruta.textContent;

    if (publico) {
      const hallazgo = encontrarTramo(Number(ubicacion.dataset.tramoId));
      const datos = hallazgo ? datosTramo(hallazgo.tramo, hallazgo.pasillo) : null;
      ruta.textContent = hallazgo
        ? (esPerimetral(hallazgo.pasillo)
          ? etiquetaTramoPerimetral(hallazgo.pasillo, Math.round(numeroDato(hallazgo.tramo, 'numeroMetro', 'numero_metro', 1)), datos.inicio, datos.fin)
          : `Pasillo ${hallazgo.pasillo.numeroPasillo} · ${hallazgo.pasillo.nombreSeccion} · ${nombreLado(hallazgo.tramo.lado)} · ${datos.codigo} ${datos.inicio.toFixed(1)}–${datos.fin.toFixed(1)} m`)
        : 'Ubicación en sala';
      ubicacion.querySelector('.stock')?.setAttribute('hidden', '');
    } else {
      ruta.textContent = ruta.dataset.rutaOriginal;
      ubicacion.querySelector('.stock')?.removeAttribute('hidden');
    }
  });

  aplicarFocoMonopalletBusqueda();
  observadorResultados?.observe(resultados, { childList: true, subtree: true, characterData: true });
};

const productoSeleccionado = () => {
  const id = state.seleccion.productoId;
  if (id == null) return null;
  return state.resultados.find((producto) => producto.id === id) ?? null;
};

const stockDelProducto = (tramo, productoId) => (tramo.modulos ?? []).reduce(
  (total, modulo) => (modulo.stock ?? []).reduce(
    (acumulado, item) => (
      productoId == null || Number(item.productoId) === Number(productoId)
        ? acumulado + stockItem(item)
        : acumulado
    ),
    total,
  ),
  0,
);

const METROS_TRAMO = {
  1: { 1: 1.5, 2: 1.0, 3: 1.2 },
  2: { 1: 1.2, 2: 1.5, 3: 0.8, 4: 1.0 },
  3: { 1: 1.0, 2: 1.2, 3: 1.5 },
  4: { 1: 1.2, 2: 1.0, 3: 1.5, 4: 0.8 },
  5: { 1: 1.0, 2: 2.0, 3: 1.5, 4: 1.0 },
  6: { 1: 1.5, 2: 0.8, 3: 1.2, 4: 1.0 },
  7: { 1: 1.2, 2: 1.5, 3: 1.0 },
  8: { 1: 0.8, 2: 1.2, 3: 1.5 },
  9: { 1: 1.0, 2: 1.5, 3: 1.2 },
  10: { 1: 1.5, 2: 1.2, 3: 0.8, 4: 1.0 },
  11: { 1: 1.2, 2: 1.0, 3: 2.0, 4: 1.5 },
  12: { 1: 1.0, 2: 1.5, 3: 1.2, 4: 1.0 },
  13: { 1: 1.5, 2: 1.0, 3: 0.8 },
  14: { 1: 0.8, 2: 1.2, 3: 1.5, 4: 1.0 },
  15: { 1: 0.8, 2: 1.2 },
  16: { 1: 1.0, 2: 0.8 },
};
const METROS_TRAMO_PREDETERMINADOS = [1.2, 1.5, 0.8, 1.0];

const metrosTramo = (pasillo, numero, tramo = null) => {
  const guardado = tramo?.metros ?? tramo?.metros_tramos;
  if (guardado != null && Number.isFinite(Number(guardado))) return Number(guardado);
  const numeroPasillo = numeroDato(pasillo, 'numeroPasillo', 'numero_pasillo', 0);
  const indice = (numero - 1) % METROS_TRAMO_PREDETERMINADOS.length;
  return METROS_TRAMO[numeroPasillo]?.[numero]
    ?? METROS_TRAMO_PREDETERMINADOS[indice < 0 ? 0 : indice];
};

const inicioAcumuladoTramo = (pasillo, numero, tramo = null) => {
  const lado = tramo == null ? null : ladoCara(tramo);
  return (pasillo.tramos ?? []).reduce((total, anterior) => {
    const numeroAnterior = Math.max(1, Math.round(numeroDato(anterior, 'numeroMetro', 'numero_metro', 1)));
    if (numeroAnterior >= numero) return total;
    if (lado != null && ladoCara(anterior) !== lado) return total;
    return total + metrosTramo(pasillo, numeroAnterior, anterior);
  }, 0);
};

const datosTramo = (tramo, pasillo = null) => {
  const numero = Math.max(1, Math.round(numeroDato(tramo, 'numeroMetro', 'numero_metro', 1)));
  const referencia = pasillo ?? tramo?.pasillo ?? {};
  const metros = metrosTramo(referencia, numero, tramo);
  const inicio = inicioAcumuladoTramo(referencia, numero, tramo);
  const fin = inicio + metros;
  return {
    ...tramo,
    codigo: `Tramo ${numero}`,
    codigoCorto: `T${numero}`,
    inicio,
    fin,
    metros,
  };
};

const rangoPasillo = (pasillo, lado = null) => {
  const tramos = (pasillo.tramos ?? [])
    .map((tramo) => datosTramo(tramo, pasillo))
    .filter((tramo) => lado == null || ladoCara(tramo) === lado);
  if (!tramos.length) return { inicio: 0, fin: 1, total: 1 };
  const inicio = 0;
  const fin = Math.max(1, ...tramos.map((tramo) => tramo.fin));
  return { inicio, fin, total: fin - inicio };
};

const COL_GRID_NORTE = 1;
const COL_GRID_SUR = 2;
const FILA_GRID_FONDO = 10;
const FILA_GRID_COSTADO = 11;
const COL_GRID_IZQUIERDA = 1;
const COL_GRID_DERECHA = 2;

const zonaDelPasillo = (pasillo) => {
  if (esPerimetral(pasillo)) return null;
  const colGrid = numeroDato(pasillo, 'colGrid', 'col_grid', COL_GRID_SUR);
  if (colGrid === COL_GRID_NORTE) return 'norte';
  return 'sur';
};

const perimetralesPorBorde = () => {
  const zonas = state.mapa.filter(esPerimetral);
  return {
    fondo: zonas
      .filter((pasillo) => numeroDato(pasillo, 'filaGrid', 'fila_grid', 0) === FILA_GRID_FONDO)
      .sort((a, b) => numeroDato(a, 'colGrid', 'col_grid', 0) - numeroDato(b, 'colGrid', 'col_grid', 0)),
    izquierda: zonas.find((pasillo) => (
      numeroDato(pasillo, 'filaGrid', 'fila_grid', 0) === FILA_GRID_COSTADO
      && numeroDato(pasillo, 'colGrid', 'col_grid', 0) === COL_GRID_IZQUIERDA
    )) ?? null,
    derecha: zonas.find((pasillo) => (
      numeroDato(pasillo, 'filaGrid', 'fila_grid', 0) === FILA_GRID_COSTADO
      && numeroDato(pasillo, 'colGrid', 'col_grid', 0) === COL_GRID_DERECHA
    )) ?? null,
  };
};

const distribucionZona = (zona) => {
  const pasillos = state.mapa
    .filter((pasillo) => zonaDelPasillo(pasillo) === zona)
    .sort((a, b) => (
      numeroDato(a, 'numeroPasillo', 'numero_pasillo', 0) - numeroDato(b, 'numeroPasillo', 'numero_pasillo', 0)
      || numeroDato(a, 'filaGrid', 'fila_grid', 0) - numeroDato(b, 'filaGrid', 'fila_grid', 0)
    ));
  if (!pasillos.length) return [];

  const referencia = (pasillo, lado) => ({ pasillo, lado, rango: rangoPasillo(pasillo, lado) });
  const unidades = [{ tipo: 'gondola', caras: [referencia(pasillos[0], 'izquierda')] }];

  pasillos.forEach((pasillo, indice) => {
    unidades.push({ tipo: 'corredor', pasillo });
    const siguiente = pasillos[indice + 1];
    unidades.push({
      tipo: 'gondola',
      caras: siguiente
        ? [referencia(pasillo, 'derecha'), referencia(siguiente, 'izquierda')]
        : [referencia(pasillo, 'derecha')],
    });
  });

  return unidades.map((unidad, indice) => ({
    ...unidad,
    columna: indice + 1,
    ancho: unidad.tipo === 'gondola' && unidad.caras.length === 1 ? 0.5 : 1,
  }));
};

const distribucionSala = () => ({
  norte: distribucionZona('norte'),
  sur: distribucionZona('sur'),
});

const decoracionPlano = `
  <div class="muro" aria-hidden="true"></div>
  <div class="muro-opening" aria-hidden="true"></div>
  <div class="plano-titulo" aria-hidden="true">PLANTA BAJA · SALA DE VENTAS</div>
  <div class="brujula" aria-hidden="true">N <span>↑</span></div>
  <div class="zona-inferior" aria-hidden="true">
    <div class="caja">CAJA 1</div>
    <div class="caja">CAJA 2</div>
    <div class="caja">CAJA 3</div>
    <div class="caja">CAJA 4</div>
    <div class="caja">CAJA 5</div>
    <div class="entrada">ENTRADA / SALIDA</div>
  </div>
`;

const zonaTienda = (pasillo) => textoDato(
  pasillo,
  'zonaTienda',
  'zona_tienda',
  textoDato(pasillo, 'nombreSeccion', 'nombre_seccion', ''),
);

const ladoCara = (tramo) => (
  textoDato(tramo, 'lado', 'lado', '').toLowerCase().includes('izq') ? 'izquierda' : 'derecha'
);

const TONOS_SECTOR = [
  { patron: /láct|lact|leche|huevo/i, tono: 'lacteos' },
  { patron: /congel|frío|frio/i, tono: 'congelados' },
  { patron: /carn|pescad/i, tono: 'carnes' },
  { patron: /panad|horno/i, tono: 'panaderia' },
  { patron: /frut|verdur/i, tono: 'frutas' },
  { patron: /limpieza|hogar/i, tono: 'limpieza' },
];

const tonoSector = (zona) => TONOS_SECTOR.find(({ patron }) => patron.test(zona))?.tono ?? 'general';

const posicionNatural = (pasillo, tramo, datos) => {
  const rango = rangoPasillo(pasillo, ladoCara(tramo));
  const centro = (datos.inicio + datos.fin) / 2;
  const desdeInicio = limitarValor((centro - rango.inicio) / rango.total, 0, 1);
  const proporcion = 1 - desdeInicio;
  const tramoTexto = proporcion < 1 / 3
    ? 'Al inicio del pasillo'
    : proporcion < 2 / 3
      ? 'A mitad del pasillo'
      : 'Al fondo del pasillo';
  const lado = ladoCara(tramo) === 'izquierda' ? 'lado izquierdo' : 'lado derecho';
  return `${tramoTexto} (${lado})`;
};

const tramosDelLado = (pasillo, lado) => (pasillo.tramos ?? [])
  .filter((tramo) => ladoCara(tramo) === lado)
  .map((tramo) => datosTramo(tramo, pasillo))
  .sort((a, b) => a.inicio - b.inicio);

const tramoEsFoco = (tramo) => state.seleccion.tramoId === tramo.id
  || tramosMonopalletEnResultados().includes(Number(tramo.id));

const caraPublica = (referencia) => {
  const { inicio: rangoInicio, fin: rangoFin } = referencia.rango;
  let cursor = rangoInicio;
  const partes = [];

  for (const tramo of tramosDelLado(referencia.pasillo, referencia.lado)) {
    const inicio = Math.max(rangoInicio, tramo.inicio);
    const fin = Math.min(rangoFin, tramo.fin);
    if (fin <= inicio) continue;

    const hueco = Math.max(0, inicio - cursor);
    if (hueco > 0) partes.push(`<span class="segmento-hueco" style="flex:${hueco} 1 0%" aria-hidden="true"></span>`);
    cursor = Math.max(cursor, fin);

    const foco = tramoEsFoco(tramo);
    const pin = foco ? '<span class="pin-publico" aria-hidden="true">●</span>' : '';
    const atributoFoco = foco ? ' data-foco="true"' : '';
    partes.push(`<div class="segmento-publico${foco ? ' seleccionado' : ''}" style="flex:${fin - inicio} 1 0%" data-metros="${tramo.metros}" data-tramo-id="${tramo.id}" data-pasillo-id="${referencia.pasillo.id}"${atributoFoco} aria-hidden="true">${pin}</div>`);
  }

  const resto = Math.max(0, rangoFin - cursor);
  if (resto > 0) partes.push(`<span class="segmento-hueco" style="flex:${resto} 1 0%" aria-hidden="true"></span>`);
  return partes.join('');
};

const caraOperativa = (referencia) => {
  const { inicio: rangoInicio, fin: rangoFin } = referencia.rango;
  let cursor = rangoInicio;
  const partes = [];

  for (const tramo of tramosDelLado(referencia.pasillo, referencia.lado)) {
    const inicio = Math.max(rangoInicio, tramo.inicio);
    const fin = Math.min(rangoFin, tramo.fin);
    if (fin <= inicio) continue;

    const hueco = Math.max(0, inicio - cursor);
    if (hueco > 0) partes.push(`<span class="tramo-hueco" style="flex:${hueco} 1 0%" aria-hidden="true"></span>`);
    cursor = Math.max(cursor, fin);

    const foco = tramoEsFoco(tramo);
    const modulos = tramo.modulos.length ? tramo.modulos.slice(0, 3) : [{ id: null, stock: [] }, { id: null, stock: [] }, { id: null, stock: [] }];
    const botones = modulos.map((modulo, indice) => {
      const estadoModuloActual = estadoModulo(modulo);
      const focoModulo = foco && state.seleccion.moduloId != null && modulo.id === state.seleccion.moduloId;
      const tooltip = `${tramo.codigo} ${tramo.inicio.toFixed(1)}–${tramo.fin.toFixed(1)} m · Mód.${indice + 1} · Piso ${stockPiso(modulo)} · ${etiquetasEstado[estadoModuloActual]}`;
      const atributoModulo = modulo.id == null ? '' : `data-modulo-id="${modulo.id}"`;
      const atributoFoco = focoModulo ? ' data-foco="true"' : '';
      return `<button type="button" class="modulo-tactil${focoModulo ? ' seleccionado' : ''}" data-tramo-id="${tramo.id}" data-pasillo-id="${referencia.pasillo.id}" ${atributoModulo} data-estado="${estadoModuloActual}" data-tooltip="${escapeHtml(tooltip)}" title="${escapeHtml(tooltip)}" aria-label="${escapeHtml(tooltip)}"${atributoFoco}>
        <span class="modulo-indice">${indice + 1}</span>
        <span class="modulo-punto estado-${estadoModuloActual}"></span>
        <span class="modulo-stock">${stockPiso(modulo)}</span>
      </button>`;
    }).join('');
    const atributoFoco = foco && state.seleccion.moduloId == null ? ' data-foco="true"' : '';
    const ajusteMetros = puedeConfigurarMetros()
      ? `<button type="button" class="btn-metros-tramo" data-accion="config-tramo" data-tramo-id="${tramo.id}" data-pasillo-id="${referencia.pasillo.id}" title="Modificar metros" aria-label="Modificar metros de ${escapeHtml(tramo.codigo)}">M</button>`
      : '';

    partes.push(`<section class="tramo${foco ? ' resaltado' : ''}" style="flex:${fin - inicio} 1 0%" data-metros="${tramo.metros}" data-tramo-id="${tramo.id}" data-pasillo-id="${referencia.pasillo.id}"${atributoFoco} aria-label="${escapeHtml(tramo.codigo)}">
      <header class="tramo-cabecera"><strong>${escapeHtml(tramo.codigoCorto)}</strong>${ajusteMetros}</header>
      <div class="modulos-fila">${botones}</div>
    </section>`);
  }

  const resto = Math.max(0, rangoFin - cursor);
  if (resto > 0) partes.push(`<span class="tramo-hueco" style="flex:${resto} 1 0%" aria-hidden="true"></span>`);
  return partes.join('');
};

const bandaUnidad = (unidad) => {
  const posicion = `grid-column:${unidad.columna}`;

  if (unidad.tipo === 'corredor') {
    const { pasillo } = unidad;
    return `<div class="banda unidad-corredor" style="${posicion}">
      <div class="corredor-pasillo" aria-hidden="true">
        <div class="corredor-etiqueta">
          <strong class="corredor-numero">${pasillo.numeroPasillo}</strong>
          <small>${escapeHtml(zonaTienda(pasillo))}</small>
        </div>
      </div>
    </div>`;
  }

  const caras = unidad.caras.map((referencia) => {
    const zona = zonaTienda(referencia.pasillo);
    const resaltado = state.seleccion.pasilloId === referencia.pasillo.id ? ' resaltado' : '';
    const etiqueta = esOperativo()
      ? `<span class="cara-etiqueta">${escapeHtml(etiquetaLado(referencia.lado))}</span>`
      : '';
    const contenido = esOperativo()
      ? caraOperativa(referencia)
      : caraPublica(referencia);
    return `<div class="cara cara-${referencia.lado}${resaltado}" data-tono="${tonoSector(zona)}">${etiqueta}${contenido}</div>`;
  });
  const respaldo = caras.length > 1 ? '<div class="respaldo" aria-hidden="true"></div>' : '';
  const simple = caras.length === 1 ? ' gondola-simple' : '';

  return `<div class="banda unidad-gondola" style="${posicion}">
    <div class="gondola${simple}">${caras.join(respaldo)}</div>
  </div>`;
};

const productosAsignables = () => {
  const productos = new Map();
  for (const pasillo of state.mapa) {
    for (const tramo of pasillo.tramos ?? []) {
      for (const modulo of tramo.modulos ?? []) {
        for (const item of modulo.stock ?? []) {
          if (item.productoId == null || productos.has(Number(item.productoId))) continue;
          productos.set(Number(item.productoId), {
            id: Number(item.productoId),
            nombre: item.nombre,
            sku: item.sku,
          });
        }
      }
    }
  }
  for (const asignacion of state.monopallets ?? []) {
    if (asignacion.productoId == null || productos.has(Number(asignacion.productoId))) continue;
    productos.set(Number(asignacion.productoId), {
      id: Number(asignacion.productoId),
      nombre: asignacion.productoNombre,
      sku: asignacion.productoSku,
    });
  }
  for (const producto of state.resultados ?? []) {
    if (producto.id != null && !productos.has(Number(producto.id))) {
      productos.set(Number(producto.id), producto);
    }
  }
  return [...productos.values()].sort((a, b) => String(a.nombre).localeCompare(String(b.nombre)));
};

const plantillaIslaCentral = (indice) => {
  const asignacion = monopalletPorIndice(indice);
  const foco = Boolean(asignacion && (
    (state.seleccion.productoId != null && Number(state.seleccion.productoId) === Number(asignacion.productoId))
    || monopalletEnResultados().some((item) => Number(item.bloque) === Number(asignacion.bloque))
  ));
  const clases = ['isla', asignacion ? 'asignada' : '', foco ? 'resaltada' : '']
    .filter(Boolean).join(' ');
  const contenido = asignacion
    ? `<strong>${escapeHtml(asignacion.productoNombre)}</strong><small>${escapeHtml(asignacion.motivo)}</small>`
    : '<span class="isla-vacia">Libre</span>';
  const etiqueta = `Bloque ${indice + 1} del Pasillo Central: ${asignacion ? `${asignacion.productoNombre} (${asignacion.motivo})` : 'libre'}`;

  return esOperativo()
    ? `<button type="button" class="${clases}" data-isla="${indice}" title="${escapeHtml(etiqueta)}" aria-label="${escapeHtml(etiqueta)}">${contenido}</button>`
    : `<div class="${clases}" data-isla="${indice}" aria-hidden="true">${contenido}</div>`;
};

const abrirEditorCentral = ({ slot = null, productoId = null } = {}) => {
  const asignado = productoId == null ? -1 : indiceCentralDelProducto(productoId);
  const libre = Array.from({ length: BLOQUES_CENTRAL }, (_, indice) => indice)
    .find((indice) => monopalletPorIndice(indice) == null);
  const slotFinal = slot ?? (asignado >= 0 ? asignado : libre ?? 0);
  editorCentral = { slot: slotFinal, productoId };
  pintarDetalle();
};

const plantillaEditorCentral = () => {
  const slot = editorCentral?.slot ?? 0;
  const asignacion = monopalletPorIndice(slot);
  const productoId = editorCentral?.productoId ?? asignacion?.productoId ?? '';
  const motivo = asignacion?.motivo ?? MOTIVOS_CENTRAL[0];
  const productos = productosAsignables();
  const opcionesBloque = Array.from({ length: BLOQUES_CENTRAL }, (_, indice) => {
    const asignado = monopalletPorIndice(indice);
    return `<option value="${indice}"${indice === slot ? ' selected' : ''}>Bloque ${indice + 1} · ${asignado ? escapeHtml(asignado.productoNombre) : 'Libre'}</option>`;
  }).join('');
  const opcionesProducto = productos.length
    ? productos.map((producto) => `<option value="${producto.id}"${Number(producto.id) === Number(productoId) ? ' selected' : ''}>${escapeHtml(producto.nombre)}</option>`).join('')
    : '<option value="">Sin productos disponibles</option>';
  const opcionesMotivo = MOTIVOS_CENTRAL.map((opcion) => (
    `<option value="${opcion}"${opcion === motivo ? ' selected' : ''}>${opcion}</option>`
  )).join('');

  return `<header class="detalle-header">
      <h3 id="tituloDetalle">Monopallet · Pasillo Central</h3>
      <p>Asigna un producto a uno de los 4 bloques del Pasillo Central.</p>
    </header>
    <div class="editor-central">
      <label>Bloque<select data-central="slot">${opcionesBloque}</select></label>
      <label>Producto<select data-central="producto">${opcionesProducto}</select></label>
      <label>Motivo<select data-central="motivo">${opcionesMotivo}</select></label>
      <div class="acciones-operativas" role="group" aria-label="Acciones del Pasillo Central">
        <button type="button" class="btn btn-primario" data-accion-central="asignar">Asignar</button>
        <button type="button" class="btn btn-suave" data-accion-central="quitar"${asignacion ? '' : ' disabled'}>Quitar</button>
        <button type="button" class="btn btn-suave" data-accion-central="cancelar">Cancelar</button>
      </div>
    </div>`;
};

const leerEditorCentral = () => {
  const seleccion = (nombre) => contenidoDetalle.querySelector(`[data-central="${nombre}"]`)?.value;
  return {
    slot: Number(seleccion('slot')),
    productoId: Number(seleccion('producto')),
    motivo: seleccion('motivo') || MOTIVOS_CENTRAL[0],
  };
};

const actualizarAsignacionCentral = async (accion) => {
  if (!editorCentral) return;
  const values = leerEditorCentral();
  editorCentral = { slot: values.slot, productoId: values.productoId };

  if (accion === 'cancelar') {
    editorCentral = null;
    pintarDetalle();
    return;
  }

  if (!Number.isInteger(values.slot) || values.slot < 0 || values.slot >= BLOQUES_CENTRAL) return;

  const bloque = values.slot + 1;
  const boton = contenidoDetalle.querySelector(`[data-accion-central="${accion}"]`);
  if (boton) boton.disabled = true;

  try {
    if (accion === 'quitar') {
      const anterior = monopalletPorBloque(bloque);
      await api.quitarMonopallet(bloque);
      state.monopallets = (state.monopallets ?? []).filter((item) => Number(item.bloque) !== bloque);
      notificar(anterior ? `${anterior.productoNombre} retirado del Pasillo Central` : 'El bloque ya estaba libre');
    } else {
      const producto = productosAsignables().find((opcion) => Number(opcion.id) === values.productoId);
      if (!producto) {
        notificar('Selecciona un producto válido', 'error');
        return;
      }
      const guardado = await api.guardarMonopallet(bloque, { productoId: producto.id, motivo: values.motivo });
      state.monopallets = [
        ...(state.monopallets ?? []).filter((item) => Number(item.bloque) !== bloque),
        guardado,
      ].sort((a, b) => Number(a.bloque) - Number(b.bloque));
      notificar(`${guardado.productoNombre ?? producto.nombre} asignado al Pasillo Central (${guardado.motivo ?? values.motivo})`);
    }

    editorCentral = null;
    pintarMapa();
    pintarDetalle();
    pintarResultados();
    sanitizarResultados();
  } catch (error) {
    notificar(error.message, 'error');
  } finally {
    if (boton) boton.disabled = false;
  }
};

const plantillaPlano = (publico) => {
  const { norte, sur } = distribucionSala();
  const perimetro = perimetralesPorBorde();
  const nombreZona = { norte: 'Norte', sur: 'Sur' };
  const columnas = (unidades) => unidades
    .map((unidad) => `minmax(0, ${unidad.ancho}fr)`)
    .join(' ');
  const bloque = (zona, unidades) => `<div class="bloque-sala bloque-${zona}" style="--unidades:${Math.max(1, unidades.length)}; grid-template-columns:${columnas(unidades)}" aria-label="Bloque ${nombreZona[zona]}">
    ${unidades.map(bandaUnidad).join('')}
  </div>`;

  return `<div class="plano${publico ? ' plano-publico' : ' plano-operativo'}">
  ${decoracionPlano}
  ${zonaSuperiorPerimetral(perimetro.fondo, publico)}
  ${zonaLateralPerimetral(perimetro.izquierda, 'izquierda', 'norte', publico)}
  ${zonaLateralPerimetral(perimetro.izquierda, 'izquierda', 'sur', publico)}
  ${zonaLateralPerimetral(perimetro.derecha, 'derecha', 'norte', publico)}
  ${zonaLateralPerimetral(perimetro.derecha, 'derecha', 'sur', publico)}
  <div class="corredor-central">
    <div class="islas">${plantillaIslaCentral(0)}${plantillaIslaCentral(1)}</div>
    <span class="etiqueta-central">Pasillo Central</span>
    <div class="islas">${plantillaIslaCentral(2)}${plantillaIslaCentral(3)}</div>
  </div>
  ${bloque('norte', norte)}
  ${bloque('sur', sur)}
</div>`;
};

const plantillaMapaPublico = () => plantillaPlano(true);

const plantillaMapaOperativo = () => plantillaPlano(false);

export const pintarMapa = () => {
  sincronizarModo();

  if (!state.mapa.length) {
    contenedor.innerHTML = '<div class="plano plano-vacio"><p class="vacio">No hay pasillos definidos.</p></div>';
    prepararPlano();
    return;
  }

  contenedor.innerHTML = esOperativo() ? plantillaMapaOperativo() : plantillaMapaPublico();
  prepararPlano();
};

const selectorMetrosProducto = (item) => {
  if (!puedeConfigurarMetros() || item.productoId == null) return '';
  const metros = metrosAsignados(item);
  return `<label class="selector-metros">
    <span class="sr-only">Metros de ${escapeHtml(item.nombre)}</span>
    <select data-metros-producto="${item.productoId}" aria-label="Metros lineales de ${escapeHtml(item.nombre)}">
      ${METROS_REPISA.map((opcion) => `<option value="${opcion}"${opcion === metros ? ' selected' : ''}>${opcion.toFixed(1)} m</option>`).join('')}
    </select>
  </label>`;
};

const plantillaProducto = (item) => {
  const alerta = alertaProducto(item);
  const resaltado = state.seleccion.productoId === item.productoId ? ' resaltado' : '';
  const metros = metrosAsignados(item);

  return `<div class="producto-repisa${resaltado}" draggable="true" style="flex:${metros} 1 0" data-producto-id="${item.productoId}" data-ubicacion-id="${item.ubicacionId}" data-metros="${metros}">
    <span class="producto-nombre">${escapeHtml(item.nombre)}</span>
    <span class="producto-sku">${escapeHtml(item.sku)} · ${metros.toFixed(1)} m</span>
    ${selectorMetrosProducto(item)}
    <span class="stock-detalle"><span class="stock-piso ${alerta.clase}">Piso ${stockItem(item)}</span><span class="stock-bin">BIN ${stockBin(item)}</span></span>
    ${alerta.etiqueta ? `<span class="alerta-repisa ${alerta.clase}">${alerta.etiqueta}</span>` : ''}
    ${controlesStock(item)}
    ${puedeAjustar() && item.ubicacionId != null ? `<button type="button" class="btn btn-suave btn-quiebre-rapido" data-accion="fijar-quiebre" data-ubicacion-id="${item.ubicacionId}">Quiebre (0)</button>` : ''}
    ${item.productoId != null ? `<button type="button" class="btn btn-suave btn-asignar-central" data-accion="asignar-central" data-producto-id="${item.productoId}">Asignar a Pasillo Central</button>` : ''}
  </div>`;
};

const NIVELES_REPISA = [
  { nivel: 3, nombre: 'Superior' },
  { nivel: 2, nombre: 'Media' },
  { nivel: 1, nombre: 'Inferior' },
];

const nivelModulo = (modulo) => numeroDato(modulo, 'nivelAltura', 'nivel_altura', 0);

const modulosPorNivel = (tramo) => {
  const modulos = [...(tramo.modulos ?? [])].sort((a, b) => nivelModulo(a) - nivelModulo(b));
  const conNiveles = modulos.some((modulo) => nivelModulo(modulo) > 0);
  return NIVELES_REPISA.map(({ nivel }) => (
    conNiveles
      ? modulos.find((modulo) => nivelModulo(modulo) === nivel) ?? null
      : modulos[nivel - 1] ?? null
  ));
};

const modulosMuralPorNivel = (tramo) => {
  const modulos = [...(tramo.modulos ?? [])].sort((a, b) => (
    numeroDato(a, 'nivelAltura', 'nivel_altura', 0) - numeroDato(b, 'nivelAltura', 'nivel_altura', 0)
  ));
  const conNiveles = modulos.some((modulo) => numeroDato(modulo, 'nivelAltura', 'nivel_altura', 0) > 0);
  return [1, 2, 3].map((nivel) => (
    conNiveles
      ? modulos.find((modulo) => numeroDato(modulo, 'nivelAltura', 'nivel_altura', 0) === nivel) ?? null
      : modulos[nivel - 1] ?? null
  ));
};

const barraNivelMural = (modulo, nivel, tramo, pasillo) => {
  const estado = estadoModulo(modulo ?? {});
  const piso = stockPiso(modulo ?? {});
  const capacidad = Math.max(1, numeroDato(modulo, 'capacidadMax', 'capacidad_max', 30));
  const proporcion = limitarValor(Math.round((piso / capacidad) * 100), 8, 100);
  const foco = modulo?.id != null
    && state.seleccion.moduloId === modulo.id
    && tramoEsFoco(tramo);
  const etiqueta = `${etiquetaZonaPerimetral(pasillo)} · ${tramo.codigo} · Nivel ${nivel} · ${etiquetasEstado[estado]} · ${piso}/${capacidad}`;
  const atributoModulo = modulo?.id != null ? ` data-modulo-id="${modulo.id}"` : '';
  const atributoFoco = foco ? ' data-foco="true"' : '';

  return `<button type="button" class="barra-nivel estado-${estado}${foco ? ' seleccionada' : ''}" style="--proporcion:${proporcion}%" data-nivel="${nivel}" data-tramo-id="${tramo.id}" data-pasillo-id="${pasillo.id}"${atributoModulo}${atributoFoco} title="${escapeHtml(etiqueta)}" aria-label="${escapeHtml(etiqueta)}"></button>`;
};

const tramoMural = (tramo, pasillo) => {
  const foco = tramoEsFoco(tramo);
  const etiqueta = etiquetaTramoPerimetral(pasillo, Math.round(numeroDato(tramo, 'numeroMetro', 'numero_metro', 1)), tramo.inicio, tramo.fin);
  const barras = modulosMuralPorNivel(tramo)
    .map((modulo, indice) => barraNivelMural(modulo, indice + 1, tramo, pasillo))
    .join('');
  const atributoFoco = foco && state.seleccion.moduloId == null ? ' data-foco="true"' : '';

  return `<div class="mural-tramo${foco ? ' resaltado' : ''}" role="button" tabindex="0" data-tramo-id="${tramo.id}" data-pasillo-id="${pasillo.id}"${atributoFoco} title="${escapeHtml(etiqueta)}" aria-label="${escapeHtml(etiqueta)}">
    <span class="mural-tramo-codigo">${escapeHtml(tramo.codigoCorto)}</span>
    <span class="mural-tramo-metros">${tramo.metros.toFixed(1)} m</span>
    <span class="barras-riel">${barras}</span>
  </div>`;
};

const tramoPublicoMural = (tramo, pasillo) => {
  const foco = tramoEsFoco(tramo);
  const pin = foco ? '<span class="pin-publico" aria-hidden="true">●</span>' : '';
  const atributoFoco = foco ? ' data-foco="true"' : '';
  return `<div class="segmento-publico${foco ? ' seleccionado' : ''}" style="flex:${tramo.fin - tramo.inicio} 1 0%" data-tramo-id="${tramo.id}" data-pasillo-id="${pasillo.id}"${atributoFoco} aria-hidden="true">${pin}</div>`;
};

const muralPerimetral = (pasillo, orientacion, tramos = null, publico = false) => {
  const nombre = nombreZonaPerimetral(pasillo);
  const detalle = detalleZonaPerimetral(pasillo);
  const lista = (tramos ?? (pasillo.tramos ?? []).map((tramo) => datosTramo(tramo, pasillo)))
    .sort((a, b) => a.inicio - b.inicio);
  const resaltado = state.seleccion.pasilloId === pasillo.id ? ' resaltado' : '';
  const etiqueta = etiquetaZonaPerimetral(pasillo);
  const cabecera = publico
    ? `<strong>${escapeHtml(zonaTienda(pasillo))}</strong>`
    : `<strong>${escapeHtml(nombre)}</strong>${detalle ? `<small>${escapeHtml(detalle)}</small>` : ''}`;

  return `<section class="mural mural-${orientacion}${publico ? ' mural-publico' : ''}${resaltado}" data-pasillo-id="${pasillo.id}" data-tono="${tonoSector(zonaTienda(pasillo))}" aria-label="${escapeHtml(etiqueta)}">
    <header class="mural-cabecera">${cabecera}</header>
    <div class="mural-tramos">${lista.map((tramo) => (
      publico ? tramoPublicoMural(tramo, pasillo) : tramoMural(tramo, pasillo)
    )).join('')}</div>
  </section>`;
};

const zonaSuperiorPerimetral = (pasillos, publico) => {
  if (!pasillos.length) return '';
  return `<div class="zona-perimetral zona-superior" style="--zonas:${pasillos.length}">
    ${pasillos.map((pasillo) => muralPerimetral(pasillo, 'horizontal', null, publico)).join('')}
  </div>`;
};

const zonaLateralPerimetral = (pasillo, lado, segmento, publico) => {
  if (!pasillo) return '';
  const tramos = (pasillo.tramos ?? []).map((tramo) => datosTramo(tramo, pasillo)).sort((a, b) => a.inicio - b.inicio);
  const mitad = Math.ceil(tramos.length / 2);
  const visibles = segmento === 'norte' ? tramos.slice(0, mitad) : tramos.slice(mitad);
  if (!visibles.length) return '';

  return `<div class="zona-perimetral zona-lateral zona-${lado} zona-${segmento}">
    ${muralPerimetral(pasillo, 'vertical', visibles, publico)}
  </div>`;
};

const plantillaEstanteFrontal = (tramo) => {
  const repisas = modulosPorNivel(tramo).map((modulo, indice) => {
    const { nivel, nombre } = NIVELES_REPISA[indice];
    const productos = modulo?.stock ?? [];
    const seleccionado = modulo?.id != null && state.seleccion.moduloId === modulo.id ? ' seleccionado' : '';
    const atributoModulo = modulo?.id != null ? ` data-modulo-id="${modulo.id}"` : '';
    return `<div class="repisa${seleccionado}" data-nivel="${nivel}"${atributoModulo}>
      <div class="repisa-cabecera"><strong>Repisa ${nivel}</strong><span>${nombre} · Piso ${stockPiso(modulo ?? {})}</span></div>
      <div class="repisa-productos">${productos.length ? productos.map(plantillaProducto).join('') : '<span class="repisa-vacia">Espacio libre · suelta aquí un producto</span>'}</div>
    </div>`;
  }).join('');

  return `<article class="frontal-estante">
    <header class="frontal-modulo-header"><strong>ESTANTE DEL TRAMO</strong><span>3 repisas</span></header>
    <div class="repisas">${repisas}</div>
  </article>`;
};

const moverProductoEntreRepisas = (ubicacionId, nivelDestino) => {
  const hallazgo = encontrarTramo(state.seleccion.tramoId);
  if (!hallazgo || !NIVELES_REPISA.some((repisa) => repisa.nivel === nivelDestino)) return;
  if (!hallazgo.tramo.modulos) hallazgo.tramo.modulos = [];
  const modulos = hallazgo.tramo.modulos;

  let origen = null;
  let indice = -1;
  for (const modulo of modulos) {
    const encontrado = (modulo.stock ?? []).findIndex((item) => item.ubicacionId === ubicacionId);
    if (encontrado !== -1) {
      origen = modulo;
      indice = encontrado;
      break;
    }
  }
  if (!origen) return;

  const [item] = origen.stock.splice(indice, 1);
  const conNiveles = modulos.some((modulo) => nivelModulo(modulo) > 0);
  let destino = conNiveles
    ? modulos.find((modulo) => nivelModulo(modulo) === nivelDestino)
    : modulos[nivelDestino - 1];
  if (!destino) {
    destino = { id: null, nivelAltura: nivelDestino, capacidadMax: null, stock: [] };
    modulos.push(destino);
  }
  destino.stock = destino.stock ?? [];
  destino.stock.push(item);

  state.seleccion = { ...state.seleccion, moduloId: destino.id ?? null };
  notificar(`${item.nombre} movido a la Repisa ${nivelDestino}`);
  pintarMapa();
  pintarDetalle();
};

const fichaPublica = ({ pasillo, tramo, datos, producto }) => {
  const productoId = producto?.id ?? state.seleccion.productoId;
  const nombre = producto?.nombre ?? (esPerimetral(pasillo) ? etiquetaZonaPerimetral(pasillo) : `Pasillo ${pasillo.numeroPasillo}`);
  const total = stockDelProducto(tramo, productoId);
  const asignacionesCentral = monopalletDelProducto(productoId);
  const textoCentral = asignacionesCentral.length
    ? `También en Monopallet · Pasillo Central (${asignacionesCentral.map((item) => `Bloque ${item.bloque} - ${item.motivo}`).join(', ')})`
    : null;
  const estado = textoCentral
    ? { clase: 'monopallet', texto: textoCentral }
    : total > 0
      ? { clase: 'disponible', texto: '✔ Disponible en estante' }
      : { clase: 'sin-stock', texto: '✕ Agotado en estante' };
  const referencia = esPerimetral(pasillo)
    ? `${etiquetaZonaPerimetral(pasillo)} · ${datos.codigo}`
    : `${posicionNatural(pasillo, tramo, datos)} · ${datos.codigo}`;

  return `<header class="detalle-header">
      <h3 id="tituloDetalle">${escapeHtml(nombre)}</h3>
      <p>${escapeHtml(esPerimetral(pasillo) ? etiquetaZonaPerimetral(pasillo) : `Pasillo ${pasillo.numeroPasillo} (${zonaTienda(pasillo)})`)}</p>
      <p class="detalle-posicion">${escapeHtml(referencia)} ${datos.inicio.toFixed(1)}–${datos.fin.toFixed(1)} m</p>
    </header>
    <div class="ficha-publica">
      <p class="disponibilidad ${estado.clase}">${escapeHtml(estado.texto)}</p>
    </div>`;
};

const fijarQuiebre = async (boton) => {
  const id = Number(boton.dataset.ubicacionId);
  if (!puedeAjustar() || !Number.isInteger(id) || id <= 0) return;

  boton.disabled = true;
  try {
    const resultado = await api.ajustarStock(id, { tipo: 'fijar', cantidad_actual: 0 });
    notificar(`Stock actualizado a ${resultado.cantidadActual}`);
    refrescarStock(resultado);
    recargarBusqueda();
    const vistaAdmin = document.getElementById('vistaAdmin');
    if (vistaAdmin && !vistaAdmin.hidden) recargarAdmin();
  } catch (error) {
    notificar(error.message, 'error');
  } finally {
    boton.disabled = false;
  }
};

export const pintarDetalle = () => {
  sincronizarModo();
  if (esOperativo() && editorCentral) {
    detalle.hidden = false;
    seccionMapa?.classList.add('con-detalle');
    contenidoDetalle.innerHTML = plantillaEditorCentral();
    mantenerEnVista();
    aplicarTransformacion();
    return;
  }

  const hallazgo = encontrarTramo(state.seleccion.tramoId);
  if (!hallazgo) {
    detalle.hidden = true;
    seccionMapa?.classList.remove('con-detalle');
    mantenerEnVista();
    aplicarTransformacion();
    return;
  }

  const { pasillo, tramo } = hallazgo;
  const datos = datosTramo(tramo, pasillo);
  const stockTotal = (tramo.modulos ?? []).reduce((total, modulo) => total + stockPiso(modulo), 0);
  const perimetral = esPerimetral(pasillo);
  const encabezado = perimetral
    ? etiquetaTramoPerimetral(pasillo, Math.round(numeroDato(tramo, 'numeroMetro', 'numero_metro', 1)), datos.inicio, datos.fin)
    : `Pasillo ${pasillo.numeroPasillo} · ${datos.codigo} (${etiquetaLado(tramo.lado)})`;

  detalle.hidden = false;
  seccionMapa?.classList.add('con-detalle');

  if (!esOperativo()) {
    const producto = productoSeleccionado();
    contenidoDetalle.innerHTML = fichaPublica({ pasillo, tramo, datos, producto });
  } else {
    contenidoDetalle.innerHTML = `<header class="detalle-header">
        <h3 id="tituloDetalle">${escapeHtml(encabezado)}</h3>
        <p>${escapeHtml(pasillo.nombreSeccion)} · ${etiquetasEstado[estadoTramo(tramo)]} · Piso ${stockTotal}${perimetral ? '' : ` · ${datos.codigo} ${datos.inicio.toFixed(1)}–${datos.fin.toFixed(1)} m`}</p>
        ${puedeConfigurarMetros() ? `<div class="menu-tramo">
          <label for="metrosTramo">Metros</label>
          <input id="metrosTramo" type="number" min="0.1" max="5" step="0.1" value="${datos.metros.toFixed(1)}" data-metros-tramo="${tramo.id}" data-valor-actual="${datos.metros.toFixed(1)}" title="Cambia el valor y se guarda automáticamente">
          <span>m</span>
        </div>` : ''}
      </header>
      <div class="frontal-gondola">
        ${plantillaEstanteFrontal(tramo)}
      </div>`;
  }

  if (enfocarMetrosTramo) {
    const entrada = contenidoDetalle.querySelector('[data-metros-tramo]');
    if (entrada) {
      entrada.focus();
      entrada.select();
    }
    enfocarMetrosTramo = false;
  }

  mantenerEnVista();
  aplicarTransformacion();
};

const enfocarObjetivo = (tramoId, moduloId = null) => {
  if (!plano) return;
  let objetivo = contenedor.querySelector('[data-foco="true"]');
  if (!objetivo && moduloId != null) objetivo = contenedor.querySelector(`[data-modulo-id="${moduloId}"]`);
  if (!objetivo) objetivo = contenedor.querySelector(`[data-tramo-id="${tramoId}"]`);
  if (!objetivo) return;

  const rectPlano = plano.getBoundingClientRect();
  const rectObjetivo = objetivo.getBoundingClientRect();
  const centroX = (rectObjetivo.left + rectObjetivo.width / 2 - rectPlano.left) / zoom;
  const centroY = (rectObjetivo.top + rectObjetivo.height / 2 - rectPlano.top) / zoom;

  zoom = limitarValor(Math.max(zoom, 1.15), ZOOM_MIN, ZOOM_MAX);
  traslacionX = anchoUtil() / 2 - centroX * zoom;
  traslacionY = contenedor.clientHeight / 2 - centroY * zoom;
  interactuado = true;
  mantenerEnVista();
  aplicarTransformacion();
  objetivo.focus({ preventScroll: true });
};

export const resaltar = ({ tramoId, productoId = null }) => {
  const hallazgo = encontrarTramo(tramoId);
  if (!hallazgo) {
    notificar('No se encontró el tramo en el mapa', 'error');
    return;
  }

  const moduloId = moduloClic;
  editorCentral = null;
  state.seleccion = { pasilloId: hallazgo.pasillo.id, tramoId, productoId, moduloId };
  pintarMapa();
  pintarDetalle();
  requestAnimationFrame(() => enfocarObjetivo(tramoId, moduloId));
};

export const cargarMapa = async () => {
  const [mapa, monopallets] = await Promise.allSettled([
    api.obtenerMapa(),
    api.listarMonopallets(),
  ]);

  if (mapa.status === 'rejected') {
    contenedor.innerHTML = `<div class="plano plano-vacio"><p class="vacio">${escapeHtml(mapa.reason.message)}</p></div>`;
    prepararPlano();
    return;
  }

  state.mapa = mapa.value;
  state.monopallets = monopallets.status === 'fulfilled' ? monopallets.value : [];
  pintarMapa();
  if (state.seleccion.tramoId) pintarDetalle();
  pintarResultados();
  sanitizarResultados();
};

export const refrescarStock = (resultado) => {
  for (const pasillo of state.mapa) {
    for (const tramo of pasillo.tramos) {
      for (const modulo of tramo.modulos) {
        const item = modulo.stock.find((stock) => stock.ubicacionId === resultado.id);
        if (item) {
          item.cantidadActual = resultado.cantidadActual;
          item.stockMinimo = resultado.stockMinimo;
          item.alertaStockMinimo = resultado.alertaStockMinimo;
          if (resultado.metrosAsignados != null) item.metrosAsignados = resultado.metrosAsignados;
          if (resultado.stockBin != null) item.stockBin = resultado.stockBin;
        }
      }
    }
  }
  pintarMapa();
  pintarDetalle();
};

export const initMapa = ({ onSelect: callback } = {}) => {
  onSelect = callback ?? (() => {});

  if (resultados && typeof MutationObserver !== 'undefined') {
    observadorResultados = new MutationObserver(() => sanitizarResultados());
    sanitizarResultados();
  }

  resultados?.addEventListener('click', () => setTimeout(cerrarResultados, 0));
  resultados?.addEventListener('keydown', (evento) => {
    if (evento.key === 'Enter') setTimeout(cerrarResultados, 0);
  });
  document.addEventListener('click', (evento) => {
    const dentro = typeof Element !== 'undefined'
      && evento.target instanceof Element
      && (evento.target.closest('.buscador') || evento.target.closest('#resultados'));
    if (!dentro) cerrarResultados();
  });

  const abrirTramoMapa = (boton) => {
    enfocarMetrosTramo = Boolean(boton.closest('[data-accion="config-tramo"]'));
    moduloClic = boton.dataset.moduloId ? Number(boton.dataset.moduloId) : null;
    try {
      onSelect({ tramoId: Number(boton.dataset.tramoId), productoId: null });
    } finally {
      moduloClic = null;
    }
  };

  contenedor.addEventListener('click', (evento) => {
    if (!esOperativo()) return;
    if (ignorarClic) {
      ignorarClic = false;
      return;
    }
    const isla = evento.target.closest('[data-isla]');
    if (isla && esOperativo()) {
      abrirEditorCentral({ slot: Number(isla.dataset.isla) });
      return;
    }
    const boton = evento.target.closest('[data-tramo-id]');
    if (!boton) return;
    abrirTramoMapa(boton);
  });

  contenedor.addEventListener('keydown', (evento) => {
    if (evento.key !== 'Enter' && evento.key !== ' ') return;
    const objetivo = evento.target.closest('.mural-tramo[data-tramo-id]');
    if (!objetivo) return;
    evento.preventDefault();
    abrirTramoMapa(objetivo);
  });

  const cerrarDetalle = () => {
    editorCentral = null;
    state.seleccion = { pasilloId: null, tramoId: null, productoId: null, moduloId: null };
    detalle.hidden = true;
    seccionMapa?.classList.remove('con-detalle');
    pintarMapa();
    mantenerEnVista();
    aplicarTransformacion();
  };

  document.getElementById('btnCerrarDetalle').addEventListener('click', cerrarDetalle);

  contenidoDetalle.addEventListener('click', (evento) => {
    if (!esOperativo()) return;

    const accionCentral = evento.target.closest('[data-accion-central]');
    if (accionCentral) {
      actualizarAsignacionCentral(accionCentral.dataset.accionCentral);
      return;
    }

    const asignarCentral = evento.target.closest('[data-accion="asignar-central"][data-producto-id]');
    if (asignarCentral) {
      abrirEditorCentral({ productoId: Number(asignarCentral.dataset.productoId) });
      return;
    }

    const botonQuiebre = evento.target.closest('[data-accion="fijar-quiebre"][data-ubicacion-id]');
    if (botonQuiebre) fijarQuiebre(botonQuiebre);
  });

  contenidoDetalle.addEventListener('change', async (evento) => {
    if (!esOperativo() || !puedeConfigurarMetros()) return;

    const entradaTramo = evento.target.closest('[data-metros-tramo]');
    if (entradaTramo) {
      const tramoId = Number(entradaTramo.dataset.metrosTramo);
      const valor = Number(entradaTramo.value);
      if (!Number.isFinite(valor) || valor < 0.1 || valor > 5) {
        notificar('Ingresa un valor entre 0.1 y 5.0 m', 'error');
        entradaTramo.value = entradaTramo.dataset.valorActual ?? entradaTramo.value;
        return;
      }
      const metros = Math.round(valor * 10) / 10;
      entradaTramo.disabled = true;
      try {
        await api.actualizarMetrosTramo(tramoId, metros);
        for (const pasillo of state.mapa) {
          for (const tramo of pasillo.tramos ?? []) {
            if (Number(tramo.id) === tramoId) tramo.metros = metros;
          }
        }
        notificar(`Tramo actualizado a ${metros.toFixed(1)} m`);
        pintarMapa();
        pintarDetalle();
      } catch (error) {
        notificar(error.message, 'error');
        entradaTramo.value = entradaTramo.dataset.valorActual ?? entradaTramo.value;
      } finally {
        entradaTramo.disabled = false;
      }
      return;
    }

    const selector = evento.target.closest('[data-metros-producto]');
    if (!selector) return;

    const productoId = Number(selector.dataset.metrosProducto);
    const metros = Number(selector.value);
    if (!METROS_REPISA.includes(metros)) return;

    selector.disabled = true;
    try {
      await api.actualizarMetrosProducto(productoId, metros);
      const item = actualizarMetrosEnEstado(productoId, metros);
      const tarjeta = selector.closest('.producto-repisa');
      if (tarjeta) {
        tarjeta.dataset.metros = String(metros);
        tarjeta.style.flex = `${metros} 1 0`;
        const etiqueta = tarjeta.querySelector('.producto-sku');
        if (etiqueta) etiqueta.textContent = `${item?.sku ? `${item.sku} · ` : ''}${metros.toFixed(1)} m`;
        tarjeta.classList.add('metros-guardados');
        setTimeout(() => tarjeta.classList.remove('metros-guardados'), 900);
      }
      notificar(`Metros actualizados a ${metros.toFixed(1)} m`);
    } catch (error) {
      notificar(error.message, 'error');
    } finally {
      selector.disabled = false;
    }
  });

  let productoArrastrado = null;

  contenidoDetalle.addEventListener('dragstart', (evento) => {
    if (!esOperativo()) return;
    if (evento.target.closest('.selector-metros')) return;
    const tarjeta = evento.target.closest('.producto-repisa[data-ubicacion-id]');
    if (!tarjeta) return;
    productoArrastrado = Number(tarjeta.dataset.ubicacionId);
    if (evento.dataTransfer) {
      evento.dataTransfer.effectAllowed = 'move';
      evento.dataTransfer.setData('text/plain', String(productoArrastrado));
    }
    tarjeta.classList.add('arrastrando-producto');
  });

  contenidoDetalle.addEventListener('dragover', (evento) => {
    if (!esOperativo() || productoArrastrado == null) return;
    const zona = evento.target.closest('.repisa[data-nivel]');
    if (!zona) return;
    evento.preventDefault();
    if (evento.dataTransfer) evento.dataTransfer.dropEffect = 'move';
    zona.classList.add('repisa-destino');
  });

  contenidoDetalle.addEventListener('dragleave', (evento) => {
    const zona = evento.target.closest('.repisa[data-nivel]');
    if (zona && !zona.contains(evento.relatedTarget)) zona.classList.remove('repisa-destino');
  });

  contenidoDetalle.addEventListener('drop', (evento) => {
    const zona = evento.target.closest('.repisa[data-nivel]');
    if (!zona || productoArrastrado == null) return;
    evento.preventDefault();
    const ubicacionId = productoArrastrado;
    const nivel = Number(zona.dataset.nivel);
    productoArrastrado = null;
    contenidoDetalle.querySelectorAll('.repisa-destino, .arrastrando-producto')
      .forEach((nodo) => nodo.classList.remove('repisa-destino', 'arrastrando-producto'));
    moverProductoEntreRepisas(ubicacionId, nivel);
  });

  contenidoDetalle.addEventListener('dragend', () => {
    productoArrastrado = null;
    contenidoDetalle.querySelectorAll('.repisa-destino, .arrastrando-producto')
      .forEach((nodo) => nodo.classList.remove('repisa-destino', 'arrastrando-producto'));
  });

  document.getElementById('btnZoomIn').addEventListener('click', () => {
    zoomEn(1.25, anchoUtil() / 2, contenedor.clientHeight / 2);
  });

  document.getElementById('btnZoomOut').addEventListener('click', () => {
    zoomEn(0.8, anchoUtil() / 2, contenedor.clientHeight / 2);
  });

  document.getElementById('btnCentrar').addEventListener('click', () => {
    interactuado = false;
    ajustarMapa();
  });

  contenedor.addEventListener('wheel', (evento) => {
    evento.preventDefault();
    const rect = contenedor.getBoundingClientRect();
    zoomEn(Math.exp(-evento.deltaY * 0.0015), evento.clientX - rect.left, evento.clientY - rect.top);
  }, { passive: false });

  contenedor.addEventListener('keydown', (evento) => {
    const centroX = anchoUtil() / 2;
    const centroY = contenedor.clientHeight / 2;
    if (evento.key === '+' || evento.key === '=') zoomEn(1.2, centroX, centroY);
    if (evento.key === '-') zoomEn(0.83, centroX, centroY);
    if (evento.key === '0') ajustarMapa();
  });

  const punteros = new Map();
  let ultimoPunto = null;
  let distanciaPizca = 0;
  let arrastrando = false;

  contenedor.addEventListener('pointerdown', (evento) => {
    if (evento.pointerType === 'mouse' && evento.button !== 0) return;
    punteros.set(evento.pointerId, { x: evento.clientX, y: evento.clientY });
    contenedor.classList.add('presionando');

    if (punteros.size === 1) {
      ultimoPunto = { x: evento.clientX, y: evento.clientY };
      arrastrando = false;
    } else if (punteros.size === 2) {
      const [uno, dos] = [...punteros.values()];
      distanciaPizca = Math.hypot(uno.x - dos.x, uno.y - dos.y);
      arrastrando = true;
      ignorarClic = true;
    }
  });

  window.addEventListener('pointermove', (evento) => {
    if (!punteros.has(evento.pointerId)) return;
    punteros.set(evento.pointerId, { x: evento.clientX, y: evento.clientY });

    if (punteros.size >= 2) {
      const [uno, dos] = [...punteros.values()];
      const distancia = Math.hypot(uno.x - dos.x, uno.y - dos.y);
      if (distanciaPizca > 0) {
        const rect = contenedor.getBoundingClientRect();
        zoomEn(
          distancia / distanciaPizca,
          (uno.x + dos.x) / 2 - rect.left,
          (uno.y + dos.y) / 2 - rect.top,
        );
      }
      distanciaPizca = distancia;
      return;
    }

    if (!ultimoPunto) {
      ultimoPunto = { x: evento.clientX, y: evento.clientY };
      return;
    }

    const dx = evento.clientX - ultimoPunto.x;
    const dy = evento.clientY - ultimoPunto.y;
    if (Math.hypot(dx, dy) > 2) arrastrando = true;

    if (arrastrando) {
      traslacionX += dx;
      traslacionY += dy;
      interactuado = true;
      mantenerEnVista();
      aplicarTransformacion();
      contenedor.classList.add('arrastrando');
    }

    ultimoPunto = { x: evento.clientX, y: evento.clientY };
  });

  const finalizarPuntero = (evento) => {
    if (!punteros.delete(evento.pointerId)) return;
    if (punteros.size < 2) distanciaPizca = 0;

    if (punteros.size === 1) {
      const [restante] = [...punteros.values()];
      ultimoPunto = { ...restante };
      return;
    }

    if (punteros.size === 0) {
      if (arrastrando) {
        ignorarClic = true;
        window.setTimeout(() => { ignorarClic = false; }, 150);
      }
      arrastrando = false;
      ultimoPunto = null;
      contenedor.classList.remove('arrastrando', 'presionando');
    }
  };

  window.addEventListener('pointerup', finalizarPuntero);
  window.addEventListener('pointercancel', finalizarPuntero);

  window.addEventListener('resize', () => {
    if (!ajustado) return;
    if (!interactuado) ajustarMapa();
    else {
      mantenerEnVista();
      aplicarTransformacion();
    }
  });
};

export const repintarDetalle = pintarDetalle;
