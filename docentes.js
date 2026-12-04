const lista = document.getElementById("listaDocentes");
const buscar = document.getElementById("buscarDocente");
const resumen = document.getElementById("resumenDocentes");

const DOCENTES_INICIALES = [
  { nombre: "RENGIFO PINEDO MARIESTHELL", cargo: "Coordinadora", especialidad: "Coordinación Académica"},
  { nombre: "LOPEZ NARO MARA YADIRA", cargo: "Coordinadora", especialidad: "Coordinación Académica" },
  { nombre: "ALVAREZ SANTILLAN EDUARDO", cargo: "Docente", especialidad: "Formación Técnica" },
  { nombre: "ARMAS CHAVEZ ROMULO", cargo: "Docente", especialidad: "Formación Técnica" },
  { nombre: "ESCOBEDO SHIHUANGO YADIRA BRIGITH", cargo: "Docente", especialidad: "Formación Técnica"},
  { nombre: "FLORES TELLO OLGA", cargo: "Docente", especialidad: "Formación Técnica" },
  { nombre: "GUERRA AGUILAR MIRTHA MARINA", cargo: "Docente", especialidad: "Formación Técnica" },
  { nombre: "HUANUIRI AHUANARI HITLER LADISLAO", cargo: "Docente", especialidad: "Formación Técnica" },
  { nombre: "INGA VASQUEZ VALENTINA CESILIA", cargo: "Docente", especialidad: "Formación Técnica" },
  { nombre: "LOPEZ CANAYO NEYBA", cargo: "Docente", especialidad: "Formación Técnica"},
  { nombre: "LOPEZ NARO KARLA VERONICA", cargo: "Docente", especialidad: "Formación Técnica" },
  { nombre: "LOYOLA SAAVEDRA EMERSON", cargo: "Docente", especialidad: "Formación Técnica" },
  { nombre: "LLERENA DIAZ MARCO ANTONIO", cargo: "Docente", especialidad: "Formación Técnica" },
  { nombre: "MACEDO PINEDO JUAN CARLOS", cargo: "Docente", especialidad: "Formación Técnica" },
  { nombre: "MARIN APAGUEÑO LADMARLOP", cargo: "Docente", especialidad: "Formación Técnica" },
  { nombre: "NUÑEZ LACHOS LINDA MEYRI", cargo: "Docente", especialidad: "Formación Técnica" },
  { nombre: "PANDURO PINEDO ROCIO ALDRIANA", cargo: "Docente", especialidad: "Formación Técnica" },
  { nombre: "PAREDES LOPEZ DIANA CAROLINA", cargo: "Docente", especialidad: "Formación Técnica" },
  { nombre: "RENGIFO CASTILLO RUBELA", cargo: "Docente", especialidad: "Formación Técnica" },
  { nombre: "RODRIGUEZ ACOSTA DANIELA CRUZ", cargo: "Docente", especialidad: "Formación Técnica" },
  { nombre: "RODRIGUEZ ALVA GISELA", cargo: "Docente", especialidad: "Formación Técnica"},
  { nombre: "RUIZ ASIU TONNY HAROLD", cargo: "Docente", especialidad: "Formación Técnica"},
  { nombre: "RUIZ RIOS ZOILA HURI", cargo: "Docente", especialidad: "Formación Técnica"},
  { nombre: "RUIZ VASQUEZ SEGUNDO MILTON CESAR", cargo: "Docente", especialidad: "Formación Técnica" },
  { nombre: "SIAS MONTESINOS LESLIA ENITH", cargo: "Docente", especialidad: "Formación Técnica" },
  { nombre: "SILVA PALIZA CLAUDIA VERONIKA", cargo: "Docente", especialidad: "Formación Técnica" },
  { nombre: "TELLO HIDALGO ROCIO", cargo: "Docente", especialidad: "Formación Técnica", turno: "Mañana" },
  { nombre: "TRIGOSO LOPEZ PAOLA EMIRA", cargo: "Docente", especialidad: "Formación Técnica" },
  { nombre: "VASQUEZ VALDERRAMA GRACIELA", cargo: "Docente", especialidad: "Formación Técnica"  },
  { nombre: "VILCHEZ ESCOBEDO ENRIQUE ROBERTO", cargo: "Docente", especialidad: "Formación Técnica"}
];

const docentes = [...DOCENTES_INICIALES];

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
    const texto = `${docente.nombre} ${docente.cargo} ${docente.especialidad}`.toLowerCase();
    return texto.includes(termino);
  });

  filtrados.forEach((docente) => {
    const esCoordinadora = docente.cargo && docente.cargo.toLowerCase().includes("coord");
    const card = document.createElement("article");
    card.className = "tarjeta-docente";
    card.innerHTML = `
      <div class="docente-cabecera">
        <div class="docente-avatar ${esCoordinadora ? "coordinador" : ""}">
          ${obtenerIniciales(docente.nombre)}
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
    lista.appendChild(card);
  });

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

renderizarDocentes();