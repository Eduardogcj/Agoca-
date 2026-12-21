// Catálogo de cuadros: los carga desde la API (/api/cuadros) y los muestra en tarjetas.
// Incluye buscador, filtro por categoría, orden por precio y paginación.
document.addEventListener('DOMContentLoaded', () => {
  const POR_PAGINA = 12;

  const lista = document.getElementById('listaCuadros');
  const inputBuscar = document.getElementById('buscarCuadros');
  const selectCategoria = document.getElementById('categoriaCuadros');
  const selectOrden = document.getElementById('ordenCuadros');
  const textoResultados = document.getElementById('resultadosCuadros');
  const paginacion = document.getElementById('paginacionCuadros');

  let cuadros = [];
  let paginaActual = 1;

  const formatoPrecio = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });

  // Quita acentos y mayúsculas para que "clasico" encuentre "Clásico"
  const normalizar = (texto) =>
    String(texto || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  function mostrarMensaje(texto, icono) {
    lista.innerHTML = '';
    const div = document.createElement('div');
    div.className = 'col-12 text-center text-muted py-5';
    div.innerHTML = `<i class="fa-solid ${icono} fa-2x mb-3"></i>`;
    const p = document.createElement('p');
    p.className = 'mb-0';
    p.textContent = texto;
    div.appendChild(p);
    lista.appendChild(div);
  }

  // ---- Tarjeta de un cuadro (para cambiar el diseño de todas, se edita solo aquí) ----
  function crearTarjeta(cuadro) {
    const col = document.createElement('div');
    col.className = 'col-md-6 col-lg-4 col-xl-3';

    const tarjeta = document.createElement('div');
    tarjeta.className = 'tarjeta-cuadro';

    const contImg = document.createElement('div');
    contImg.className = 'img-cuadro-container';
    const iconoSinImagen = '<i class="fa-regular fa-image fa-3x text-secondary"></i>';
    if (cuadro.imagen_url) {
      const img = document.createElement('img');
      img.src = '/' + cuadro.imagen_url;
      img.alt = cuadro.nombre;
      img.loading = 'lazy';
      img.onerror = () => { contImg.innerHTML = iconoSinImagen; };
      contImg.appendChild(img);
    } else {
      contImg.innerHTML = iconoSinImagen;
    }

    const cuerpo = document.createElement('div');
    cuerpo.className = 'p-4';

    if (cuadro.categoria) {
      const etiqueta = document.createElement('span');
      etiqueta.className = 'badge text-bg-light border mb-2';
      etiqueta.textContent = cuadro.categoria;
      cuerpo.appendChild(etiqueta);
    }

    const titulo = document.createElement('h3');
    titulo.className = 'h5 fw-bold';
    titulo.textContent = cuadro.nombre;

    const medidas = document.createElement('p');
    medidas.className = 'text-muted small mb-2';
    medidas.textContent = cuadro.medidas;

    const precio = document.createElement('div');
    precio.className = 'fs-5 fw-bold mb-3';
    const esAMedida = normalizar(cuadro.medidas) === 'a medida';
    precio.textContent = (esAMedida ? 'Desde ' : '') + formatoPrecio.format(cuadro.precio);

    const boton = document.createElement('a');
    boton.className = 'btn btn-dark w-100 mb-2';
    boton.href = `probador.html?cuadro=${encodeURIComponent(cuadro.id_cuadro)}`;
    boton.textContent = 'Probar mi foto';

    cuerpo.append(titulo, medidas, precio, boton);
    tarjeta.append(contImg, cuerpo);
    col.appendChild(tarjeta);
    return col;
  }

  // ---- Filtro de categorías: solo aparece si algún cuadro tiene categoría ----
  function llenarCategorias() {
    if (!selectCategoria) return;
    const categorias = [...new Set(cuadros.map((c) => c.categoria).filter(Boolean))]
      .sort((a, b) => a.localeCompare(b, 'es'));

    selectCategoria.innerHTML = '<option value="">Todas las categorías</option>';
    categorias.forEach((cat) => {
      const op = document.createElement('option');
      op.value = cat;
      op.textContent = cat;
      selectCategoria.appendChild(op);
    });
    selectCategoria.classList.toggle('d-none', categorias.length === 0);
  }

  // ---- Aplica buscador, categoría y orden ----
  function cuadrosFiltrados() {
    const texto = normalizar(inputBuscar ? inputBuscar.value.trim() : '');
    const categoria = selectCategoria ? selectCategoria.value : '';
    const orden = selectOrden ? selectOrden.value : 'defecto';

    let resultado = cuadros.filter((c) => {
      const coincideTexto = !texto ||
        normalizar(c.nombre).includes(texto) ||
        normalizar(c.medidas).includes(texto) ||
        normalizar(c.descripcion).includes(texto);
      const coincideCategoria = !categoria || c.categoria === categoria;
      return coincideTexto && coincideCategoria;
    });

    if (orden === 'precio-asc') resultado.sort((a, b) => a.precio - b.precio);
    if (orden === 'precio-desc') resultado.sort((a, b) => b.precio - a.precio);
    if (orden === 'nombre') resultado.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
    return resultado;
  }

  // ---- Botones de paginación ----
  function pintarPaginacion(totalPaginas) {
    if (!paginacion) return;
    paginacion.innerHTML = '';
    if (totalPaginas <= 1) return;

    const crearBoton = (etiqueta, pagina, { activo = false, deshabilitado = false, aria } = {}) => {
      const li = document.createElement('li');
      li.className = 'page-item' + (activo ? ' active' : '') + (deshabilitado ? ' disabled' : '');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'page-link';
      btn.innerHTML = etiqueta;
      if (aria) btn.setAttribute('aria-label', aria);
      if (activo) btn.setAttribute('aria-current', 'page');
      if (!deshabilitado && !activo) {
        btn.addEventListener('click', () => irAPagina(pagina));
      }
      li.appendChild(btn);
      return li;
    };

    paginacion.appendChild(crearBoton('&laquo;', paginaActual - 1, { deshabilitado: paginaActual === 1, aria: 'Anterior' }));
    for (let i = 1; i <= totalPaginas; i++) {
      paginacion.appendChild(crearBoton(String(i), i, { activo: i === paginaActual }));
    }
    paginacion.appendChild(crearBoton('&raquo;', paginaActual + 1, { deshabilitado: paginaActual === totalPaginas, aria: 'Siguiente' }));
  }

  function irAPagina(pagina) {
    paginaActual = pagina;
    pintar();
    lista.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // ---- Dibuja la página actual ----
  function pintar() {
    const resultado = cuadrosFiltrados();
    const totalPaginas = Math.max(1, Math.ceil(resultado.length / POR_PAGINA));
    if (paginaActual > totalPaginas) paginaActual = totalPaginas;

    const inicio = (paginaActual - 1) * POR_PAGINA;
    const pagina = resultado.slice(inicio, inicio + POR_PAGINA);

    if (resultado.length === 0) {
      mostrarMensaje('No encontramos cuadros con esa búsqueda.', 'fa-magnifying-glass');
      if (textoResultados) textoResultados.textContent = '';
    } else {
      lista.innerHTML = '';
      pagina.forEach((c) => lista.appendChild(crearTarjeta(c)));
      if (textoResultados) {
        textoResultados.textContent =
          `Mostrando ${inicio + 1}–${inicio + pagina.length} de ${resultado.length} cuadros`;
      }
    }
    pintarPaginacion(totalPaginas);
  }

  // Cualquier cambio en los filtros regresa a la página 1
  const reiniciar = () => { paginaActual = 1; pintar(); };
  if (inputBuscar) inputBuscar.addEventListener('input', reiniciar);
  if (selectCategoria) selectCategoria.addEventListener('change', reiniciar);
  if (selectOrden) selectOrden.addEventListener('change', reiniciar);

  async function cargar() {
    try {
      const respuesta = await fetch('/api/cuadros');
      if (!respuesta.ok) throw new Error('HTTP ' + respuesta.status);
      cuadros = (await respuesta.json()).map((c) => ({ ...c, precio: Number(c.precio) }));

      if (cuadros.length === 0) {
        mostrarMensaje('Por ahora no hay cuadros en el catálogo.', 'fa-box-open');
        return;
      }
      llenarCategorias();
      pintar();
    } catch (error) {
      console.error('No se pudo cargar el catálogo:', error);
      mostrarMensaje('No se pudo cargar el catálogo. Intenta de nuevo más tarde.', 'fa-triangle-exclamation');
    }
  }

  cargar();
});
