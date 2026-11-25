import * as modelo from '../models/monopallet.model.js';
import { httpError } from '../utils/httpError.js';
import { parseId, parseInteger, parseString } from '../utils/validation.js';

const mapear = (fila) => ({
  id: fila.id,
  bloque: fila.bloque,
  productoId: fila.producto_id,
  productoSku: fila.productoSku,
  productoNombre: fila.productoNombre,
  motivo: fila.motivo,
});

const validarBloque = (valor) => {
  const bloque = parseInteger(valor, 'bloque');
  if (bloque < 1 || bloque > 4) throw httpError(400, 'El bloque debe estar entre 1 y 4');
  return bloque;
};

export const listar = async () => (await modelo.listar()).map(mapear);

export const obtener = async (bloque) => {
  const fila = await modelo.obtenerPorBloque(validarBloque(bloque));
  if (!fila) throw httpError(404, 'El bloque está libre');
  return mapear(fila);
};

export const guardar = async ({ bloque, productoId, motivo }) => {
  const bloqueValido = validarBloque(bloque);
  const productoValido = parseId(productoId, 'productoId');
  const motivoValido = parseString(motivo, 'motivo', 100);

  if (!await modelo.productoExiste(productoValido)) {
    throw httpError(404, 'Producto no encontrado');
  }

  await modelo.guardar({ bloque: bloqueValido, productoId: productoValido, motivo: motivoValido });
  return obtener(bloqueValido);
};

export const eliminar = async (bloque) => {
  const bloqueValido = validarBloque(bloque);
  return { bloque: bloqueValido, eliminado: await modelo.eliminar(bloqueValido) };
};
