import { httpError } from '../utils/httpError.js';
import * as pasillos from '../models/pasillo.model.js';

const mapear = (fila) => ({
  id: fila.id,
  numeroPasillo: fila.numero_pasillo,
  nombreSeccion: fila.nombre_seccion,
  zonaTienda: fila.nombre_seccion,
  filaGrid: fila.fila_grid,
  colGrid: fila.col_grid,
});

const validarRangos = ({ numeroPasillo, filaGrid, colGrid }) => {
  if (numeroPasillo > 255) throw httpError(400, 'numero_pasillo no puede superar 255');
  if (filaGrid > 255) throw httpError(400, 'fila_grid no puede superar 255');
  if (colGrid > 255) throw httpError(400, 'col_grid no puede superar 255');
};

const validarUnicos = async (datos, idActual = null) => {
  if (await pasillos.findByNumero(datos.numeroPasillo, idActual)) {
    throw httpError(409, 'Ya existe un pasillo con ese número');
  }
  if (await pasillos.findByGrid(datos.filaGrid, datos.colGrid, idActual)) {
    throw httpError(409, 'Ya existe un pasillo en esas coordenadas de grid');
  }
};

export const listar = async () => (await pasillos.findAll()).map(mapear);

export const crear = async (datos) => {
  validarRangos(datos);
  await validarUnicos(datos);
  return mapear(await pasillos.create(datos));
};

export const actualizar = async (id, datos) => {
  if (!(await pasillos.findById(id))) throw httpError(404, 'Pasillo no encontrado');
  validarRangos(datos);
  await validarUnicos(datos, id);
  return mapear(await pasillos.update(id, datos));
};

export const eliminar = async (id) => {
  if (!(await pasillos.findById(id))) throw httpError(404, 'Pasillo no encontrado');
  const tramos = await pasillos.contarTramos(id);
  if (tramos > 0) {
    throw httpError(409, `No se puede eliminar: el pasillo tiene ${tramos} tramo(s) asociado(s)`);
  }
  const productos = await pasillos.contarProductos(id);
  if (productos > 0) {
    throw httpError(409, `No se puede eliminar: el pasillo tiene ${productos} producto(s) asociado(s)`);
  }
  await pasillos.remove(id);
};
