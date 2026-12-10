const lista = document.getElementById("listaDocentes");
const buscar = document.getElementById("buscarDocente");
const resumen = document.getElementById("resumenDocentes");

const DOCENTES_INICIALES = [
  { nombre: "HINOJOSA CHAVEZ JORGE RUPERTO", cargo: "Jerárquico", especialidad: "Director" },
  { nombre: "RENGIFO PINEDO MARIESTHELL", cargo: "Jerárquico", especialidad: "Coordinadora Académica", turno: "Mañana" },
  { nombre: "LOPEZ NARO MARA YADIRA", cargo: "Jerárquico", especialidad: "Coordinadora Académica", turno: "Tarde" },
  { nombre: "GOMEZ SILVA ROCIO DEL PILAR", cargo: "Administrativo", especialidad: "Secretaria", turno: "Mañana" },
  { nombre: "FLORES CORDOVA SELVA", cargo: "Administrativo", especialidad: "Secretaria", turno: "Tarde" },
  { nombre: "LAVINTO TORRES JUAN HOLMEDO", cargo: "Administrativo", especialidad: "Personal de servicio", turno: "Mañana" },
  { nombre: "GUERRA MORI ORLANDO MANUEL", cargo: "Administrativo", especialidad: "Personal de servicio", turno: "Tarde" },
  { nombre: "ASPAJO VASQUEZ ROBERTO ENRIQUE", cargo: "Administrativo", especialidad: "Personal de servicio", turno: "Noche" },
  { nombre: "INGA VASQUEZ VALENTINA CESILIA", cargo: "Docente", especialidad: "Fabricación de prendas de vestir", turno: "Mañana" },
  { nombre: "LOPEZ CANAYO NEYBA", cargo: "Docente", especialidad: "Fabricación de prendas de vestir", turno: "Noche" },
  { nombre: "TELLO HIDALGO ROCIO", cargo: "Docente", especialidad: "Estampado de prendas de vestir", turno: "Noche" },
  { nombre: "RUIZ RIOS ZOILA HURI", cargo: "Docente", especialidad: "Recepción para servicios de hostelería", turno: "Mañana" },
  { nombre: "ALVAREZ SANTILLAN EDUARDO", cargo: "Docente", especialidad: "Recepción para servicios de hostelería", turno: "Noche" },
  { nombre: "SILVA PALIZA CLAUDIA VERONIKA", cargo: "Docente", especialidad: "Panificación industrial", turno: "Mañana" },
  { nombre: "RUIZ VASQUEZ SEGUNDO MILTON CESAR", cargo: "Docente", especialidad: "Panificación industrial", turno: "Noche" },
  { nombre: "PAREDES LOPEZ DIANA CAROLINA", cargo: "Docente", especialidad: "Cocina", turno: "Mañana" },
  { nombre: "GUERRA AGUILAR MIRTHA MARINA", cargo: "Docente", especialidad: "Cocina", turno: "Noche" },
  { nombre: "PANDURO PINEDO ROCIO ALDRIANA", cargo: "Docente", especialidad: "Estilismo", turno: "Mañana" },
  { nombre: "ESCOBEDO SHIHUANGO YADIRA BRIGITH", cargo: "Docente", especialidad: "Estilismo", turno: "Noche" },
  { nombre: "RENGIFO CASTILLO RUBELA", cargo: "Docente", especialidad: "Apoyo administrativo", turno: "Mañana" },
  { nombre: "MACEDO PINEDO JUAN CARLOS", cargo: "Docente", especialidad: "Apoyo administrativo", turno: "Tarde" },
  { nombre: "LOPEZ NARO KARLA VERONICA", cargo: "Docente", especialidad: "Apoyo administrativo", turno: "Noche" },
  { nombre: "TRIGOSO LOPEZ PAOLA EMIRA", cargo: "Docente", especialidad: "Asistencia en contabilidad", turno: "Mañana" },
  { nombre: "NUÑEZ LACHOS LINDA MEYRI", cargo: "Docente", especialidad: "Asistencia en contabilidad", turno: "Mañana" },
  { nombre: "HUANUIRI AHUANARI HITLER LADISLAO", cargo: "Docente", especialidad: "Asistencia en contabilidad", turno: "Noche" },
  { nombre: "FLORES TELLO OLGA", cargo: "Docente", especialidad: "Mecánica de motos y vehículos afines", turno: "Mañana" },
  { nombre: "ARMAS CHAVEZ ROMULO", cargo: "Docente", especialidad: "Mantenimiento de motos y vehículos afines", turno: "Noche" },
  { nombre: "LOYOLA SAAVEDRA EMERSON", cargo: "Docente", especialidad: "Bar y coctelería", turno: "Noche" },
  { nombre: "MARIN APAGUEÑO LADMARLOP", cargo: "Docente", especialidad: "Mantenimiento de sistemas eléctricos", turno: "Noche" },
  { nombre: "LLERENA DIAZ MARCO ANTONIO", cargo: "Docente", especialidad: "Soldadura", turno: "Mañana" },
  { nombre: "VASQUEZ VALDERRAMA GRACIELA", cargo: "Docente", especialidad: "Soldadura", turno: "Noche" },
  { nombre: "SIAS MONTESINOS LESLIA ENITH", cargo: "Docente", especialidad: "Plataforma y servicios de tecnologías de la información", turno: "Mañana" },
  { nombre: "VILCHEZ ESCOBEDO ENRIQUE ROBERTO", cargo: "Docente", especialidad: "Plataforma y servicios de tecnologías de la información", turno: "Noche" },
  { nombre: "RODRIGUEZ ACOSTA DANIELA CRUZ", cargo: "Docente", especialidad: "Plataforma y servicios de tecnologías de la información", turno: "Mañana" },
  { nombre: "RODRIGUEZ ALVA GISELA", cargo: "Docente", especialidad: "Plataforma y servicios de tecnologías de la información", turno: "Noche" },
  { nombre: "RUIZ ASIU TONY HAROLD", cargo: "Docente", especialidad: "Soporte técnico" }
];

let docentes = [...DOCENTES_INICIALES];

function escaparTexto(texto) {
  const div = document.createElement("div");
  div.textContent = texto;
  return div.innerHTML;
}

function obtenerIniciales(nombreCompleto) {
  const partes = nombreCompleto.trim().split(/\s+/);
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
}

function renderizarDocentes() {
  lista.innerHTML = "";
  const termino = buscar ? buscar.value.trim().toLowerCase() : "";
  const filtrados = docentes.filter((docente) => {
    const texto = `${docente.nombre} ${docente.cargo} ${docente.especialidad} ${docente.turno || ""}`.toLowerCase();
    return texto.includes(termino);
  });

  const director = filtrados.find((docente) =>
    docente.especialidad.toLowerCase() === "director"
  );

  if (director) {
    const seccion = document.createElement("section");
    seccion.className = "grupo-docentes director-docentes";
    seccion.innerHTML = `
      <div class="grid-docentes"></div>
    `;

    const grid = seccion.querySelector(".grid-docentes");
    const card = document.createElement("article");
    card.className = "tarjeta-docente";
    card.innerHTML = `
      <div class="docente-cabecera">
        <div class="docente-avatar coordinador">
          ${escaparTexto(obtenerIniciales(director.nombre))}
        </div>
        <div>
          <h3>${escaparTexto(director.nombre)}</h3>
          <span class="docente-cargo coordinador">
            ${escaparTexto(director.cargo || "Jerárquico")}
          </span>
        </div>
      </div>
      <p>${escaparTexto(director.especialidad)}</p>
    `;
    grid.appendChild(card);
    lista.appendChild(seccion);
  }

  const grupos = [
    { nombre: "Turno Mañana", clave: "Mañana" },
    { nombre: "Turno Tarde", clave: "Tarde" },
    { nombre: "Turno Noche", clave: "Noche" }
  ];

  grupos.forEach((grupo) => {
    const integrantes = filtrados.filter((docente) =>
      docente.turno === grupo.clave && docente.especialidad.toLowerCase() !== "director"
    );

    if (integrantes.length === 0) return;

    const seccion = document.createElement("section");
    seccion.className = "grupo-docentes";
    seccion.innerHTML = `
      <div class="titulo-grupo-docentes">
        <h2>${grupo.nombre}</h2>
        <span>${integrantes.length} integrante${integrantes.length === 1 ? "" : "s"}</span>
      </div>
      <div class="grid-docentes"></div>
    `;

    const grid = seccion.querySelector(".grid-docentes");

    integrantes.forEach((docente) => {
      const esCoordinadora = docente.especialidad && docente.especialidad.toLowerCase().includes("coordinadora");
      const card = document.createElement("article");
      card.className = "tarjeta-docente";
      card.innerHTML = `
        <div class="docente-cabecera">
          <div class="docente-avatar ${esCoordinadora ? "coordinador" : ""}">
            ${escaparTexto(obtenerIniciales(docente.nombre))}
          </div>
          <div>
            <h3>${escaparTexto(docente.nombre)}</h3>
            <span class="docente-cargo ${esCoordinadora ? "coordinador" : ""}">
              ${escaparTexto(docente.cargo || "Docente")}
            </span>
          </div>
        </div>
        <p>${escaparTexto(docente.especialidad)}</p>
        ${docente.turno ? `<span class="badge-turno">Turno ${escaparTexto(docente.turno)}</span>` : ""}
      `;
      grid.appendChild(card);
    });

    lista.appendChild(seccion);
  });

  const integrantesSinTurno = filtrados.filter((docente) =>
    !docente.turno && docente.especialidad.toLowerCase() !== "director"
  );

  if (integrantesSinTurno.length > 0) {
    const seccion = document.createElement("section");
    seccion.className = "grupo-docentes integrantes-sin-turno";
    seccion.innerHTML = '<div class="grid-docentes"></div>';
    const grid = seccion.querySelector(".grid-docentes");

    integrantesSinTurno.forEach((docente) => {
      const esCoordinadora = docente.especialidad && docente.especialidad.toLowerCase().includes("coordinadora");
      const card = document.createElement("article");
      card.className = "tarjeta-docente";
      card.innerHTML = `
        <div class="docente-cabecera">
          <div class="docente-avatar ${esCoordinadora ? "coordinador" : ""}">
            ${escaparTexto(obtenerIniciales(docente.nombre))}
          </div>
          <div>
            <h3>${escaparTexto(docente.nombre)}</h3>
            <span class="docente-cargo ${esCoordinadora ? "coordinador" : ""}">
              ${escaparTexto(docente.cargo || "Docente")}
            </span>
          </div>
        </div>
        <p>${escaparTexto(docente.especialidad)}</p>
      `;
      grid.appendChild(card);
    });

    lista.appendChild(seccion);
  }

  if (filtrados.length === 0) {
    lista.innerHTML = '<p class="sin-resultados">No se encontraron docentes con esa búsqueda.</p>';
  }

  if (resumen) {
    resumen.textContent = termino
      ? `${filtrados.length} docente${filtrados.length === 1 ? "" : "s"} encontrado${filtrados.length === 1 ? "" : "s"}`
      : `${docentes.length} integrantes conforman la plana docente y administrativa.`;
  }
}

if (buscar) buscar.addEventListener("input", renderizarDocentes);

async function cargarDocentesPublicos() {
  let huboError = false;
  try {
    const respuesta = await fetch("https://cetpro-maynas-api.onrender.com/api/docentes");
    const resultado = await respuesta.json();
    if (!respuesta.ok || !Array.isArray(resultado)) {
      throw new Error(resultado.error || `El servidor respondió HTTP ${respuesta.status}.`);
    }
    docentes = resultado;
  } catch (error) {
    console.error("No se pudo cargar la plana docente actualizada:", error);
    huboError = true;
  }
  renderizarDocentes();
  if (huboError && resumen) {
    resumen.textContent = "No se pudo cargar la plana actualizada; se muestran los datos guardados en esta página.";
  }
}

cargarDocentesPublicos();