import * as productos from '../models/producto.model.js';
import * as ubicaciones from '../models/ubicacion.model.js';
import { httpError } from '../utils/httpError.js';

export const mapProducto = (row) => ({
  id: row.id,
  sku: row.sku,
  nombre: row.nombre,
  precio: Number(row.precio),
  metrosAsignados: Number(row.metros_asignados),
  categoria: { id: row.categoria_id, nombre: row.categoria_nombre },
});

export const mapUbicacion = (row) => ({
  id: row.id,
  productoId: row.producto_id,
  cantidadActual: row.cantidad_actual,
  stockMinimo: row.stock_minimo,
  alertaStockMinimo: Boolean(row.alerta_stock_minimo),
  modulo: {
    id: row.modulo_id,
    nivelAltura: row.nivel_altura,
    capacidadMax: row.capacidad_max,
  },
  tramo: {
    id: row.tramo_id,
    numeroMetro: row.numero_metro,
    lado: row.lado,
    metros: row.tramo_metros == null ? null : Number(row.tramo_metros),
  },
  pasillo: {
    id: row.pasillo_id,
    numeroPasillo: row.numero_pasillo,
    nombreSeccion: row.nombre_seccion,
    filaGrid: row.fila_grid,
    colGrid: row.col_grid,
  },
});

const conUbicaciones = async (producto) => {
  const filas = await ubicaciones.findByProductoId(producto.id);
  return { ...mapProducto(producto), ubicaciones: filas.map(mapUbicacion) };
};

export async function buscar(filtros) {
  const filas = await productos.findAll(filtros);
  const ids = filas.map((fila) => fila.id);
  const ubicacionesPorProducto = new Map();

  for (const fila of await ubicaciones.findByProductoIds(ids)) {
    if (!ubicacionesPorProducto.has(fila.producto_id)) {
      ubicacionesPorProducto.set(fila.producto_id, []);
    }
    ubicacionesPorProducto.get(fila.producto_id).push(mapUbicacion(fila));
  }

  return filas.map((fila) => ({
    ...mapProducto(fila),
    ubicaciones: ubicacionesPorProducto.get(fila.id) ?? [],
  }));
}

export async function obtener(id) {
  const producto = await productos.findById(id);
  if (!producto) throw httpError(404, 'Producto no encontrado');
  return conUbicaciones(producto);
}

export async function crear(data) {
  const categoria = await productos.findCategoriaById(data.categoriaId);
  if (!categoria) throw httpError(400, 'La categoría indicada no existe');
  return mapProducto(await productos.create(data));
}

export async function actualizar(id, data) {
  if (!(await productos.findById(id))) throw httpError(404, 'Producto no encontrado');
  const categoria = await productos.findCategoriaById(data.categoriaId);
  if (!categoria) throw httpError(400, 'La categoría indicada no existe');
  return mapProducto(await productos.update(id, data));
}

export async function actualizarMetros(id, metrosAsignados) {
  if (!(await productos.findById(id))) throw httpError(404, 'Producto no encontrado');
  await productos.updateMetros(id, metrosAsignados);
  return { id, metrosAsignados };
}

export async function eliminar(id) {
  if (!(await productos.remove(id))) throw httpError(404, 'Producto no encontrado');
}

const validarModulo = async (moduloId, cantidad) => {
  const modulo = await productos.findModuloById(moduloId);
  if (!modulo) throw httpError(400, 'El módulo indicado no existe');
  if (cantidad > modulo.capacidad_max) {
    throw httpError(400, `La cantidad supera la capacidad máxima del módulo (${modulo.capacidad_max})`);
  }
  return modulo;
};

export async function crearUbicacion(productoId, data) {
  if (!(await productos.findById(productoId))) throw httpError(404, 'Producto no encontrado');
  await validarModulo(data.moduloId, data.cantidadActual);
  return mapUbicacion(await ubicaciones.create(productoId, data));
}

export async function actualizarUbicacion(productoId, ubicacionId, data) {
  const actual = await ubicaciones.findByProductoId(productoId, ubicacionId);
  if (!actual) throw httpError(404, 'Ubicación no encontrada para ese producto');

  const valores = {
    moduloId: data.moduloId ?? actual.modulo_id,
    cantidadActual: data.cantidadActual ?? actual.cantidad_actual,
    stockMinimo: data.stockMinimo ?? actual.stock_minimo,
  };
  await validarModulo(valores.moduloId, valores.cantidadActual);
  return mapUbicacion(await ubicaciones.update(ubicacionId, valores));
}

export async function eliminarUbicacion(productoId, ubicacionId) {
  if (!(await ubicaciones.findByProductoId(productoId, ubicacionId))) {
    throw httpError(404, 'Ubicación no encontrada para ese producto');
  }
  await ubicaciones.remove(ubicacionId);
}
