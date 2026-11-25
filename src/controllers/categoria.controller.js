import * as service from '../services/categoria.service.js';
import { parseId, parseString } from '../utils/validation.js';

const parseCategoria = (body) => ({
  nombre: parseString(body?.nombre_categoria ?? body?.nombre, 'nombre_categoria', 80),
});

export const listar = async (_req, res) => res.json(await service.listar());

export const crear = async (req, res) => res.status(201).json(
  await service.crear(parseCategoria(req.body).nombre),
);

export const actualizar = async (req, res) => res.json(
  await service.actualizar(parseId(req.params.id), parseCategoria(req.body).nombre),
);

export const eliminar = async (req, res) => {
  await service.eliminar(parseId(req.params.id));
  res.status(204).send();
};
