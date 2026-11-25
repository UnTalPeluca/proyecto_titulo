import * as service from '../services/pasillo.service.js';
import { parseId, parsePositiveInteger, parseString } from '../utils/validation.js';

const parsePasillo = (body) => ({
  numeroPasillo: parsePositiveInteger(body?.numero_pasillo ?? body?.numeroPasillo, 'numero_pasillo'),
  nombreSeccion: parseString(
    body?.zona_tienda ?? body?.zonaTienda ?? body?.nombre_seccion,
    'zona_tienda',
    100,
  ),
  filaGrid: parsePositiveInteger(body?.fila_grid ?? body?.filaGrid, 'fila_grid'),
  colGrid: parsePositiveInteger(body?.col_grid ?? body?.colGrid, 'col_grid'),
});

export const listar = async (_req, res) => res.json(await service.listar());

export const crear = async (req, res) => res.status(201).json(
  await service.crear(parsePasillo(req.body)),
);

export const actualizar = async (req, res) => res.json(
  await service.actualizar(parseId(req.params.id), parsePasillo(req.body)),
);

export const eliminar = async (req, res) => {
  await service.eliminar(parseId(req.params.id));
  res.status(204).send();
};
