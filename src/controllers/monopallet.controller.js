import * as service from '../services/monopallet.service.js';

export const listar = async (_req, res) => {
  res.json(await service.listar());
};

export const obtener = async (req, res) => {
  res.json(await service.obtener(req.params.bloque));
};

export const guardar = async (req, res) => {
  const { bloque, productoId, motivo } = req.body ?? {};
  res.json(await service.guardar({ bloque: bloque ?? req.params.bloque, productoId, motivo }));
};

export const eliminar = async (req, res) => {
  await service.eliminar(req.params.bloque);
  res.status(204).send();
};
