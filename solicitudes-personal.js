const API_URL = "https://cetpro-maynas-api.onrender.com";
const CLAVE_AUTORIZACION_PERSONAL = "cetpro_autorizacion_personal";

const vistaSolicitudes = document.getElementById("vistaSolicitudes");
const estadoSolicitudes = document.getElementById("estadoSolicitudes");
const bienvenida = document.getElementById("bienvenidaPersonal");
const btnCerrarSesion = document.getElementById("btnCerrarSesion");
const buscarSolicitud = document.getElementById("buscarSolicitud");
const cuerpoTabla = document.getElementById("cuerpoTablaSolicitudes");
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
    celda.colSpan = 9;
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
      <td>${escaparTexto(solicitud.codigo_seguimiento)}</td>
      <td>${escaparTexto(formatearFecha(solicitud.fecha_solicitud))}</td>
      <td>${escaparTexto(`${solicitud.apellidos || ""}, ${solicitud.nombres || ""}`)}</td>
      <td>${escaparTexto(solicitud.correo)}</td>
      <td>${escaparTexto(solicitud.telefono)}</td>
      <td>${escaparTexto(solicitud.carrera)}</td>
      <td>${escaparTexto(solicitud.modulo)}</td>
      <td>${escaparTexto(solicitud.turno)}</td>
      <td>${escaparTexto(solicitud.estado)}</td>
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
      sessionStorage.removeItem(CLAVE_AUTORIZACION_PERSONAL);
      window.location.replace("panel-personal.html");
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
    renderizarSolicitudes(buscarSolicitud.value);
  } catch (error) {
    estadoSolicitudes.textContent = error instanceof TypeError
      ? "No se pudo conectar con la API. Despliega la versión actualizada del backend e inténtalo nuevamente."
      : error.message || "No se pudieron cargar las solicitudes.";
  }
}

btnCerrarSesion.addEventListener("click", () => {
  sessionStorage.removeItem(CLAVE_AUTORIZACION_PERSONAL);
  window.location.replace("panel-personal.html");
});

buscarSolicitud.addEventListener("input", (evento) => {
  renderizarSolicitudes(evento.target.value);
});

cargarSolicitudes();
