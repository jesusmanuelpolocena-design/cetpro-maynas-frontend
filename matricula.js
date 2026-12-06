const API_URL = "https://cetpro-maynas-api.onrender.com";

const formulario = document.getElementById("formInscripcion");
const selectorCarrera = document.getElementById("carrera");
const selectorModulo = document.getElementById("modulo");
const selectorTurno = document.getElementById("turno");
const botonEnviar = document.getElementById("enviar");
const mensaje = document.getElementById("mensaje");
let carreras = [];

function mostrarMensaje(texto, tipo) {
  mensaje.textContent = texto;
  mensaje.className = `mensaje visible ${tipo}`;
}

async function cargarCarreras() {
  try {
    const respuesta = await fetch(`${API_URL}/api/carreras`);
    if (!respuesta.ok) throw new Error(`El servidor respondió HTTP ${respuesta.status}.`);

    const datos = await respuesta.json();
    if (!Array.isArray(datos) || datos.length === 0) {
      throw new Error("No hay especialidades disponibles en este momento.");
    }

    carreras = datos;
    selectorCarrera.innerHTML = '<option value="">Selecciona una especialidad...</option>';
    carreras.forEach((carrera) => {
      const opcion = document.createElement("option");
      opcion.value = carrera.id_carrera;
      opcion.textContent = carrera.nombre;
      selectorCarrera.appendChild(opcion);
    });
    selectorCarrera.disabled = false;

    const carreraSolicitada = new URLSearchParams(window.location.search).get("carrera");
    const seleccionInicial = carreras.find((carrera) =>
      String(carrera.id_carrera) === carreraSolicitada ||
      carrera.nombre.toLowerCase() === (carreraSolicitada || "").toLowerCase()
    );
    if (seleccionInicial) {
      selectorCarrera.value = seleccionInicial.id_carrera;
      cargarTurnos();
      cargarModulos();
    }
    actualizarBoton();
  } catch (error) {
    selectorCarrera.innerHTML = '<option value="">No se pudieron cargar las especialidades</option>';
    mostrarMensaje(`${error.message} Intenta recargar la página o comunícate con CETPRO Maynas.`, "error");
  }
}

function cargarTurnos() {
  const carrera = carreras.find((item) => String(item.id_carrera) === selectorCarrera.value);
  selectorTurno.innerHTML = '<option value="">Selecciona un turno...</option>';

  if (!carrera) {
    selectorTurno.disabled = true;
    actualizarBoton();
    return;
  }

  const turnos = Array.isArray(carrera.turnos) ? carrera.turnos : [];
  turnos.forEach((turno) => {
    const opcion = document.createElement("option");
    opcion.value = turno.id_turno;
    opcion.textContent = `${turno.nombre_turno} (${turno.vacantes} vacantes)`;
    opcion.disabled = Number(turno.vacantes) <= 0;
    selectorTurno.appendChild(opcion);
  });

  if (turnos.length === 0) {
    selectorTurno.innerHTML = '<option value="">No hay turnos publicados</option>';
    selectorTurno.disabled = true;
  } else {
    selectorTurno.disabled = false;
  }
  actualizarBoton();
}

function cargarModulos() {
  const carrera = carreras.find((item) => String(item.id_carrera) === selectorCarrera.value);
  selectorModulo.innerHTML = '<option value="">Selecciona un módulo...</option>';

  if (!carrera) {
    selectorModulo.innerHTML = '<option value="">Primero elige una especialidad</option>';
    selectorModulo.disabled = true;
    actualizarBoton();
    return;
  }

  const modulos = Array.isArray(carrera.modulos) ? carrera.modulos : [];
  modulos.forEach((modulo) => {
    const opcion = document.createElement("option");
    opcion.value = modulo;
    opcion.textContent = modulo;
    selectorModulo.appendChild(opcion);
  });

  if (modulos.length === 0) {
    selectorModulo.innerHTML = '<option value="">No hay módulos publicados para esta especialidad</option>';
    selectorModulo.disabled = true;
  } else {
    selectorModulo.disabled = false;
  }
  actualizarBoton();
}

function actualizarBoton() {
  botonEnviar.disabled = !selectorCarrera.value || !selectorModulo.value || !selectorTurno.value;
}

selectorCarrera.addEventListener("change", () => {
  cargarTurnos();
  cargarModulos();
});
selectorTurno.addEventListener("change", actualizarBoton);
selectorModulo.addEventListener("change", actualizarBoton);

formulario.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  if (!formulario.reportValidity()) return;

  botonEnviar.disabled = true;
  botonEnviar.textContent = "Enviando solicitud...";
  mensaje.className = "mensaje";

  const datos = {
    nombres: document.getElementById("nombres").value.trim(),
    apellidos: document.getElementById("apellidos").value.trim(),
    correo: document.getElementById("correo").value.trim(),
    telefono: document.getElementById("celular").value.trim(),
    id_carrera: Number(selectorCarrera.value),
    id_turno: Number(selectorTurno.value),
    modulo: selectorModulo.value
  };

  try {
    const respuesta = await fetch(`${API_URL}/api/solicitudes-inscripcion`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos)
    });
    const resultado = await respuesta.json();
    if (!respuesta.ok) throw new Error(resultado.error || `El servidor respondió HTTP ${respuesta.status}.`);

    mostrarMensaje(
      `Solicitud enviada correctamente. Tu código de seguimiento es ${resultado.codigo_seguimiento}. Esta solicitud no reserva una vacante; la institución se comunicará contigo para confirmarla.`,
      "exito"
    );
    formulario.reset();
    selectorTurno.innerHTML = '<option value="">Primero elige una especialidad</option>';
    selectorTurno.disabled = true;
    selectorModulo.innerHTML = '<option value="">Primero elige una especialidad</option>';
    selectorModulo.disabled = true;
  } catch (error) {
    mostrarMensaje(error.message || "No se pudo enviar la solicitud. Intenta nuevamente.", "error");
  } finally {
    botonEnviar.textContent = "Enviar solicitud de inscripción";
    actualizarBoton();
  }
});

cargarCarreras();
