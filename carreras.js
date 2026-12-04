const carrerasData = [
  {
    numero: 1,
    siglas: "PT",
    nombre: "PLATAFORMAS Y SERVICIOS DE TI - 1",
    ciclo: "TECNICO",
    turnos: "MAÑANA - TARDE - NOCHE"
  },
  {
    numero: 2,
    siglas: "CG",
    nombre: "COCINA Y SERVICIOS GASTRONÓMICOS 2",
    ciclo: "TECNICO",
    turnos: "MAÑANA - TARDE - NOCHE"
  },
  {
    numero: 3,
    siglas: "ES",
    nombre: "ESTILISMO",
    ciclo: "TECNICO",
    turnos: "MAÑANA Y NOCHE"
  },
  {
    numero: 4,
    siglas: "FP",
    nombre: "FABRICACIÓN DE PRENDAS DE VESTIR",
    ciclo: "TECNICO",
    turnos: "MAÑANA Y NOCHE"
  },
  {
    numero: 5,
    siglas: "SO",
    nombre: "SOLDADURA",
    ciclo: "TECNICO",
    turnos: "NOCHE"
  },
  {
    numero: 6,
    siglas: "MM",
    nombre: "MANTENIMIENTO DE MOTOS Y VEHICULOS AFINES",
    ciclo: "TECNICO",
    turnos: "MAÑANA Y NOCHE"
  },
  {
    numero: 7,
    siglas: "PI",
    nombre: "PANIFICACIÓN INDUSTRIAL - 3",
    ciclo: "TECNICO",
    turnos: "MAÑANA Y NOCHE"
  },
  {
    numero: 8,
    siglas: "ME",
    nombre: "MANTENIMIENTO DE SERVICIOS ELECTRICOS",
    ciclo: "TECNICO",
    turnos: "NOCHE"
  },
  {
    numero: 9,
    siglas: "AC",
    nombre: "ASISTENCIA EN CONTABILIDAD",
    ciclo: "AUXILIAR TECNICO",
    turnos: "MAÑANA Y NOCHE"
  },
  {
    numero: 10,
    siglas: "AA",
    nombre: "APOYO ADMINISTRATIVO",
    ciclo: "AUXILIAR TECNICO",
    turnos: "MAÑANA - TARDE - NOCHE"
  },
  {
    numero: 11,
    siglas: "OA",
    nombre: "OPERACIONES DE ALMACENAMIENTO",
    ciclo: "AUXILIAR TECNICO",
    turnos: "Por confirmar"
  },
  {
    numero: 12,
    siglas: "CM",
    nombre: "CONFECCIÓN DE ARTICULOS DE CUERO Y MARROQUERÍA",
    ciclo: "AUXILIAR TECNICO",
    turnos: "NOCHE"
  },
  {
    numero: 13,
    siglas: "SR",
    nombre: "SERVICIOS PARA RECEPCIÓN DE HOSTELERÍA",
    ciclo: "AUXILIAR TECNICO",
    turnos: "NOCHE"
  }
];

function cargarCarreras() {
  const grid = document.getElementById("grid-carreras");
  if (!grid) return;

  grid.innerHTML = carrerasData.map((c) => `
    <div class="tarjeta-item">
      <div class="tarjeta-cabecera">
        <span class="avatar-siglas">${c.siglas}</span>
        <div>
          <h3>${c.numero}. ${c.nombre}</h3>
          <span class="etiqueta-rol">Ciclo: ${c.ciclo}</span>
        </div>
      </div>
      <p class="tarjeta-detalle">Programa de estudios · Turnos: ${c.turnos}</p>
      <div class="tarjeta-pie">
        <span class="badge-turno">${c.turnos}</span>
        <a href="matricula.html" class="enlace-accion">Matricularme</a>
      </div>
    </div>
  `).join("");
}

document.addEventListener("DOMContentLoaded", cargarCarreras);