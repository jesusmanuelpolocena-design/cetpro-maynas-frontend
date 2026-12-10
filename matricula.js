const API_URL = "https://cetpro-maynas-api.onrender.com";

const formulario = document.getElementById("formInscripcion");
const selectorCarrera = document.getElementById("carrera");
const selectorModulo = document.getElementById("modulo");
const selectorTurno = document.getElementById("turno");
const botonEnviar = document.getElementById("enviar");
const mensaje = document.getElementById("mensaje");
let carreras = [];
let inscripcionAbierta = true;

// Permite mostrar los módulos cuando la API desplegada aún no los incluye.
const MODULOS_POR_CARRERA = {
  1: [
    "MÓDULO I: MANTENIMIENTO Y REPARACIÓN DE SISTEMAS INFORMÁTICOS Y DE SERVICIO FUNCIONAL.",
    "MÓDULO II: CONTROL DE RIESGOS Y ADMINISTRACIÓN DE CENTRO DE PROCESAMIENTO DE DATOS (CPD)",
    "MÓDULO III: DESARROLLO DE SISTEMAS DE TI Y BASE DE DATOS",
    "MÓDULO IV: ADMINISTRACIÓN DE PLATAFORMAS TI"
  ],
  2: [
    "MÓDULO I: ORGANIZACIÓN Y GESTIÓN DEL ÁREA DE COCINA",
    "MÓDULO II: GESTIÓN DE INSUMOS DEL ÁREA DE COCINA",
    "MÓDULO III: PREPARACIONES CULINARIAS",
    "MÓDULO IV: SERVICIOS GASTRONÓMICOS"
  ],
  3: [
    "MÓDULO I: CORTES, BARBERÍA, PEINADOS Y POSTIZOS",
    "MÓDULO II: TRATAMIENTO CAPILAR, TINTURACIÓN, ONDULACIÓN Y LACEADO",
    "MÓDULO III: MAQUILLAJE INTEGRAL",
    "MÓDULO IV: MANICURE Y PEDICURE"
  ],
  4: [
    "MÓDULO I: CONTROL DE CALIDAD DE LA PRODUCCIÓN DE PRENDAS DE VESTIR",
    "MÓDULO II: TÉCNICAS DE TRAZADO, TENDIDO Y CORTE DE PRENDAS DE VESTIR.",
    "MÓDULO III: TÉCNICAS DE CONFECCIÓN DE PRENDAS DE VESTIR",
    "MÓDULO IV: TÉCNICAS DE PROCESO DE ACABADOS EN PRENDAS DE VESTIR"
  ],
  5: [
    "MÓDULO I: DIBUJO DE PLANOS EN SOLDADURA",
    "MÓDULO II: HABILITADO DE MATERIALES EN SOLDADURA",
    "MÓDULO III: PROCESOS DE SOLDADURA I",
    "MÓDULO IV: PROCESOS DE SOLDADURA II"
  ],
  6: [
    "MÓDULO I: MANTENIMIENTO DE MOTORES DE COMBUSTIÓN INTERNA Y AFINAMIENTO DE MOTORES GASOLINEROS Y FULL INYECCIÓN",
    "MÓDULO II: DIAGNÓSTICO Y MANTENIMIENTO DE SISTEMAS PRINCIPALES; ALIMENTACIÓN, REFRIGERACIÓN, LUBRICACIÓN, DISTRIBUCIÓN DEL MOTOR",
    "MÓDULO III: MANTENIMIENTO DEL SISTEMA ELÉCTRICO CARGA ARRANQUE Y CIRCUITOS AUXILIARES ELÉCTRICOS",
    "MÓDULO IV: MANTENIMIENTO Y REPARACIÓN DEL SISTEMA DE TRANSMISIÓN, SUSPENSIÓN, FRENO Y DIRECCIÓN."
  ],
  7: [
    "MÓDULO I: ACONDICIONAMIENTO, MEZCLADO Y TÉCNICAS DE BIOTECNOLOGÍA EN PRODUCTOS DE PANADERÍA Y PASTELERÍA",
    "MÓDULO II: TÉCNICAS DE FORMADO, TRATAMIENTO TÉRMICO Y PRESENTACIÓN DE PRODUCTOS DE PANADERÍA Y PASTELERÍA",
    "MÓDULO III: ACABADOS DE PRODUCTOS DE PANIFICACIÓN",
    "MÓDULO IV: ENVASADO Y CONTROL DE CALIDAD DE PRODUCTOS DE PANIFICACIÓN INDUSTRIAL"
  ],
  8: [
    "MÓDULO I: IMPLEMENTACIÓN Y OPERATIVIDAD DE SISTEMAS ELÉCTRICOS",
    "MÓDULO II: INSTALACIÓN Y MANTENIMIENTO DE SISTEMAS ELÉCTRICOS Y ELECTRÓNICOS.",
    "MÓDULO III: INSTALACIÓN Y MANTENIMIENTO DE SUMINISTRO ELÉCTRICO I",
    "MÓDULO IV: INSTALACIÓN Y MANTENIMIENTO DE SUMINISTRO ELÉCTRICO I"
  ],
  9: [
    "MÓDULO 1: PROCESOS DE CONTABILIDAD Y FINANZAS I.",
    "MÓDULO 2: PROCESOS DE CONTABILIDAD Y FINANZAS II."
  ],
  10: [
    "MÓDULO 1: REDACCIÓN Y TRÁMITE DOCUMENTARIO",
    "MÓDULO 2: PROCESAMIENTO Y ARCHIVO DOCUMENTARIO"
  ],
  11: [
    "MÓDULO 1: ACTIVIDADES DE ALMACENAMIENTO",
    "MÓDULO 2: ALMACENAMIENTO DE LOS PRODUCTOS"
  ],
  12: [
    "MÓDULO 1: TÉCNICAS BÁSICAS DE CONFECCIÓN DE ARTÍCULOS DE CUERO Y MARROQUINERÍA",
    "MÓDULO 2: ARMADO Y ACABADO DE ARTÍCULOS DE CUERO Y MARROQUINERÍA"
  ],
  13: [
    "MÓDULO 1: ORGANIZACIÓN PARA EL SERVICIO HOSTELERO.",
    "MÓDULO 2: ATENCIÓN Y GESTIÓN HOSTELERA"
  ]
};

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
    const gruposCarreras = [
      { ciclo: "TECNICO", etiqueta: "Técnico", carreras: [] },
      { ciclo: "AUXILIAR TECNICO", etiqueta: "Auxiliar Técnico", carreras: [] },
      { ciclo: "OTROS", etiqueta: "Otros programas", carreras: [] }
    ];

    carreras.forEach((carrera) => {
      const ciclo = String(carrera.ciclo || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toUpperCase()
        .trim();
      const grupo = ciclo.includes("AUXILIAR")
        ? gruposCarreras[1]
        : ciclo === "TECNICO"
          ? gruposCarreras[0]
          : gruposCarreras[2];
      grupo.carreras.push(carrera);
    });

    gruposCarreras.forEach((grupo) => {
      if (grupo.carreras.length === 0) return;

      const optgroup = document.createElement("optgroup");
      optgroup.label = grupo.etiqueta;
      grupo.carreras.forEach((carrera) => {
        const opcion = document.createElement("option");
        opcion.value = carrera.id_carrera;
        opcion.textContent = carrera.nombre;
        optgroup.appendChild(opcion);
      });
      selectorCarrera.appendChild(optgroup);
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

  const modulos = Array.isArray(carrera.modulos) && carrera.modulos.length > 0
    ? carrera.modulos
    : MODULOS_POR_CARRERA[carrera.id_carrera] || [];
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
  botonEnviar.disabled = !inscripcionAbierta || !selectorCarrera.value || !selectorModulo.value || !selectorTurno.value;
}

async function cargarConfiguracionPublica() {
  try {
    const respuesta = await fetch(`${API_URL}/api/configuracion-publica`);
    if (!respuesta.ok) throw new Error(`El servidor respondió HTTP ${respuesta.status}.`);
    const configuracion = await respuesta.json();
    const formatoFecha = (fecha) => {
      if (!fecha) return "";
      const [anio, mes, dia] = fecha.split("-").map(Number);
      return new Date(anio, mes - 1, dia).toLocaleDateString("es-PE");
    };

    const fechas = document.getElementById("fechasConvocatoria");
    if (configuracion.fecha_inicio_matricula || configuracion.fecha_fin_matricula) {
      const inicio = formatoFecha(configuracion.fecha_inicio_matricula);
      const fin = formatoFecha(configuracion.fecha_fin_matricula);
      const textoFechas = inicio && fin
        ? `Inscripciones: ${inicio} al ${fin}.`
        : inicio
          ? `Inscripciones desde el ${inicio}.`
          : `Inscripciones hasta el ${fin}.`;
      fechas.textContent = textoFechas;
      fechas.hidden = false;
    }

    const anuncio = document.getElementById("anuncioConvocatoria");
    if (configuracion.anuncio_activo && configuracion.anuncio_contenido) {
      const titulo = document.createElement("strong");
      titulo.textContent = configuracion.anuncio_titulo || "Anuncio institucional";
      const contenido = document.createElement("p");
      contenido.textContent = configuracion.anuncio_contenido;
      anuncio.replaceChildren(titulo, contenido);
      anuncio.hidden = false;
    }

    const hoy = new Date();
    const fechaActual = [
      hoy.getFullYear(),
      String(hoy.getMonth() + 1).padStart(2, "0"),
      String(hoy.getDate()).padStart(2, "0")
    ].join("-");
    const fechaInicio = configuracion.fecha_inicio_matricula;
    const fechaFin = configuracion.fecha_fin_matricula;
    if (fechaInicio && fechaActual < fechaInicio) {
      inscripcionAbierta = false;
      mostrarMensaje(`Las inscripciones abrirán el ${formatoFecha(fechaInicio)}.`, "error");
    } else if (fechaFin && fechaActual > fechaFin) {
      inscripcionAbierta = false;
      mostrarMensaje("El periodo de inscripción ya finalizó.", "error");
    }
    actualizarBoton();
  } catch (error) {
    console.error("No se pudo cargar la configuración pública:", error);
  }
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

    const carreraElegida = carreras.find((carrera) =>
      String(carrera.id_carrera) === selectorCarrera.value
    );
    const turnoElegido = carreraElegida && Array.isArray(carreraElegida.turnos)
      ? carreraElegida.turnos.find((turno) => String(turno.id_turno) === selectorTurno.value)
      : null;
    if (!resultado.codigo_seguimiento || !carreraElegida || !turnoElegido) {
      throw new Error("La solicitud fue recibida, pero no se pudo preparar la página de confirmación. Comunícate con CETPRO Maynas.");
    }

    const parametros = new URLSearchParams({
      codigo: resultado.codigo_seguimiento,
      carrera: carreraElegida.nombre,
      modulo: selectorModulo.value,
      turno: turnoElegido.nombre_turno
    });
    const urlConfirmacion = `confirmacion-inscripcion.html?${parametros.toString()}`;
    window.location.assign(urlConfirmacion);
  } catch (error) {
    mostrarMensaje(error.message || "No se pudo enviar la solicitud. Intenta nuevamente.", "error");
  } finally {
    botonEnviar.textContent = "Enviar solicitud de inscripción";
    actualizarBoton();
  }
});

cargarCarreras();
cargarConfiguracionPublica();
