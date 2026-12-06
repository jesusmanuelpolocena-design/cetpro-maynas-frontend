const API_URL = "https://cetpro-maynas-api.onrender.com";

const vistaLogin = document.getElementById("vistaLogin");
const vistaSolicitudes = document.getElementById("vistaSolicitudes");
const formLogin = document.getElementById("formLoginPersonal");
const botonIngresar = formLogin.querySelector('button[type="submit"]');
const errorLogin = document.getElementById("errorLogin");
const bienvenida = document.getElementById("bienvenidaPersonal");
const btnCerrarSesion = document.getElementById("btnCerrarSesion");
const buscarSolicitud = document.getElementById("buscarSolicitud");
const cuerpoTabla = document.getElementById("cuerpoTablaSolicitudes");

let solicitudes = [];

function escaparTexto(texto) {
  const div = document.createElement("div");
  div.textContent = texto ?? "";
  return div.innerHTML;
}

function codificarCredenciales(usuario, clave) {
  const bytes = new TextEncoder().encode(`${usuario}:${clave}`);
  const binario = Array.from(bytes, (byte) => String.fromCharCode(byte)).join("");
  return `Basic ${btoa(binario)}`;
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

formLogin.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  errorLogin.hidden = true;
  botonIngresar.disabled = true;
  botonIngresar.textContent = "Verificando...";

  const usuario = document.getElementById("usuarioPersonal").value.trim();
  const clave = document.getElementById("clavePersonal").value;
  const autorizacion = codificarCredenciales(usuario, clave);

  try {
    const respuesta = await fetch(`${API_URL}/api/solicitudes-inscripcion`, {
      headers: { Authorization: autorizacion }
    });
    const resultado = await respuesta.json();
    if (!respuesta.ok) {
      throw new Error(resultado.error || `El servidor respondió HTTP ${respuesta.status}.`);
    }
    if (!Array.isArray(resultado)) {
      throw new Error("El servidor devolvió una respuesta de solicitudes no válida.");
    }

    solicitudes = resultado;
    bienvenida.textContent = `Sesión iniciada como ${usuario}. ${solicitudes.length} solicitud(es).`;
    vistaLogin.hidden = true;
    vistaSolicitudes.hidden = false;
    formLogin.reset();
    renderizarSolicitudes(buscarSolicitud.value);
  } catch (error) {
    errorLogin.textContent = error.message || "No se pudo iniciar sesión. Intenta nuevamente.";
    errorLogin.hidden = false;
  } finally {
    botonIngresar.disabled = false;
    botonIngresar.textContent = "Iniciar sesión";
  }
});

btnCerrarSesion.addEventListener("click", () => {
  solicitudes = [];
  buscarSolicitud.value = "";
  cuerpoTabla.innerHTML = "";
  vistaSolicitudes.hidden = true;
  vistaLogin.hidden = false;
});

buscarSolicitud.addEventListener("input", (evento) => {
  renderizarSolicitudes(evento.target.value);
});
