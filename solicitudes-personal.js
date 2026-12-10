const API_URL = "https://cetpro-maynas-api.onrender.com";
const CLAVE_AUTORIZACION_PERSONAL = "cetpro_autorizacion_personal";

const vistaSolicitudes = document.getElementById("vistaSolicitudes");
const estadoSolicitudes = document.getElementById("estadoSolicitudes");
const bienvenida = document.getElementById("bienvenidaPersonal");
const btnCerrarSesion = document.getElementById("btnCerrarSesion");
const buscarSolicitud = document.getElementById("buscarSolicitud");
const cuerpoTabla = document.getElementById("cuerpoTablaSolicitudes");
const formularioConfiguracion = document.getElementById("formConfiguracionSitio");
const btnGuardarConfiguracion = document.getElementById("btnGuardarConfiguracion");
const autorizacion = sessionStorage.getItem(CLAVE_AUTORIZACION_PERSONAL);
let solicitudes = [];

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
  document.getElementById("pendientesSolicitudes").textContent = solicitudes.filter(
    (solicitud) => !["Aprobada", "Rechazada", "Cerrada"].includes(solicitud.estado)
  ).length;
  document.getElementById("aprobadasSolicitudes").textContent = solicitudes.filter(
    (solicitud) => solicitud.estado === "Aprobada"
  ).length;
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

  if (filtradas.length === 0) {
    const fila = document.createElement("tr");
    const celda = document.createElement("td");
    celda.colSpan = 10;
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
    const acciones = resuelta
      ? '<span class="sin-acciones">Resuelta</span>'
      : `
          <div class="acciones-solicitud">
            <button type="button" class="accion-aprobar" data-estado="Aprobada" data-id="${Number(solicitud.id_solicitud)}">Aceptar</button>
            <button type="button" class="accion-rechazar" data-estado="Rechazada" data-id="${Number(solicitud.id_solicitud)}">Rechazar</button>
          </div>
        `;
    fila.innerHTML = `
      <td data-label="Código">${escaparTexto(solicitud.codigo_seguimiento)}</td>
      <td data-label="Fecha">${escaparTexto(formatearFecha(solicitud.fecha_solicitud))}</td>
      <td data-label="Apellidos y nombres">${escaparTexto(`${solicitud.apellidos || ""}, ${solicitud.nombres || ""}`)}</td>
      <td data-label="Correo">${escaparTexto(solicitud.correo)}</td>
      <td data-label="Celular">${escaparTexto(solicitud.telefono)}</td>
      <td data-label="Especialidad">${escaparTexto(solicitud.carrera)}</td>
      <td data-label="Módulo">${escaparTexto(solicitud.modulo)}</td>
      <td data-label="Turno">${escaparTexto(solicitud.turno)}</td>
      <td data-label="Estado"><span class="estado-solicitud ${solicitud.estado === "Aprobada" ? "aprobada" : solicitud.estado === "Rechazada" ? "rechazada" : ""}">${escaparTexto(solicitud.estado)}</span></td>
      <td data-label="Acciones">${acciones}</td>
    `;
    cuerpoTabla.appendChild(fila);
  });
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
    bienvenida.textContent = `${solicitudes.length} solicitud(es) recibida(s).`;
    estadoSolicitudes.hidden = true;
    vistaSolicitudes.hidden = false;
    actualizarResumen();
    renderizarSolicitudes(buscarSolicitud.value);
  } catch (error) {
    estadoSolicitudes.textContent = error instanceof TypeError
      ? "No se pudo conectar con la API. Despliega la versión actualizada del backend e inténtalo nuevamente."
      : error.message || "No se pudieron cargar las solicitudes.";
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

document.querySelectorAll(".pestana-personal").forEach((pestana) => {
  pestana.addEventListener("click", () => {
    document.querySelectorAll(".pestana-personal").forEach((elemento) => elemento.classList.remove("activa"));
    document.querySelectorAll("#panelSolicitudes, #panelContenido").forEach((panel) => {
      panel.hidden = panel.id !== pestana.dataset.panel;
    });
    pestana.classList.add("activa");
  });
});

btnCerrarSesion.addEventListener("click", cerrarSesion);
buscarSolicitud.addEventListener("input", (evento) => renderizarSolicitudes(evento.target.value));
cuerpoTabla.addEventListener("click", (evento) => {
  const boton = evento.target.closest("button[data-estado]");
  if (!boton) return;
  cambiarEstadoSolicitud(Number(boton.dataset.id), boton.dataset.estado, boton);
});
formularioConfiguracion.addEventListener("submit", guardarConfiguracionSitio);

cargarSolicitudes();
cargarConfiguracionSitio();
