const vistaLogin = document.getElementById("vistaLogin");
const vistaAlumnos = document.getElementById("vistaAlumnos");
const formLogin = document.getElementById("formLoginPersonal");
const errorLogin = document.getElementById("errorLogin");
const bienvenida = document.getElementById("bienvenidaPersonal");
const btnCerrarSesion = document.getElementById("btnCerrarSesion");
const buscarAlumno = document.getElementById("buscarAlumno");
const cuerpoTabla = document.getElementById("cuerpoTablaAlumnos");

const CLAVE_SESION = "cetpro_sesion_personal";

// Credenciales de prueba: cámbialas o muévelas a tu backend antes de publicar
const CUENTAS_AUTORIZADAS = [
  { usuario: "CetproMaynas", clave: "Maynas1310", nombre: "Coordinación Académica" }
];

const ALUMNOS_EJEMPLO = [
  { dni: "74125896", nombre: "QUISPE TORRES VALERIA", carrera: "Plataformas y Servicios TI", turno: "Mañana", estado: "Matriculado" },
  { dni: "70984512", nombre: "SANDOVAL RIOS KEVIN", carrera: "Soporte Técnico", turno: "Tarde", estado: "Matriculado" },
  { dni: "75319024", nombre: "MACAHUACHI LOPEZ DAYANA", carrera: "Asistente de Contabilidad", turno: "Noche", estado: "Pendiente" }
];

function obtenerAlumnosRegistrados() {
  const guardados = JSON.parse(localStorage.getItem("cetpro_maynas_alumnos") || "null");
  if (Array.isArray(guardados) && guardados.length > 0) {
    return guardados;
  }
  return ALUMNOS_EJEMPLO;
}

function escaparTexto(texto) {
  const div = document.createElement("div");
  div.textContent = texto ?? "";
  return div.innerHTML;
}

function renderizarAlumnos(filtro = "") {
  const texto = filtro.trim().toLowerCase();
  const alumnos = obtenerAlumnosRegistrados().filter((item) =>
    `${item.dni} ${item.nombre} ${item.carrera} ${item.turno}`.toLowerCase().includes(texto)
  );

  cuerpoTabla.innerHTML = "";

  if (alumnos.length === 0) {
    cuerpoTabla.innerHTML = `<tr><td colspan="5">No se encontraron alumnos registrados.</td></tr>`;
    return;
  }

  alumnos.forEach((alumno) => {
    const fila = document.createElement("tr");
    fila.innerHTML = `
      <td>${escaparTexto(alumno.dni)}</td>
      <td>${escaparTexto(alumno.nombre)}</td>
      <td>${escaparTexto(alumno.carrera)}</td>
      <td>${escaparTexto(alumno.turno)}</td>
      <td><span class="badge">${escaparTexto(alumno.estado || "Registrado")}</span></td>
    `;
    cuerpoTabla.appendChild(fila);
  });
}

function mostrarEstadoSesion() {
  const sesion = JSON.parse(sessionStorage.getItem(CLAVE_SESION) || "null");
  if (sesion) {
    vistaLogin.hidden = true;
    vistaAlumnos.hidden = false;
    bienvenida.textContent = `Sesión iniciada como: ${sesion.nombre}`;
    renderizarAlumnos(buscarAlumno.value);
  } else {
    vistaLogin.hidden = false;
    vistaAlumnos.hidden = true;
  }
}

formLogin.addEventListener("submit", (e) => {
  e.preventDefault();
  const usuarioIngresado = document.getElementById("usuarioPersonal").value.trim();
  const claveIngresada = document.getElementById("clavePersonal").value;

  const cuenta = CUENTAS_AUTORIZADAS.find(
    (c) => c.usuario === usuarioIngresado && c.clave === claveIngresada
  );

  if (!cuenta) {
    errorLogin.textContent = "Usuario o contraseña incorrectos.";
    errorLogin.hidden = false;
    return;
  }

  errorLogin.hidden = true;
  sessionStorage.setItem(CLAVE_SESION, JSON.stringify({ usuario: cuenta.usuario, nombre: cuenta.nombre }));
  formLogin.reset();
  mostrarEstadoSesion();
});

btnCerrarSesion.addEventListener("click", () => {
  sessionStorage.removeItem(CLAVE_SESION);
  mostrarEstadoSesion();
});

buscarAlumno.addEventListener("input", (e) => {
  renderizarAlumnos(e.target.value);
});

mostrarEstadoSesion();