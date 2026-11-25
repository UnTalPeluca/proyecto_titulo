import * as service from '../services/mapa.service.js';

export const obtenerMapa = async (req, res) => res.json(await service.obtenerMapa());
