import * as service from '../services/stock.service.js';
import { httpError } from '../utils/httpError.js';
import {
  parseId,
  parseInteger,
  parseNonNegativeInteger,
  parsePositiveInteger,
} from '../utils/validation.js';

const parseAjuste = (body) => {
  if (!body || typeof body !== 'object') throw httpError(400, 'Cuerpo de la petición inválido');

  if (body.ajuste !== undefined) {
    if (body.tipo !== undefined || body.cantidad !== undefined || body.cantidad_actual !== undefined) {
      throw httpError(400, 'No se puede combinar "ajuste" con otros modos');
    }
    return { ajuste: parseInteger(body.ajuste, 'ajuste') };
  }

  if (body.tipo === 'reposicion' || body.tipo === 'descuento') {
    if (body.cantidad_actual !== undefined) {
      throw httpError(400, 'Use "cantidad" con el modo indicado');
    }
    return { tipo: body.tipo, cantidad: parsePositiveInteger(body.cantidad, 'cantidad') };
  }

  if (body.tipo === 'fijar') {
    if (body.cantidad !== undefined) {
      throw httpError(400, 'Use "cantidad_actual" con el modo indicado');
    }
    return { tipo: 'fijar', cantidadActual: parseNonNegativeInteger(body.cantidad_actual, 'cantidad_actual') };
  }

  throw httpError(400, 'Envíe "ajuste" o "tipo" junto con "cantidad"');
};

export const patchStock = async (req, res) => {
  res.json(await service.ajustarStock(parseId(req.params.id), parseAjuste(req.body)));
};
