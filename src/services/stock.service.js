import { pool } from '../config/db.js';
import * as stockModel from '../models/stock.model.js';
import { httpError } from '../utils/httpError.js';

const calcularNuevaCantidad = (payload, cantidadActual) => {
  if (payload.ajuste !== undefined) return cantidadActual + payload.ajuste;
  if (payload.tipo === 'fijar') return payload.cantidadActual;
  if (payload.tipo === 'reposicion') return cantidadActual + payload.cantidad;
  if (payload.tipo === 'descuento') return cantidadActual - payload.cantidad;
  throw httpError(400, 'Modo de ajuste de stock no válido');
};

export async function ajustarStock(id, payload) {
  const connection = await pool.getConnection();
  let confirmada = false;

  try {
    await connection.beginTransaction();
    const actual = await stockModel.findForUpdate(connection, id);
    if (!actual) throw httpError(404, 'Ubicación de stock no encontrada');

    const nuevaCantidad = calcularNuevaCantidad(payload, actual.cantidad_actual);
    if (!Number.isInteger(nuevaCantidad)) {
      throw httpError(400, 'El ajuste debe dar como resultado una cantidad entera');
    }
    if (nuevaCantidad < 0) {
      throw httpError(400, 'El stock no puede ser menor a 0');
    }
    if (nuevaCantidad > actual.capacidad_max) {
      throw httpError(400, `El stock no puede superar la capacidad máxima del módulo (${actual.capacidad_max})`);
    }

    await stockModel.updateCantidad(connection, id, nuevaCantidad);
    await connection.commit();
    confirmada = true;

    return {
      id: actual.id,
      producto: { id: actual.producto_id, sku: actual.sku, nombre: actual.producto_nombre },
      modulo: {
        id: actual.modulo_id,
        nivelAltura: actual.nivel_altura,
        capacidadMax: actual.capacidad_max,
      },
      tramo: { numeroMetro: actual.numero_metro, lado: actual.lado },
      pasillo: { numeroPasillo: actual.numero_pasillo, nombreSeccion: actual.nombre_seccion },
      cantidadAnterior: actual.cantidad_actual,
      cantidadActual: nuevaCantidad,
      stockMinimo: actual.stock_minimo,
      alertaStockMinimo: nuevaCantidad <= actual.stock_minimo,
    };
  } catch (error) {
    if (!confirmada) {
      try {
        await connection.rollback();
      } catch {}
    }
    throw error;
  } finally {
    connection.release();
  }
}
