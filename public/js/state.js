export const state = {
  user: null,
  mapa: [],
  monopallets: [],
  resultados: [],
  seleccion: { pasilloId: null, tramoId: null, productoId: null },
};

export const rolNormalizado = () => String(state.user?.rol ?? '').trim().toLowerCase();
const esRol = (...roles) => roles.includes(rolNormalizado());

export const esAdmin = () => esRol('admin', 'administrador');
export const esSupervisor = () => esRol('supervisor');
export const puedeAjustar = () => esRol('admin', 'administrador', 'reponedor');
export const puedeConfigurarMetros = () => esRol('supervisor', 'admin', 'administrador');
