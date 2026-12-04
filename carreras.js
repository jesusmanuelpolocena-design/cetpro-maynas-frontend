const carrerasData = [
  {
    numero: 1,
    siglas: "PT",
    nombre: "PLATAFORMAS Y SERVICIOS DE TI - 1",
    ciclo: "TECNICO",
    turnos: "MAÑANA - TARDE - NOCHE",
    duracion: "2 años (4 módulos)",
    modalidad: "Presencial",
    certificacion: "Título a nombre de la Nación como Técnico en Plataformas y Servicios de TI",
    requisitos: "DNI, partida de nacimiento o acta/certificado de estudios y ficha de matrícula.",
    descripcion: "Soporte técnico a usuarios, instalación y configuración de redes, administración de sistemas y desarrollo de aplicaciones web."
  },
  {
    numero: 2,
    siglas: "CG",
    nombre: "COCINA Y SERVICIOS GASTRONÓMICOS 2",
    ciclo: "TECNICO",
    turnos: "MAÑANA - TARDE - NOCHE",
    duracion: "2 años (4 módulos)",
    modalidad: "Presencial",
    certificacion: "Título a nombre de la Nación como Técnico en Cocina y Servicios Gastronómicos",
    requisitos: "DNI, partida de nacimiento o acta/certificado de estudios y ficha de matrícula.",
    descripcion: "Preparación de platos regionales, nacionales e internacionales, manipulación higiénica de alimentos y atención en servicios gastronómicos."
  },
  {
    numero: 3,
    siglas: "ES",
    nombre: "ESTILISMO",
    ciclo: "TECNICO",
    turnos: "MAÑANA Y NOCHE",
    duracion: "2 años (4 módulos)",
    modalidad: "Presencial",
    certificacion: "Título a nombre de la Nación como Técnico en Estilismo",
    requisitos: "DNI, partida de nacimiento o acta/certificado de estudios y ficha de matrícula.",
    descripcion: "Corte, colorimetría, peinados, cuidado capilar, estética personal y gestión de salón de belleza."
  },
  {
    numero: 4,
    siglas: "FP",
    nombre: "FABRICACIÓN DE PRENDAS DE VESTIR",
    ciclo: "TECNICO",
    turnos: "MAÑANA Y NOCHE",
    duracion: "2 años (4 módulos)",
    modalidad: "Presencial",
    certificacion: "Título a nombre de la Nación como Técnico en Fabricación de Prendas de Vestir",
    requisitos: "DNI, partida de nacimiento o acta/certificado de estudios y ficha de matrícula.",
    descripcion: "Patronaje, corte, ensamblaje y acabados de prendas de vestir con manejo de maquinaria textil industrial."
  },
  {
    numero: 5,
    siglas: "SO",
    nombre: "SOLDADURA",
    ciclo: "TECNICO",
    turnos: "NOCHE",
    duracion: "2 años (4 módulos)",
    modalidad: "Presencial",
    certificacion: "Título a nombre de la Nación como Técnico en Soldadura",
    requisitos: "DNI, partida de nacimiento o acta/certificado de estudios y ficha de matrícula.",
    descripcion: "Unión y corte de metales mediante procesos de soldadura, lectura de planos y normas de seguridad industrial."
  },
  {
    numero: 6,
    siglas: "MM",
    nombre: "MANTENIMIENTO DE MOTOS Y VEHICULOS AFINES",
    ciclo: "TECNICO",
    turnos: "MAÑANA Y NOCHE",
    duracion: "2 años (4 módulos)",
    modalidad: "Presencial",
    certificacion: "Título a nombre de la Nación como Técnico en Mantenimiento de Motos y Vehículos Afines",
    requisitos: "DNI, partida de nacimiento o acta/certificado de estudios y ficha de matrícula.",
    descripcion: "Diagnóstico, mantenimiento preventivo y correctivo del motor, sistema eléctrico, suspensión y frenos de motocicletas y vehículos afines."
  },
  {
    numero: 7,
    siglas: "PI",
    nombre: "PANIFICACIÓN INDUSTRIAL - 3",
    ciclo: "TECNICO",
    turnos: "MAÑANA Y NOCHE",
    duracion: "2 años (4 módulos)",
    modalidad: "Presencial",
    certificacion: "Título a nombre de la Nación como Técnico en Panificación Industrial",
    requisitos: "DNI, partida de nacimiento o acta/certificado de estudios y ficha de matrícula.",
    descripcion: "Elaboración a escala de panes especiales, bollería, pastelería fina y control de calidad en procesos de panificación."
  },
  {
    numero: 8,
    siglas: "ME",
    nombre: "MANTENIMIENTO DE SERVICIOS ELECTRICOS",
    ciclo: "TECNICO",
    turnos: "NOCHE",
    duracion: "2 años (4 módulos)",
    modalidad: "Presencial",
    certificacion: "Título a nombre de la Nación como Técnico en Mantenimiento de Servicios Eléctricos",
    requisitos: "DNI, partida de nacimiento o acta/certificado de estudios y ficha de matrícula.",
    descripcion: "Instalaciones eléctricas residenciales y comerciales, tableros, mantenimiento de equipos y prevención de riesgos eléctricos."
  },
  {
    numero: 9,
    siglas: "AC",
    nombre: "ASISTENCIA EN CONTABILIDAD",
    ciclo: "AUXILIAR TECNICO",
    turnos: "MAÑANA Y NOCHE",
    duracion: "1 año (2 módulos)",
    modalidad: "Presencial",
    certificacion: "Certificado de Auxiliar Técnico en Asistencia en Contabilidad",
    requisitos: "DNI, partida de nacimiento o acta/certificado de estudios y ficha de matrícula.",
    descripcion: "Registro de operaciones contables, documentación mercantil, planillas y apoyo en procesos administrativos-contables."
  },
  {
    numero: 10,
    siglas: "AA",
    nombre: "APOYO ADMINISTRATIVO",
    ciclo: "AUXILIAR TECNICO",
    turnos: "MAÑANA - TARDE - NOCHE",
    duracion: "1 año (2 módulos)",
    modalidad: "Presencial",
    certificacion: "Certificado de Auxiliar Técnico en Apoyo Administrativo",
    requisitos: "DNI, partida de nacimiento o acta/certificado de estudios y ficha de matrícula.",
    descripcion: "Gestión documentaria, atención al usuario, redacción administrativa y uso de herramientas ofimáticas."
  },
  {
    numero: 11,
    siglas: "OA",
    nombre: "OPERACIONES DE ALMACENAMIENTO",
    ciclo: "AUXILIAR TECNICO",
    turnos: "Por confirmar",
    duracion: "1 año (2 módulos)",
    modalidad: "Presencial",
    certificacion: "Certificado de Auxiliar Técnico en Operaciones de Almacenamiento",
    requisitos: "DNI, partida de nacimiento o acta/certificado de estudios y ficha de matrícula.",
    descripcion: "Recepción, clasificación, inventario, despacho y control de existencias en almacenes y centros logísticos."
  },
  {
    numero: 12,
    siglas: "CM",
    nombre: "CONFECCIÓN DE ARTICULOS DE CUERO Y MARROQUERÍA",
    ciclo: "AUXILIAR TECNICO",
    turnos: "NOCHE",
    duracion: "1 año (2 módulos)",
    modalidad: "Presencial",
    certificacion: "Certificado de Auxiliar Técnico en Confección de Artículos de Cuero y Marroquinería",
    requisitos: "DNI, partida de nacimiento o acta/certificado de estudios y ficha de matrícula.",
    descripcion: "Diseño básico, corte, costura y acabado de carteras, billeteras, correas y productos de marroquinería."
  },
  {
    numero: 13,
    siglas: "SR",
    nombre: "SERVICIOS PARA RECEPCIÓN DE HOSTELERÍA",
    ciclo: "AUXILIAR TECNICO",
    turnos: "NOCHE",
    duracion: "1 año (2 módulos)",
    modalidad: "Presencial",
    certificacion: "Certificado de Auxiliar Técnico en Servicios para Recepción de Hostelería",
    requisitos: "DNI, partida de nacimiento o acta/certificado de estudios y ficha de matrícula.",
    descripcion: "Atención al huésped, reservas, check-in y check-out, protocolo de servicio y coordinación hotelera."
  }
];

function abrirModalCarrera(carrera) {
  const modal = document.getElementById("modal-carrera");
  if (!modal) return;

  document.getElementById("modal-siglas").textContent = carrera.siglas;
  document.getElementById("modal-ciclo").textContent = "CICLO: " + carrera.ciclo;
  document.getElementById("modal-titulo").textContent = carrera.numero + ". " + carrera.nombre;
  document.getElementById("modal-descripcion").textContent = carrera.descripcion;
  document.getElementById("modal-turnos").textContent = carrera.turnos;
  document.getElementById("modal-duracion").textContent = carrera.duracion;
  document.getElementById("modal-modalidad").textContent = carrera.modalidad;
  document.getElementById("modal-certificacion").textContent = carrera.certificacion;
  document.getElementById("modal-requisitos").textContent = carrera.requisitos;

  const btnMatricula = document.getElementById("modal-btn-matricula");
  if (btnMatricula) {
    btnMatricula.href = "matricula.html?carrera=" + encodeURIComponent(carrera.nombre);
  }

  modal.classList.add("activo");
  modal.setAttribute("aria-hidden", "false");
}

function cerrarModalCarrera() {
  const modal = document.getElementById("modal-carrera");
  if (!modal) return;

  modal.classList.remove("activo");
  modal.setAttribute("aria-hidden", "true");
}

function cargarCarreras() {
  const grid = document.getElementById("grid-carreras");
  if (!grid) return;

  const tarjetas = carrerasData.map(function (c, index) {
    return (
      '<div class="tarjeta-item" role="button" tabindex="0" data-index="' + index + '" title="Haz clic para ver información de la carrera">' +
        '<div class="tarjeta-cabecera">' +
          '<span class="avatar-siglas">' + c.siglas + '</span>' +
          '<div>' +
            '<h3>' + c.numero + ". " + c.nombre + '</h3>' +
            '<span class="etiqueta-rol">Ciclo: ' + c.ciclo + '</span>' +
          '</div>' +
        '</div>' +
        '<p class="tarjeta-detalle">Duración: ' + c.duracion + " · Turnos: " + c.turnos + '</p>' +
        '<div class="tarjeta-pie">' +
          '<span class="badge-turno">' + c.turnos + '</span>' +
          '<button type="button" class="btn-ver-info" data-index="' + index + '">Ver información</button>' +
        '</div>' +
      '</div>'
    );
  });

  grid.innerHTML = tarjetas.join("");

  grid.querySelectorAll(".tarjeta-item").forEach(function (tarjeta) {
    const idx = Number(tarjeta.dataset.index);
    const carrera = carrerasData[idx];

    tarjeta.addEventListener("click", function (e) {
      if (e.target.closest("a")) return;
      abrirModalCarrera(carrera);
    });

    tarjeta.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        abrirModalCarrera(carrera);
      }
    });
  });

  const modal = document.getElementById("modal-carrera");
  const btnCerrar = document.getElementById("modal-cerrar");

  if (btnCerrar) {
    btnCerrar.addEventListener("click", cerrarModalCarrera);
  }

  if (modal) {
    modal.addEventListener("click", function (e) {
      if (e.target === modal) cerrarModalCarrera();
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") cerrarModalCarrera();
  });
}

document.addEventListener("DOMContentLoaded", cargarCarreras);