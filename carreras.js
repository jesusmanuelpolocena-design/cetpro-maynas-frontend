const carrerasData = [
  {
    siglas: "PT",
    nombre: "PLATAFORMA Y SERVICIOS DE TI",
    subtitulo: "Formación Técnica",
    area: "Soporte técnico, redes y desarrollo",
    turno: "Mañana / Tarde",
    duracion: "1 año",
    vacantes: "30 vacantes"
  },
  {
    siglas: "MP",
    nombre: "MECÁNICA DE PRODUCCIÓN",
    subtitulo: "Formación Técnica",
    area: "Procesos industriales y maquinaria",
    turno: "Mañana / Tarde",
    duracion: "1 año",
    vacantes: "30 vacantes"
  },
  {
    siglas: "PP",
    nombre: "PANIFICACIÓN Y PASTELERÍA",
    subtitulo: "Formación Técnica",
    area: "Producción de panes, tortas y postres",
    turno: "Mañana / Tarde",
    duracion: "1 año",
    vacantes: "30 vacantes"
  },
  {
    siglas: "SO",
    nombre: "SOLDADURA",
    subtitulo: "Formación Técnica",
    area: "Estructuras metálicas y uniones",
    turno: "Mañana / Tarde",
    duracion: "1 año",
    vacantes: "30 vacantes"
  },
  {
    siglas: "MA",
    nombre: "MARROQUINERÍA",
    subtitulo: "Formación Técnica",
    area: "Confección en cuero y afines",
    turno: "Mañana / Tarde",
    duracion: "1 año",
    vacantes: "30 vacantes"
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
          <h3>${c.nombre}</h3>
          <span class="etiqueta-rol">${c.subtitulo}</span>
        </div>
      </div>
      <p class="tarjeta-detalle">${c.area} · ${c.duracion} · ${c.vacantes}</p>
      <div class="tarjeta-pie">
        <span class="badge-turno">${c.turno}</span>
        <a href="matricula.html" class="enlace-accion">Postular</a>
      </div>
    </div>
  `).join("");
}

document.addEventListener("DOMContentLoaded", cargarCarreras);