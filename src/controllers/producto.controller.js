import * as service from '../services/producto.service.js';
import { httpError } from '../utils/httpError.js';
import {
  parseId,
  parseNonNegativeInteger,
  parsePositiveInteger,
  parsePrice,
  parseString,
} from '../utils/validation.js';

const texto = (query, key) => (typeof query[key] === 'string' && query[key].trim() ? query[key].trim() : undefined);

const parseFiltros = (query) => {
  const limite = query.limit === undefined ? 50 : parsePositiveInteger(query.limit, 'limit');
  return {
    q: texto(query, 'q'),
    nombre: texto(query, 'nombre'),
    sku: texto(query, 'sku'),
    categoriaId: query.categoria_id === undefined ? undefined : parseId(query.categoria_id, 'categoria_id'),
    limit: Math.min(limite, 200),
    offset: query.offset === undefined ? 0 : parseNonNegativeInteger(query.offset, 'offset'),
  };
};

const parseProducto = (body) => ({
  sku: parseString(body?.sku, 'sku', 40),
  nombre: parseString(body?.nombre, 'nombre', 150),
  precio: parsePrice(body?.precio),
  categoriaId: parseId(body?.categoria_id, 'categoria_id'),
});

const parseMetros = (body) => {
  const metros = Number(body?.metros_asignados ?? body?.metrosAsignados);
  if (![0.5, 1, 1.5, 2].includes(metros)) {
    throw httpError(400, 'metros_asignados debe ser 0.5, 1.0, 1.5 o 2.0');
  }
  return metros;
};

const parseUbicacion = (body, parcial) => {
  const datos = {};
  if (!parcial || body?.modulo_id !== undefined) datos.moduloId = parseId(body.modulo_id, 'modulo_id');
  if (!parcial || body?.cantidad_actual !== undefined) {
    datos.cantidadActual = parseNonNegativeInteger(body.cantidad_actual, 'cantidad_actual');
  }
  if (!parcial || body?.stock_minimo !== undefined) {
    datos.stockMinimo = parseNonNegativeInteger(body.stock_minimo, 'stock_minimo');
  }
  if (!Object.keys(datos).length) throw httpError(400, 'Debe enviar al menos un campo para actualizar');
  return datos;
};

export const listar = async (req, res) => res.json(await service.buscar(parseFiltros(req.query)));

export const obtener = async (req, res) => res.json(await service.obtener(parseId(req.params.id)));

export const crear = async (req, res) => res.status(201).json(await service.crear(parseProducto(req.body)));

export const actualizar = async (req, res) => res.json(
  await service.actualizar(parseId(req.params.id), parseProducto(req.body)),
);

export const actualizarMetros = async (req, res) => res.json(
  await service.actualizarMetros(parseId(req.params.id), parseMetros(req.body)),
);

export const eliminar = async (req, res) => {
  await service.eliminar(parseId(req.params.id));
  res.status(204).send();
};

export const crearUbicacion = async (req, res) => res.status(201).json(
  await service.crearUbicacion(parseId(req.params.id), parseUbicacion(req.body, false)),
);

export const actualizarUbicacion = async (req, res) => res.json(
  await service.actualizarUbicacion(
    parseId(req.params.id),
    parseId(req.params.ubicacionId, 'ubicacion_id'),
    parseUbicacion(req.body, true),
  ),
);

export const eliminarUbicacion = async (req, res) => {
  await service.eliminarUbicacion(parseId(req.params.id), parseId(req.params.ubicacionId, 'ubicacion_id'));
  res.status(204).send();
};
