const API_URL = "https://cetpro-maynas-api.onrender.com";
const CLAVE_AUTORIZACION_PERSONAL = "cetpro_autorizacion_personal";

const vistaSolicitudes = document.getElementById("vistaSolicitudes");
const estadoSolicitudes = document.getElementById("estadoSolicitudes");
const btnCerrarSesion = document.getElementById("btnCerrarSesion");
const buscarSolicitud = document.getElementById("buscarSolicitud");
const cuerpoTabla = document.getElementById("cuerpoTablaSolicitudes");
const formularioConfiguracion = document.getElementById("formConfiguracionSitio");
const btnGuardarConfiguracion = document.getElementById("btnGuardarConfiguracion");
const detalleDialog = document.getElementById("detalleSolicitud");
const autorizacion = sessionStorage.getItem(CLAVE_AUTORIZACION_PERSONAL);
let solicitudes = [];
let solicitudSeleccionada = null;
let carrerasAdministrativas = [];
let docentesAdministrativos = [];

function escaparTexto(texto) {
  const div = document.createElement("div");
  div.textContent = texto ?? "";
  return div.innerHTML;
}

function formatearFecha(fecha) {
  if (!fecha) return "-";
  const valor = new Date(fecha);
  return Number.isNaN(valor.getTime()) ? fecha : valor.toLocaleString("es-PE");
}

function mostrarMensaje(elemento, texto, tipo = "error") {
  elemento.textContent = texto;
  elemento.className = `mensaje-gestion ${tipo}`;
  elemento.hidden = false;
}

function actualizarResumen() {
  document.getElementById("totalSolicitudes").textContent = solicitudes.length;
}

function renderizarSolicitudes(filtro = "") {
  const termino = filtro.trim().toLowerCase();
  const filtradas = solicitudes.filter((solicitud) =>
    [
      solicitud.codigo_seguimiento,
      solicitud.nombres,
      solicitud.apellidos,
      solicitud.correo,
      solicitud.telefono,
      solicitud.carrera,
      solicitud.modulo,
      solicitud.turno,
      solicitud.estado
    ].join(" ").toLowerCase().includes(termino)
  );

  cuerpoTabla.innerHTML = "";
  document.getElementById("cantidadFiltrada").textContent =
    `${filtradas.length} solicitud${filtradas.length === 1 ? "" : "es"}`;

  if (filtradas.length === 0) {
    const fila = document.createElement("tr");
    const celda = document.createElement("td");
    celda.colSpan = 7;
    celda.textContent = termino
      ? "No se encontraron solicitudes con esa búsqueda."
      : "Todavía no hay solicitudes de inscripción.";
    fila.appendChild(celda);
    cuerpoTabla.appendChild(fila);
    return;
  }

  filtradas.forEach((solicitud) => {
    const fila = document.createElement("tr");
    const resuelta = ["Aprobada", "Rechazada", "Cerrada"].includes(solicitud.estado);
    fila.innerHTML = `
      <td data-label="Código">${escaparTexto(solicitud.codigo_seguimiento)}</td>
      <td data-label="Estudiante">${escaparTexto(`${solicitud.apellidos || ""}, ${solicitud.nombres || ""}`)}</td>
      <td data-label="Especialidad">${escaparTexto(solicitud.carrera)}</td>
      <td data-label="Módulo">${escaparTexto(solicitud.modulo)}</td>
      <td data-label="Turno">${escaparTexto(String(solicitud.turno || "").split(" (")[0])}</td>
      <td data-label="Estado"><span class="estado-solicitud ${solicitud.estado === "Aprobada" ? "aprobada" : solicitud.estado === "Rechazada" ? "rechazada" : ""}">${escaparTexto(solicitud.estado)}</span></td>
      <td data-label="Acciones">
        <div class="acciones-solicitud-tabla">
          <button type="button" class="btn-ver-detalle" data-accion="detalle">Ver detalle</button>
          ${resuelta ? "" : `
            <button type="button" class="btn-accion-solicitud aprobar" data-accion="aprobar">Aprobar</button>
            <button type="button" class="btn-accion-solicitud rechazar" data-accion="rechazar">Rechazar</button>
          `}
        </div>
      </td>
    `;
    fila.querySelector('[data-accion="detalle"]').addEventListener("click", () => {
      mostrarDetalleSolicitud(solicitud);
    });
    fila.querySelector('[data-accion="aprobar"]')?.addEventListener("click", (evento) => {
      cambiarEstadoSolicitud(solicitud, "Aprobada", evento.currentTarget);
    });
    fila.querySelector('[data-accion="rechazar"]')?.addEventListener("click", (evento) => {
      cambiarEstadoSolicitud(solicitud, "Rechazada", evento.currentTarget);
    });
    cuerpoTabla.appendChild(fila);
  });
}

function renderizarCarreras(filtro = "") {
  const cuerpo = document.getElementById("cuerpoTablaCarreras");
  const termino = filtro.trim().toLowerCase();
  const filtradas = carrerasAdministrativas.filter((carrera) =>
    `${carrera.nombre} ${carrera.ciclo} ${carrera.estado}`.toLowerCase().includes(termino)
  );
  cuerpo.innerHTML = "";

  if (filtradas.length === 0) {
    cuerpo.innerHTML = `<tr><td colspan="6">${termino ? "No se encontraron carreras." : "No hay carreras registradas."}</td></tr>`;
    return;
  }

  filtradas.forEach((carrera) => {
    const activa = carrera.estado === "publicada";
    const turnos = (carrera.turnos || []).map((turno) =>
      `${escaparTexto(turno.nombre_turno)}: ${Number(turno.vacantes) || 0}`
    ).join("<br>") || "Sin turnos activos";
    const fila = document.createElement("tr");
    fila.innerHTML = `
      <td data-label="Carrera">${escaparTexto(carrera.nombre)}</td>
      <td data-label="Ciclo">${escaparTexto(carrera.ciclo === "TECNICO" ? "Técnico" : "Auxiliar Técnico")}</td>
      <td data-label="Duración">${escaparTexto(carrera.duracion)}</td>
      <td data-label="Turnos / vacantes">${turnos}</td>
      <td data-label="Estado"><span class="estado-solicitud ${activa ? "aprobada" : "rechazada"}">${activa ? "Publicada" : "Retirada"}</span></td>
      <td data-label="Acciones"><div class="acciones-catalogo">
        <button type="button" data-accion="editar-carrera" data-id="${Number(carrera.id_carrera)}">Editar</button>
        <button type="button" data-accion="${activa ? "retirar-carrera" : "publicar-carrera"}" data-id="${Number(carrera.id_carrera)}">${activa ? "Retirar" : "Publicar"}</button>
      </div></td>
    `;
    cuerpo.appendChild(fila);
  });
}

function renderizarDocentes(filtro = "") {
  const cuerpo = document.getElementById("cuerpoTablaDocentes");
  const termino = filtro.trim().toLowerCase();
  const filtrados = docentesAdministrativos.filter((docente) =>
    `${docente.nombre} ${docente.cargo} ${docente.especialidad} ${docente.turno || ""}`.toLowerCase().includes(termino)
  );
  cuerpo.innerHTML = "";

  if (filtrados.length === 0) {
    cuerpo.innerHTML = `<tr><td colspan="6">${termino ? "No se encontraron personas." : "No hay docentes registrados."}</td></tr>`;
    return;
  }

  filtrados.forEach((docente) => {
    const activo = docente.activo === true || Number(docente.activo) === 1;
    const fila = document.createElement("tr");
    fila.innerHTML = `
      <td data-label="Nombre">${escaparTexto(docente.nombre)}</td>
      <td data-label="Cargo">${escaparTexto(docente.cargo)}</td>
      <td data-label="Especialidad">${escaparTexto(docente.especialidad)}</td>
      <td data-label="Turno">${escaparTexto(docente.turno || "—")}</td>
      <td data-label="Estado"><span class="estado-solicitud ${activo ? "aprobada" : "rechazada"}">${activo ? "Publicado" : "Retirado"}</span></td>
      <td data-label="Acciones"><div class="acciones-catalogo">
        <button type="button" data-accion="editar-docente" data-id="${Number(docente.id_docente)}">Editar</button>
        <button type="button" data-accion="${activo ? "retirar-docente" : "publicar-docente"}" data-id="${Number(docente.id_docente)}">${activo ? "Retirar" : "Publicar"}</button>
      </div></td>
    `;
    cuerpo.appendChild(fila);
  });
}

async function cargarCarrerasAdministrativas() {
  try {
    const respuesta = await fetch(`${API_URL}/api/personal/carreras`, {
      headers: { Authorization: autorizacion }
    });
    if (respuesta.status === 401) {
      cerrarSesion();
      return;
    }
    const resultado = await respuesta.json();
    if (!respuesta.ok || !Array.isArray(resultado)) {
      throw new Error(resultado.error || `El servidor respondió HTTP ${respuesta.status}.`);
    }
    carrerasAdministrativas = resultado;
    renderizarCarreras(buscarSolicitud.value);
  } catch (error) {
    mostrarMensaje(
      document.getElementById("mensajeCarreras"),
      error instanceof TypeError
        ? "No se pudo conectar con la API."
        : `${error.message || "No se pudieron cargar las carreras."} Despliega el backend y ejecuta la migración de catálogos.`
    );
  }
}

async function cargarDocentesAdministrativos() {
  try {
    const respuesta = await fetch(`${API_URL}/api/personal/docentes`, {
      headers: { Authorization: autorizacion }
    });
    if (respuesta.status === 401) {
      cerrarSesion();
      return;
    }
    const resultado = await respuesta.json();
    if (!respuesta.ok || !Array.isArray(resultado)) {
      throw new Error(resultado.error || `El servidor respondió HTTP ${respuesta.status}.`);
    }
    docentesAdministrativos = resultado;
    renderizarDocentes(buscarSolicitud.value);
  } catch (error) {
    mostrarMensaje(
      document.getElementById("mensajeDocentes"),
      error instanceof TypeError
        ? "No se pudo conectar con la API."
        : `${error.message || "No se pudieron cargar los docentes."} Despliega el backend y ejecuta la migración de catálogos.`
    );
  }
}

function abrirEditorCarrera(carrera = null) {
  const form = document.getElementById("formCarrera");
  form.reset();
  document.getElementById("errorFormularioCarrera").hidden = true;
  document.getElementById("idCarrera").value = carrera ? carrera.id_carrera : "";
  document.getElementById("tituloDialogCarrera").textContent = carrera ? "Editar carrera" : "Añadir carrera";
  document.getElementById("nombreCarrera").value = carrera?.nombre || "";
  document.getElementById("cicloCarrera").value = carrera?.ciclo || "TECNICO";
  document.getElementById("duracionCarrera").value = carrera?.duracion || "";
  document.getElementById("modalidadCarrera").value = carrera?.modalidad || "Presencial";
  document.getElementById("descripcionCarrera").value = carrera?.descripcion || "";
  document.getElementById("certificacionCarrera").value = carrera?.certificacion || "";
  document.getElementById("requisitosCarrera").value = carrera?.requisitos || "";
  document.getElementById("perfilCarrera").value = carrera?.perfil_egresado || "";
  document.getElementById("modulosCarrera").value = (carrera?.modulos || []).join("\n");
  document.getElementById("turnosCarrera").value = (carrera?.turnos || [])
    .map((turno) => `${turno.nombre_turno} | ${turno.vacantes}`)
    .join("\n");
  document.getElementById("estadoCarrera").value = carrera?.estado || "publicada";
  document.getElementById("dialogCarrera").showModal();
}

function obtenerDatosFormularioCarrera() {
  const turnosTexto = document.getElementById("turnosCarrera").value.trim();
  const turnos = turnosTexto ? turnosTexto.split(/\r?\n/).map((linea) => {
    const [nombre_turno, vacantes, ...extra] = linea.split("|").map((parte) => parte.trim());
    if (!nombre_turno || !vacantes || extra.length > 0 || !/^\d+$/.test(vacantes)) {
      throw new Error(`Revisa el turno "${linea}". Usa el formato: Turno | número de vacantes.`);
    }
    return { nombre_turno, vacantes: Number(vacantes) };
  }) : [];

  return {
    nombre: document.getElementById("nombreCarrera").value.trim(),
    ciclo: document.getElementById("cicloCarrera").value,
    duracion: document.getElementById("duracionCarrera").value.trim(),
    modalidad: document.getElementById("modalidadCarrera").value.trim(),
    descripcion: document.getElementById("descripcionCarrera").value.trim(),
    certificacion: document.getElementById("certificacionCarrera").value.trim(),
    requisitos: document.getElementById("requisitosCarrera").value.trim(),
    perfil_egresado: document.getElementById("perfilCarrera").value.trim(),
    modulos: document.getElementById("modulosCarrera").value.split(/\r?\n/).map((item) => item.trim()).filter(Boolean),
    turnos,
    estado: document.getElementById("estadoCarrera").value
  };
}

async function guardarCarrera(evento) {
  evento.preventDefault();
  const boton = document.getElementById("btnGuardarCarrera");
  const mensaje = document.getElementById("errorFormularioCarrera");
  mensaje.hidden = true;

  try {
    const datos = obtenerDatosFormularioCarrera();
    if (!datos.modulos.length) throw new Error("Agrega al menos un módulo.");
    if (datos.estado === "publicada" && !datos.turnos.length) {
      throw new Error("Agrega al menos un turno para publicar la carrera.");
    }
    const id = document.getElementById("idCarrera").value;
    boton.disabled = true;
    const respuesta = await fetch(
      `${API_URL}/api/personal/carreras${id ? `/${encodeURIComponent(id)}` : ""}`,
      {
        method: id ? "PUT" : "POST",
        headers: { Authorization: autorizacion, "Content-Type": "application/json" },
        body: JSON.stringify(datos)
      }
    );
    const resultado = await respuesta.json();
    if (respuesta.status === 401) {
      cerrarSesion();
      return;
    }
    if (!respuesta.ok) throw new Error(resultado.error || `El servidor respondió HTTP ${respuesta.status}.`);
    document.getElementById("dialogCarrera").close();
    mostrarMensaje(document.getElementById("mensajeCarreras"), resultado.mensaje, "exito");
    await cargarCarrerasAdministrativas();
    await cargarResumenOferta();
  } catch (error) {
    mostrarMensaje(mensaje, error.message || "No se pudo guardar la carrera.");
  } finally {
    boton.disabled = false;
  }
}

function abrirEditorDocente(docente = null) {
  document.getElementById("formDocente").reset();
  document.getElementById("errorFormularioDocente").hidden = true;
  document.getElementById("idDocente").value = docente ? docente.id_docente : "";
  document.getElementById("tituloDialogDocente").textContent = docente ? "Editar persona" : "Añadir persona";
  document.getElementById("nombreDocente").value = docente?.nombre || "";
  document.getElementById("cargoDocente").value = docente?.cargo || "";
  document.getElementById("especialidadDocente").value = docente?.especialidad || "";
  document.getElementById("turnoDocente").value = docente?.turno || "";
  document.getElementById("activoDocente").checked = !docente || docente.activo === true || Number(docente.activo) === 1;
  document.getElementById("dialogDocente").showModal();
}

async function guardarDocente(evento) {
  evento.preventDefault();
  const boton = document.getElementById("btnGuardarDocente");
  const mensaje = document.getElementById("errorFormularioDocente");
  mensaje.hidden = true;
  boton.disabled = true;
  const id = document.getElementById("idDocente").value;
  const datos = {
    nombre: document.getElementById("nombreDocente").value.trim(),
    cargo: document.getElementById("cargoDocente").value.trim(),
    especialidad: document.getElementById("especialidadDocente").value.trim(),
    turno: document.getElementById("turnoDocente").value || null,
    activo: document.getElementById("activoDocente").checked
  };

  try {
    const respuesta = await fetch(
      `${API_URL}/api/personal/docentes${id ? `/${encodeURIComponent(id)}` : ""}`,
      {
        method: id ? "PUT" : "POST",
        headers: { Authorization: autorizacion, "Content-Type": "application/json" },
        body: JSON.stringify(datos)
      }
    );
    const resultado = await respuesta.json();
    if (respuesta.status === 401) {
      cerrarSesion();
      return;
    }
    if (!respuesta.ok) throw new Error(resultado.error || `El servidor respondió HTTP ${respuesta.status}.`);
    document.getElementById("dialogDocente").close();
    mostrarMensaje(document.getElementById("mensajeDocentes"), resultado.mensaje, "exito");
    await cargarDocentesAdministrativos();
  } catch (error) {
    mostrarMensaje(mensaje, error.message || "No se pudo guardar la persona.");
  } finally {
    boton.disabled = false;
  }
}

async function retirarRegistro(tipo, id) {
  const esCarrera = tipo === "carrera";
  const registro = (esCarrera ? carrerasAdministrativas : docentesAdministrativos)
    .find((item) => Number(item[esCarrera ? "id_carrera" : "id_docente"]) === id);
  if (!registro) return;
  const activo = esCarrera
    ? registro.estado === "publicada"
    : registro.activo === true || Number(registro.activo) === 1;
  const accion = activo ? "retirar del sitio" : "volver a publicar";
  if (!window.confirm(`¿Deseas ${accion} "${registro.nombre}"?`)) return;

  try {
    let respuesta;
    if (activo) {
      respuesta = await fetch(`${API_URL}/api/personal/${tipo === "carrera" ? "carreras" : "docentes"}/${id}`, {
        method: "DELETE",
        headers: { Authorization: autorizacion }
      });
    } else {
      const datos = esCarrera
        ? { ...registro, estado: "publicada" }
        : {
            nombre: registro.nombre,
            cargo: registro.cargo,
            especialidad: registro.especialidad,
            turno: registro.turno,
            activo: true
          };
      respuesta = await fetch(`${API_URL}/api/personal/${tipo === "carrera" ? "carreras" : "docentes"}/${id}`, {
        method: "PUT",
        headers: { Authorization: autorizacion, "Content-Type": "application/json" },
        body: JSON.stringify(datos)
      });
    }
    const resultado = await respuesta.json();
    if (respuesta.status === 401) {
      cerrarSesion();
      return;
    }
    if (!respuesta.ok) throw new Error(resultado.error || `El servidor respondió HTTP ${respuesta.status}.`);
    const mensaje = document.getElementById(esCarrera ? "mensajeCarreras" : "mensajeDocentes");
    mostrarMensaje(mensaje, resultado.mensaje, "exito");
    if (esCarrera) {
      await cargarCarrerasAdministrativas();
      await cargarResumenOferta();
    } else {
      await cargarDocentesAdministrativos();
    }
  } catch (error) {
    mostrarMensaje(
      document.getElementById(esCarrera ? "mensajeCarreras" : "mensajeDocentes"),
      error.message || `No se pudo ${accion} el registro.`
    );
  }
}

function mostrarDetalleSolicitud(solicitud) {
  solicitudSeleccionada = solicitud;

  const datos = {
    detalleCodigo: solicitud.codigo_seguimiento,
    detalleEstudiante: `${solicitud.apellidos || ""}, ${solicitud.nombres || ""}`,
    detalleCorreo: solicitud.correo,
    detalleCelular: solicitud.telefono,
    detalleEspecialidad: solicitud.carrera,
    detalleModulo: solicitud.modulo,
    detalleTurno: solicitud.turno,
    detalleFecha: formatearFecha(solicitud.fecha_solicitud),
    detalleEstado: solicitud.estado
  };
  Object.entries(datos).forEach(([id, valor]) => {
    document.getElementById(id).textContent = valor || "-";
  });

  const resuelta = ["Aprobada", "Rechazada", "Cerrada"].includes(solicitud.estado);
  document.getElementById("btnAprobarDetalle").hidden = resuelta;
  document.getElementById("btnRechazarDetalle").hidden = resuelta;
  document.getElementById("mensajeDetalle").hidden = true;
  detalleDialog.showModal();
}

async function cargarSolicitudes() {
  if (!autorizacion) {
    window.location.replace("panel-personal.html");
    return;
  }

  try {
    const respuesta = await fetch(`${API_URL}/api/solicitudes-inscripcion`, {
      headers: { Authorization: autorizacion }
    });
    if (respuesta.status === 401) {
      cerrarSesion();
      return;
    }

    const tipoContenido = respuesta.headers.get("content-type") || "";
    if (!tipoContenido.toLowerCase().includes("application/json")) {
      if (respuesta.status === 405) {
        throw new Error("La API publicada aún no permite consultar solicitudes. Debe desplegarse la versión actualizada del backend.");
      }
      throw new Error(`El servidor devolvió una respuesta no válida (HTTP ${respuesta.status}).`);
    }

    const resultado = await respuesta.json();
    if (!respuesta.ok) {
      throw new Error(resultado.error || `El servidor respondió HTTP ${respuesta.status}.`);
    }
    if (!Array.isArray(resultado)) {
      throw new Error("El servidor devolvió una respuesta de solicitudes no válida.");
    }

    solicitudes = resultado;
    estadoSolicitudes.hidden = true;
    vistaSolicitudes.hidden = false;
    actualizarResumen();
    renderizarSolicitudes(buscarSolicitud.value);
    cargarResumenOferta();
    cargarCarrerasAdministrativas();
    cargarDocentesAdministrativos();
  } catch (error) {
    estadoSolicitudes.textContent = error instanceof TypeError
      ? "No se pudo conectar con la API. Despliega la versión actualizada del backend e inténtalo nuevamente."
      : error.message || "No se pudieron cargar las solicitudes.";
  }
}

async function cargarResumenOferta() {
  try {
    const respuesta = await fetch(`${API_URL}/api/carreras`);
    const carreras = await respuesta.json();
    if (!respuesta.ok || !Array.isArray(carreras)) {
      throw new Error(carreras.error || `El servidor respondió HTTP ${respuesta.status}.`);
    }

    document.getElementById("totalCarreras").textContent = carreras.length;
    const vacantes = carreras.reduce(
      (total, carrera) => total + (carrera.turnos || []).reduce(
        (subtotal, turno) => subtotal + Math.max(0, Number(turno.vacantes) || 0),
        0
      ),
      0
    );
    document.getElementById("totalVacantes").textContent = vacantes;
  } catch (error) {
    console.error("No se pudo cargar el resumen de carreras y vacantes:", error);
    document.getElementById("totalCarreras").textContent = "—";
    document.getElementById("totalVacantes").textContent = "—";
  }
}

async function cargarConfiguracionSitio() {
  try {
    const respuesta = await fetch(`${API_URL}/api/configuracion-publica`, {
      headers: { Authorization: autorizacion }
    });
    if (respuesta.status === 401) {
      cerrarSesion();
      return;
    }

    const resultado = await respuesta.json();
    if (!respuesta.ok) {
      throw new Error(resultado.error || `El servidor respondió HTTP ${respuesta.status}.`);
    }

    document.getElementById("fechaInicioMatricula").value = resultado.fecha_inicio_matricula || "";
    document.getElementById("fechaFinMatricula").value = resultado.fecha_fin_matricula || "";
    document.getElementById("tituloAnuncio").value = resultado.anuncio_titulo || "";
    document.getElementById("contenidoAnuncio").value = resultado.anuncio_contenido || "";
    document.getElementById("anuncioActivo").checked = Boolean(resultado.anuncio_activo);
  } catch (error) {
    mostrarMensaje(
      document.getElementById("mensajeConfiguracion"),
      error instanceof TypeError
        ? "No se pudo conectar con la API."
        : `${error.message || "No se pudo cargar la configuración."} Verifica que el backend y la migración de base de datos estén desplegados.`
    );
  }
}

async function guardarConfiguracionSitio(evento) {
  evento.preventDefault();
  btnGuardarConfiguracion.disabled = true;
  btnGuardarConfiguracion.textContent = "Guardando...";
  const mensaje = document.getElementById("mensajeConfiguracion");
  mensaje.hidden = true;

  const configuracion = {
    fecha_inicio_matricula: document.getElementById("fechaInicioMatricula").value || null,
    fecha_fin_matricula: document.getElementById("fechaFinMatricula").value || null,
    anuncio_titulo: document.getElementById("tituloAnuncio").value.trim(),
    anuncio_contenido: document.getElementById("contenidoAnuncio").value.trim(),
    anuncio_activo: document.getElementById("anuncioActivo").checked
  };

  try {
    const respuesta = await fetch(`${API_URL}/api/configuracion-publica`, {
      method: "PUT",
      headers: {
        Authorization: autorizacion,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(configuracion)
    });
    const resultado = await respuesta.json();
    if (respuesta.status === 401) {
      cerrarSesion();
      return;
    }
    if (!respuesta.ok) {
      throw new Error(resultado.error || `El servidor respondió HTTP ${respuesta.status}.`);
    }
    mostrarMensaje(mensaje, "Cambios guardados y publicados correctamente.", "exito");
  } catch (error) {
    mostrarMensaje(
      mensaje,
      error instanceof TypeError
        ? "No se pudo conectar con la API."
        : error.message || "No se pudieron guardar los cambios."
    );
  } finally {
    btnGuardarConfiguracion.disabled = false;
    btnGuardarConfiguracion.textContent = "Guardar cambios";
  }
}

async function cambiarEstadoSolicitud(solicitud, estado, boton) {
  const accion = estado === "Aprobada" ? "aceptar" : "rechazar";
  if (!window.confirm(`¿Confirmas que deseas ${accion} esta solicitud? Esta acción no se puede deshacer.`)) return;

  const detalleAbierto = detalleDialog.open && solicitudSeleccionada === solicitud;
  const mensaje = document.getElementById(detalleAbierto ? "mensajeDetalle" : "mensajeGestion");
  mensaje.hidden = true;
  const idSolicitud = Number(solicitud.id_solicitud);
  if (!Number.isInteger(idSolicitud) || idSolicitud <= 0) {
    mostrarMensaje(
      mensaje,
      "No se puede actualizar esta solicitud porque la API no devolvió un identificador válido."
    );
    return;
  }

  boton.disabled = true;
  try {
    const respuesta = await fetch(`${API_URL}/api/solicitudes-inscripcion/${idSolicitud}/estado`, {
      method: "PATCH",
      headers: {
        Authorization: autorizacion,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ estado })
    });
    const resultado = await respuesta.json();
    if (respuesta.status === 401) {
      cerrarSesion();
      return;
    }
    if (!respuesta.ok) {
      throw new Error(resultado.error || `El servidor respondió HTTP ${respuesta.status}.`);
    }

    solicitud.estado = resultado.estado;
    actualizarResumen();
    renderizarSolicitudes(buscarSolicitud.value);
    detalleDialog.close();
    solicitudSeleccionada = null;
    mostrarMensaje(mensaje, resultado.mensaje, "exito");
  } catch (error) {
    mostrarMensaje(
      mensaje,
      error instanceof TypeError ? "No se pudo conectar con la API." : error.message || "No se pudo actualizar la solicitud."
    );
    boton.disabled = false;
  }
}

function cerrarSesion() {
  sessionStorage.removeItem(CLAVE_AUTORIZACION_PERSONAL);
  window.location.replace("panel-personal.html");
}

document.querySelectorAll(".dashboard-nav [data-panel]").forEach((enlace) => {
  enlace.addEventListener("click", (evento) => {
    evento.preventDefault();
    document.querySelectorAll(".dashboard-nav [data-panel]").forEach((elemento) => {
      elemento.classList.toggle("activo", elemento === enlace);
    });
    document.querySelectorAll("#panelSolicitudes, #panelContenido").forEach((panel) => {
      panel.hidden = panel.id !== enlace.dataset.panel;
    });
    document.querySelectorAll("#panelCarreras, #panelDocentes").forEach((panel) => {
      panel.hidden = panel.id !== enlace.dataset.panel;
    });
    buscarSolicitud.placeholder = enlace.dataset.panel === "panelContenido"
      ? "Buscar en esta sección..."
      : "Buscar en esta sección...";
    renderizarPanelActivo();
  });
});

function renderizarPanelActivo() {
  const panel = document.querySelector(".dashboard-nav .activo")?.dataset.panel;
  const filtro = buscarSolicitud.value;
  if (panel === "panelCarreras") renderizarCarreras(filtro);
  if (panel === "panelDocentes") renderizarDocentes(filtro);
  if (panel === "panelSolicitudes") renderizarSolicitudes(filtro);
}

btnCerrarSesion.addEventListener("click", cerrarSesion);
buscarSolicitud.addEventListener("input", renderizarPanelActivo);
document.getElementById("btnNuevaCarrera").addEventListener("click", () => abrirEditorCarrera());
document.getElementById("formCarrera").addEventListener("submit", guardarCarrera);
document.getElementById("cuerpoTablaCarreras").addEventListener("click", (evento) => {
  const boton = evento.target.closest("button[data-accion]");
  if (!boton) return;
  const carrera = carrerasAdministrativas.find((item) => Number(item.id_carrera) === Number(boton.dataset.id));
  if (boton.dataset.accion === "editar-carrera") abrirEditorCarrera(carrera);
  if (boton.dataset.accion === "retirar-carrera") retirarRegistro("carrera", Number(boton.dataset.id));
  if (boton.dataset.accion === "publicar-carrera") retirarRegistro("carrera", Number(boton.dataset.id));
});
document.getElementById("btnNuevoDocente").addEventListener("click", () => abrirEditorDocente());
document.getElementById("formDocente").addEventListener("submit", guardarDocente);
document.getElementById("cuerpoTablaDocentes").addEventListener("click", (evento) => {
  const boton = evento.target.closest("button[data-accion]");
  if (!boton) return;
  const docente = docentesAdministrativos.find((item) => Number(item.id_docente) === Number(boton.dataset.id));
  if (boton.dataset.accion === "editar-docente") abrirEditorDocente(docente);
  if (boton.dataset.accion === "retirar-docente") retirarRegistro("docente", Number(boton.dataset.id));
  if (boton.dataset.accion === "publicar-docente") retirarRegistro("docente", Number(boton.dataset.id));
});
document.querySelectorAll("[data-cerrar-dialog]").forEach((boton) => {
  boton.addEventListener("click", () => {
    document.getElementById(boton.dataset.cerrarDialog).close();
  });
});
document.getElementById("cerrarDetalle").addEventListener("click", () => detalleDialog.close());
document.getElementById("btnAprobarDetalle").addEventListener("click", (evento) => {
  if (solicitudSeleccionada) cambiarEstadoSolicitud(solicitudSeleccionada, "Aprobada", evento.currentTarget);
});
document.getElementById("btnRechazarDetalle").addEventListener("click", (evento) => {
  if (solicitudSeleccionada) cambiarEstadoSolicitud(solicitudSeleccionada, "Rechazada", evento.currentTarget);
});
formularioConfiguracion.addEventListener("submit", guardarConfiguracionSitio);

cargarSolicitudes();
cargarConfiguracionSitio();
