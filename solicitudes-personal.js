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
    fila.innerHTML = `
      <td data-label="Código">${escaparTexto(solicitud.codigo_seguimiento)}</td>
      <td data-label="Estudiante">${escaparTexto(`${solicitud.apellidos || ""}, ${solicitud.nombres || ""}`)}</td>
      <td data-label="Especialidad">${escaparTexto(solicitud.carrera)}</td>
      <td data-label="Módulo">${escaparTexto(solicitud.modulo)}</td>
      <td data-label="Turno">${escaparTexto(String(solicitud.turno || "").split(" (")[0])}</td>
      <td data-label="Estado"><span class="estado-solicitud ${solicitud.estado === "Aprobada" ? "aprobada" : solicitud.estado === "Rechazada" ? "rechazada" : ""}">${escaparTexto(solicitud.estado)}</span></td>
      <td data-label="Detalle"><button type="button" class="btn-ver-detalle" data-id="${Number(solicitud.id_solicitud)}">Ver detalle</button></td>
    `;
    cuerpoTabla.appendChild(fila);
  });
}

function mostrarDetalleSolicitud(idSolicitud) {
  const solicitud = solicitudes.find((item) => Number(item.id_solicitud) === idSolicitud);
  if (!solicitud) return;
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

async function cambiarEstadoSolicitud(idSolicitud, estado, boton) {
  const accion = estado === "Aprobada" ? "aceptar" : "rechazar";
  if (!window.confirm(`¿Confirmas que deseas ${accion} esta solicitud? Esta acción no se puede deshacer.`)) return;

  boton.disabled = true;
  const mensaje = document.getElementById("mensajeGestion");
  mensaje.hidden = true;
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

    const solicitud = solicitudes.find((item) => Number(item.id_solicitud) === idSolicitud);
    if (solicitud) solicitud.estado = resultado.estado;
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
  });
});

btnCerrarSesion.addEventListener("click", cerrarSesion);
buscarSolicitud.addEventListener("input", (evento) => renderizarSolicitudes(evento.target.value));
cuerpoTabla.addEventListener("click", (evento) => {
  const boton = evento.target.closest("button[data-id]");
  if (!boton) return;
  mostrarDetalleSolicitud(Number(boton.dataset.id));
});
document.getElementById("cerrarDetalle").addEventListener("click", () => detalleDialog.close());
document.getElementById("btnAprobarDetalle").addEventListener("click", (evento) => {
  if (solicitudSeleccionada) cambiarEstadoSolicitud(
    Number(solicitudSeleccionada.id_solicitud),
    "Aprobada",
    evento.currentTarget
  );
});
document.getElementById("btnRechazarDetalle").addEventListener("click", (evento) => {
  if (solicitudSeleccionada) cambiarEstadoSolicitud(
    Number(solicitudSeleccionada.id_solicitud),
    "Rechazada",
    evento.currentTarget
  );
});
formularioConfiguracion.addEventListener("submit", guardarConfiguracionSitio);

cargarSolicitudes();
cargarConfiguracionSitio();
