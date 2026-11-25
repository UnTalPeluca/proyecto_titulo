import { initAdmin, mostrarAdmin, recargar as recargarAdmin } from './admin.js';
import { initAuth, restaurarSesion } from './auth.js';
import { cargarMapa, initMapa, pintarMapa, refrescarStock, repintarDetalle, resaltar } from './mapa.js';
import { initSearch, pintarResultados, recargar as recargarBusqueda } from './search.js';
import { initStock } from './stock.js';
import { esAdmin, esSupervisor, state } from './state.js';

const vistaInicio = document.getElementById('vistaInicio');
const vistaAdmin = document.getElementById('vistaAdmin');

const sincronizarPermisos = () => {
  if (!esAdmin() && !esSupervisor()) {
    mostrarAdmin(false);
    vistaInicio.hidden = false;
  }
};

const seleccionar = ({ tramoId, productoId }) => resaltar({ tramoId, productoId });

state.user = restaurarSesion();

initAuth({
  onChange: () => {
    sincronizarPermisos();
    repintarDetalle();
    pintarMapa();
    pintarResultados();
  },
});

initStock({
  onAdjusted: (resultado) => {
    refrescarStock(resultado);
    recargarBusqueda();
    if (!vistaAdmin.hidden) recargarAdmin();
  },
});

initMapa({ onSelect: seleccionar });
initSearch({ onSelect: seleccionar });
initAdmin({
  onChanged: () => {
    cargarMapa();
    recargarBusqueda();
  },
});

document.getElementById('sesion').addEventListener('click', (evento) => {
  const boton = evento.target.closest('#btnPanel');
  if (!boton) return;

  const abrirPanel = vistaAdmin.hidden;
  vistaInicio.hidden = !abrirPanel;
  mostrarAdmin(abrirPanel);
  boton.classList.toggle('activo', abrirPanel);
  boton.setAttribute('aria-label', abrirPanel ? 'Volver al plano' : 'Panel operativo');
  boton.setAttribute('title', abrirPanel ? 'Volver al plano' : 'Panel operativo');
});

sincronizarPermisos();
await cargarMapa();
