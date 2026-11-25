import { httpError } from '../utils/httpError.js';
import * as categorias from '../models/categoria.model.js';

const mapear = (fila) => ({ id: fila.id, nombre: fila.nombre });

const validarNombre = async (nombre, idActual = null) => {
  if (await categorias.findByNombre(nombre, idActual)) {
    throw httpError(409, 'Ya existe una categoría con ese nombre');
  }
};

export const listar = async () => (await categorias.findAll()).map(mapear);

export const crear = async (nombre) => {
  await validarNombre(nombre);
  return mapear(await categorias.create(nombre));
};

export const actualizar = async (id, nombre) => {
  if (!(await categorias.findById(id))) throw httpError(404, 'Categoría no encontrada');
  await validarNombre(nombre, id);
  return mapear(await categorias.update(id, nombre));
};

export const eliminar = async (id) => {
  if (!(await categorias.findById(id))) throw httpError(404, 'Categoría no encontrada');
  const total = await categorias.contarProductos(id);
  if (total > 0) {
    throw httpError(409, `No se puede eliminar: la categoría tiene ${total} producto(s) asociado(s)`);
  }
  await categorias.remove(id);
};
