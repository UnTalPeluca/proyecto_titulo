import { httpError } from '../utils/httpError.js';
import * as tramos from '../models/tramo.model.js';

export async function actualizarMetros(id, metros) {
  if (!(await tramos.findById(id))) throw httpError(404, 'Tramo no encontrado');
  await tramos.updateMetros(id, metros);
  return { id, metros };
}
