import * as mapaModel from '../models/mapa.model.js';

export async function obtenerMapa() {
  const filas = await mapaModel.findMapa();
  const pasillos = new Map();

  for (const fila of filas) {
    if (!pasillos.has(fila.pasillo_id)) {
      pasillos.set(fila.pasillo_id, {
        id: fila.pasillo_id,
        numeroPasillo: fila.numero_pasillo,
        nombreSeccion: fila.nombre_seccion,
        filaGrid: fila.fila_grid,
        colGrid: fila.col_grid,
        tramos: new Map(),
      });
    }
    if (fila.tramo_id == null) continue;

    const pasillo = pasillos.get(fila.pasillo_id);
    if (!pasillo.tramos.has(fila.tramo_id)) {
      pasillo.tramos.set(fila.tramo_id, {
        id: fila.tramo_id,
        numeroMetro: fila.numero_metro,
        lado: fila.lado,
        metros: fila.tramo_metros == null ? null : Number(fila.tramo_metros),
        modulos: new Map(),
      });
    }
    if (fila.modulo_id == null) continue;

    const tramo = pasillo.tramos.get(fila.tramo_id);
    if (!tramo.modulos.has(fila.modulo_id)) {
      tramo.modulos.set(fila.modulo_id, {
        id: fila.modulo_id,
        nivelAltura: fila.nivel_altura,
        capacidadMax: fila.capacidad_max,
        stock: [],
      });
    }
    if (fila.ubicacion_id == null) continue;

    tramo.modulos.get(fila.modulo_id).stock.push({
      ubicacionId: fila.ubicacion_id,
      productoId: fila.producto_id,
      sku: fila.sku,
      nombre: fila.producto_nombre,
      metrosAsignados: fila.metros_asignados == null ? 1 : Number(fila.metros_asignados),
      cantidadActual: fila.cantidad_actual,
      stockMinimo: fila.stock_minimo,
      alertaStockMinimo: Boolean(fila.alerta_stock_minimo),
    });
  }

  return [...pasillos.values()].map((pasillo) => ({
    ...pasillo,
    tramos: [...pasillo.tramos.values()].map((tramo) => ({
      ...tramo,
      modulos: [...tramo.modulos.values()],
    })),
  }));
}
