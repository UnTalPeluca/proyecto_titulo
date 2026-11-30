import { api } from './api.js';
import { state } from './state.js';
import { dinero, escapeHtml, etiquetaPasillo, notificar } from './utils.js';

const vista = document.getElementById('vistaAdmin');
const formProducto = document.getElementById('formProducto');
const listaProductos = document.getElementById('listaAdmin');
const formUbicacion = document.getElementById('formUbicacion');
const selectorUbicaciones = document.getElementById('selProductoUbicaciones');
const listaUbicaciones = document.getElementById('listaUbicacionesAdmin');
const botonGuardar = document.getElementById('btnGuardarProducto');
const botonCancelar = document.getElementById('btnCancelarEdicion');
const tituloFormulario = document.getElementById('tituloFormProducto');
const formCategoria = document.getElementById('formCategoria');
const listaCategorias = document.getElementById('listaCategorias');
const botonGuardarCategoria = document.getElementById('btnGuardarCategoria');
const botonCancelarCategoria = document.getElementById('btnCancelarCategoria');
const formPasillo = document.getElementById('formPasillo');
const listaPasillos = document.getElementById('listaPasillos');
const botonGuardarPasillo = document.getElementById('btnGuardarPasillo');
const botonCancelarPasillo = document.getElementById('btnCancelarPasillo');

let productos = [];
let categorias = [];
let pasillos = [];
let editandoId = null;
let editandoCategoriaId = null;
let editandoPasilloId = null;
let productoUbicacionesId = null;
let onChange = () => {};

const opcionesModulo = (seleccionado) => state.mapa
  .flatMap((pasillo) => pasillo.tramos.flatMap((tramo) => tramo.modulos.map((modulo) => (
    `<option value="${modulo.id}"${modulo.id === seleccionado ? ' selected' : ''}>${escapeHtml(etiquetaPasillo(pasillo))} · M${tramo.numeroMetro} ${tramo.lado} · Mód.${modulo.id} N${modulo.nivelAltura}</option>`
  ))))
  .join('');

const opcionesProducto = (seleccionado) => productos.map((producto) => (
  `<option value="${producto.id}"${producto.id === seleccionado ? ' selected' : ''}>${escapeHtml(producto.nombre)}</option>`
)).join('');

const pintarProductos = () => {
  listaProductos.innerHTML = productos.length ? productos.map((producto) => `<div class="fila-admin">
    <div><strong>${escapeHtml(producto.nombre)}</strong><span class="sku">${escapeHtml(producto.sku)} · ${dinero(producto.precio)} · ${escapeHtml(producto.categoria.nombre)}</span></div>
    <div class="fila-admin-acciones">
      <button type="button" class="btn btn-suave" data-editar="${producto.id}">Editar</button>
      <button type="button" class="btn btn-peligro" data-eliminar="${producto.id}">Eliminar</button>
    </div>
  </div>`).join('') : '<p class="vacio">Sin productos cargados.</p>';
};

const pintarCategorias = () => {
  const seleccionActual = formProducto.elements.categoria_id.value;
  formProducto.elements.categoria_id.innerHTML = categorias.length
    ? categorias.map((categoria) => `<option value="${categoria.id}">${escapeHtml(categoria.nombre)}</option>`).join('')
    : '<option value="" disabled>Sin categorías disponibles</option>';
  if (categorias.some((categoria) => String(categoria.id) === seleccionActual)) {
    formProducto.elements.categoria_id.value = seleccionActual;
  }

  listaCategorias.innerHTML = categorias.length ? categorias.map((categoria) => `<div class="fila-admin" data-categoria="${categoria.id}">
    <div><strong>${escapeHtml(categoria.nombre)}</strong></div>
    <div class="fila-admin-acciones">
      <button type="button" class="btn btn-suave" data-editar-categoria="${categoria.id}">Editar</button>
      <button type="button" class="btn btn-peligro" data-eliminar-categoria="${categoria.id}">Eliminar</button>
    </div>
  </div>`).join('') : '<p class="vacio">Sin categorías cargadas.</p>';
};

const pintarPasillos = () => {
  listaPasillos.innerHTML = pasillos.length ? pasillos.map((pasillo) => `<div class="fila-admin" data-pasillo="${pasillo.id}">
    <div><strong>${escapeHtml(etiquetaPasillo(pasillo))} · ${escapeHtml(pasillo.nombreSeccion)}</strong><span class="sku">Grid ${pasillo.filaGrid}/${pasillo.colGrid}</span></div>
    <div class="fila-admin-acciones">
      <button type="button" class="btn btn-suave" data-editar-pasillo="${pasillo.id}">Editar</button>
      <button type="button" class="btn btn-peligro" data-eliminar-pasillo="${pasillo.id}">Eliminar</button>
    </div>
  </div>`).join('') : '<p class="vacio">Sin pasillos cargados.</p>';
};

const pintarUbicaciones = () => {
  const producto = productos.find((item) => item.id === productoUbicacionesId);
  if (!producto || !producto.ubicaciones.length) {
    listaUbicaciones.innerHTML = '<p class="vacio">Sin ubicaciones asignadas.</p>';
    return;
  }

  listaUbicaciones.innerHTML = producto.ubicaciones.map((ubicacion) => `<div class="fila-admin" data-ubicacion="${ubicacion.id}">
    <div class="campos">
      <label>Módulo<select data-modulo>${opcionesModulo(ubicacion.modulo.id)}</select></label>
      <label>Cantidad<input data-cantidad type="number" min="0" value="${ubicacion.cantidadActual}"></label>
      <label>Mínimo<input data-minimo type="number" min="0" value="${ubicacion.stockMinimo}"></label>
    </div>
    <div class="fila-admin-acciones">
      <button type="button" class="btn btn-suave" data-guardar="${ubicacion.id}">Guardar</button>
      <button type="button" class="btn btn-peligro" data-borrar="${ubicacion.id}">Eliminar</button>
    </div>
  </div>`).join('');
};

const cancelarEdicion = () => {
  editandoId = null;
  formProducto.reset();
  botonGuardar.textContent = 'Crear producto';
  botonCancelar.hidden = true;
  tituloFormulario.textContent = 'Nuevo producto';
};

const cancelarEdicionCategoria = () => {
  editandoCategoriaId = null;
  formCategoria.reset();
  botonGuardarCategoria.textContent = 'Crear categoría';
  botonCancelarCategoria.hidden = true;
};

const cancelarEdicionPasillo = () => {
  editandoPasilloId = null;
  formPasillo.reset();
  botonGuardarPasillo.textContent = 'Crear pasillo';
  botonCancelarPasillo.hidden = true;
};

export const recargar = async () => {
  try {
    [productos, categorias, pasillos] = await Promise.all([
      api.listarProductos(''),
      api.listarCategorias(),
      api.listarPasillos(),
    ]);
    if (editandoId && !productos.some((producto) => producto.id === editandoId)) cancelarEdicion();
    if (editandoCategoriaId && !categorias.some((categoria) => categoria.id === editandoCategoriaId)) {
      cancelarEdicionCategoria();
    }
    if (editandoPasilloId && !pasillos.some((pasillo) => pasillo.id === editandoPasilloId)) {
      cancelarEdicionPasillo();
    }
    if (!productos.some((producto) => producto.id === productoUbicacionesId)) {
      productoUbicacionesId = productos[0]?.id ?? null;
    }

    pintarProductos();
    pintarCategorias();
    pintarPasillos();
    formUbicacion.elements.producto_id.innerHTML = opcionesProducto();
    formUbicacion.elements.modulo_id.innerHTML = opcionesModulo();
    selectorUbicaciones.innerHTML = opcionesProducto(productoUbicacionesId);
    pintarUbicaciones();
  } catch (error) {
    notificar(error.message, 'error');
  }
};

export const mostrarAdmin = (visible) => {
  vista.hidden = !visible;
  document.body.classList.toggle('admin-activo', visible);
  if (visible) recargar();
};

export const initAdmin = ({ onChanged } = {}) => {
  onChange = onChanged ?? (() => {});
  document.getElementById('btnRecargarAdmin').addEventListener('click', recargar);
  botonCancelar.addEventListener('click', cancelarEdicion);
  botonCancelarCategoria.addEventListener('click', cancelarEdicionCategoria);
  botonCancelarPasillo.addEventListener('click', cancelarEdicionPasillo);

  formCategoria.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    const datos = new FormData(formCategoria);
    const payload = {
      nombre_categoria: datos.get('nombre_categoria').trim(),
      descripcion: datos.get('descripcion').trim(),
    };

    try {
      if (editandoCategoriaId) await api.actualizarCategoria(editandoCategoriaId, payload);
      else await api.crearCategoria(payload);
      notificar(editandoCategoriaId ? 'Categoría actualizada' : 'Categoría creada');
      cancelarEdicionCategoria();
      await recargar();
      onChange();
    } catch (error) {
      notificar(error.message, 'error');
    }
  });

  formPasillo.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    const datos = new FormData(formPasillo);
    const payload = {
      numero_pasillo: Number(datos.get('numero_pasillo')),
      zona_tienda: datos.get('zona_tienda').trim(),
      fila_grid: Number(datos.get('fila_grid')),
      col_grid: Number(datos.get('col_grid')),
    };

    try {
      if (editandoPasilloId) await api.actualizarPasillo(editandoPasilloId, payload);
      else await api.crearPasillo(payload);
      notificar(editandoPasilloId ? 'Pasillo actualizado' : 'Pasillo creado');
      cancelarEdicionPasillo();
      await recargar();
      onChange();
    } catch (error) {
      notificar(error.message, 'error');
    }
  });

  formProducto.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    const datos = new FormData(formProducto);
    const payload = {
      sku: datos.get('sku').trim(),
      nombre: datos.get('nombre').trim(),
      precio: Number(datos.get('precio')),
      categoria_id: Number(datos.get('categoria_id')),
    };

    try {
      if (editandoId) await api.actualizarProducto(editandoId, payload);
      else await api.crearProducto(payload);
      notificar(editandoId ? 'Producto actualizado' : 'Producto creado');
      cancelarEdicion();
      await recargar();
      onChange();
    } catch (error) {
      notificar(error.message, 'error');
    }
  });

  listaProductos.addEventListener('click', async (evento) => {
    const botonEditar = evento.target.closest('[data-editar]');
    if (botonEditar) {
      const producto = productos.find((item) => item.id === Number(botonEditar.dataset.editar));
      if (!producto) return;
      editandoId = producto.id;
      formProducto.elements.sku.value = producto.sku;
      formProducto.elements.nombre.value = producto.nombre;
      formProducto.elements.precio.value = producto.precio;
      pintarCategorias();
      formProducto.elements.categoria_id.value = String(producto.categoria.id);
      botonGuardar.textContent = 'Guardar cambios';
      botonCancelar.hidden = false;
      tituloFormulario.textContent = 'Editar producto';
      formProducto.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const botonEliminar = evento.target.closest('[data-eliminar]');
    if (!botonEliminar) return;
    const id = Number(botonEliminar.dataset.eliminar);
    const producto = productos.find((item) => item.id === id);
    if (!producto || !window.confirm(`¿Eliminar ${producto.nombre}?`)) return;

    try {
      await api.eliminarProducto(id);
      notificar('Producto eliminado');
      await recargar();
      onChange();
    } catch (error) {
      notificar(error.message, 'error');
    }
  });

  listaCategorias.addEventListener('click', async (evento) => {
    const botonEditar = evento.target.closest('[data-editar-categoria]');
    if (botonEditar) {
      const categoria = categorias.find((item) => item.id === Number(botonEditar.dataset.editarCategoria));
      if (!categoria) return;
      editandoCategoriaId = categoria.id;
      formCategoria.elements.nombre_categoria.value = categoria.nombre;
      formCategoria.elements.descripcion.value = '';
      botonGuardarCategoria.textContent = 'Guardar cambios';
      botonCancelarCategoria.hidden = false;
      formCategoria.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const botonEliminar = evento.target.closest('[data-eliminar-categoria]');
    if (!botonEliminar) return;
    const categoria = categorias.find((item) => item.id === Number(botonEliminar.dataset.eliminarCategoria));
    if (!categoria || !window.confirm(`¿Eliminar la categoría ${categoria.nombre}?`)) return;

    try {
      await api.eliminarCategoria(categoria.id);
      notificar('Categoría eliminada');
      await recargar();
      onChange();
    } catch (error) {
      notificar(error.message, 'error');
    }
  });

  listaPasillos.addEventListener('click', async (evento) => {
    const botonEditar = evento.target.closest('[data-editar-pasillo]');
    if (botonEditar) {
      const pasillo = pasillos.find((item) => item.id === Number(botonEditar.dataset.editarPasillo));
      if (!pasillo) return;
      editandoPasilloId = pasillo.id;
      formPasillo.elements.numero_pasillo.value = pasillo.numeroPasillo;
      formPasillo.elements.zona_tienda.value = pasillo.nombreSeccion;
      formPasillo.elements.fila_grid.value = pasillo.filaGrid;
      formPasillo.elements.col_grid.value = pasillo.colGrid;
      botonGuardarPasillo.textContent = 'Guardar cambios';
      botonCancelarPasillo.hidden = false;
      formPasillo.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const botonEliminar = evento.target.closest('[data-eliminar-pasillo]');
    if (!botonEliminar) return;
    const pasillo = pasillos.find((item) => item.id === Number(botonEliminar.dataset.eliminarPasillo));
    if (!pasillo || !window.confirm(`¿Eliminar ${etiquetaPasillo(pasillo)}?`)) return;

    try {
      await api.eliminarPasillo(pasillo.id);
      notificar('Pasillo eliminado');
      await recargar();
      onChange();
    } catch (error) {
      notificar(error.message, 'error');
    }
  });

  formUbicacion.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    const datos = new FormData(formUbicacion);
    const productoId = Number(datos.get('producto_id'));
    try {
      await api.crearUbicacion(productoId, {
        modulo_id: Number(datos.get('modulo_id')),
        cantidad_actual: Number(datos.get('cantidad_actual')),
        stock_minimo: Number(datos.get('stock_minimo')),
      });
      productoUbicacionesId = productoId;
      selectorUbicaciones.value = String(productoId);
      notificar('Ubicación asignada');
      await recargar();
      onChange();
    } catch (error) {
      notificar(error.message, 'error');
    }
  });

  selectorUbicaciones.addEventListener('change', () => {
    productoUbicacionesId = Number(selectorUbicaciones.value);
    pintarUbicaciones();
  });

  listaUbicaciones.addEventListener('click', async (evento) => {
    const botonGuardarUbicacion = evento.target.closest('[data-guardar]');
    const botonBorrarUbicacion = evento.target.closest('[data-borrar]');
    if (!botonGuardarUbicacion && !botonBorrarUbicacion) return;

    const fila = evento.target.closest('[data-ubicacion]');
    const id = Number(fila.dataset.ubicacion);
    try {
      if (botonGuardarUbicacion) {
        await api.actualizarUbicacion(productoUbicacionesId, id, {
          modulo_id: Number(fila.querySelector('[data-modulo]').value),
          cantidad_actual: Number(fila.querySelector('[data-cantidad]').value),
          stock_minimo: Number(fila.querySelector('[data-minimo]').value),
        });
        notificar('Ubicación actualizada');
      } else {
        await api.eliminarUbicacion(productoUbicacionesId, id);
        notificar('Ubicación eliminada');
      }
      await recargar();
      onChange();
    } catch (error) {
      notificar(error.message, 'error');
    }
  });
};
