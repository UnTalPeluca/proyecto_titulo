import * as service from '../services/tramo.service.js';
import { httpError } from '../utils/httpError.js';
import { parseId } from '../utils/validation.js';

const parseMetros = (body) => {
  const metros = Number(body?.metros);
  const redondeado = Math.round(metros * 10) / 10;
  if (!Number.isFinite(metros) || metros < 0.1 || metros > 5 || redondeado !== metros) {
    throw httpError(400, 'metros debe estar entre 0.1 y 5.0 con un decimal');
  }
  return redondeado;
};

export const actualizarMetros = async (req, res) => res.json(
  await service.actualizarMetros(parseId(req.params.id), parseMetros(req.body)),
);
