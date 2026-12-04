const btnAbrir = document.getElementById("btnAbrirModalDocente");
const btnCerrar = document.getElementById("btnCerrarModalDocente");
const btnCancelar = document.getElementById("btnCancelarDocente");
const modal = document.getElementById("modalDocente");
const form = document.getElementById("formDocente");
const lista = document.getElementById("listaDocentes");

const CLAVE_STORAGE = "cetpro_maynas_docentes_v1";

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

// Carga desde localStorage o inicializa con la lista oficial
let docentes = JSON.parse(localStorage.getItem(CLAVE_STORAGE));
if (!Array.isArray(docentes) || docentes.length === 0) {
  docentes = [...DOCENTES_INICIALES];
  localStorage.setItem(CLAVE_STORAGE, JSON.stringify(docentes));
}

function abrirModal() {
  modal.classList.remove("oculto");
  document.getElementById("nombreDocente").focus();
}

function cerrarModal() {
  modal.classList.add("oculto");
  form.reset();
}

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

  docentes.forEach((docente, index) => {
    const esCoordinadora = docente.cargo && docente.cargo.toLowerCase().includes("coord");
    const card = document.createElement("article");
    card.className = "tarjeta-docente";
    card.innerHTML = `
      <div style="display:flex; align-items:center; gap:12px; margin-bottom:10px;">
        <div style="width:42px; height:42px; border-radius:50%; background:${esCoordinadora ? "#f5b400" : "#1e40af"}; color:${esCoordinadora ? "#072963" : "#ffffff"}; display:flex; align-items:center; justify-content:center; font-weight:700; flex-shrink:0;">
          ${obtenerIniciales(docente.nombre)}
        </div>
        <div>
          <h3 style="font-size:0.98rem; margin:0;">${escaparTexto(docente.nombre)}</h3>
          <span style="font-size:0.78rem; color:${esCoordinadora ? "#f5b400" : "#93c5fd"}; font-weight:600;">
            ${escaparTexto(docente.cargo || "Docente")}
          </span>
        </div>
      </div>
      <p style="margin-bottom:10px;">${escaparTexto(docente.especialidad)}</p>
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <span class="badge-turno">Turno ${escaparTexto(docente.turno)}</span>
        <button type="button" onclick="eliminarDocente(${index})" style="background:transparent; border:none; color:#fca5a5; cursor:pointer; font-size:0.82rem;">
          Eliminar
        </button>
      </div>
    `;
    lista.appendChild(card);
  });
}

window.eliminarDocente = function (index) {
  if (confirm(`¿Deseas quitar a ${docentes[index].nombre} de la lista?`)) {
    docentes.splice(index, 1);
    localStorage.setItem(CLAVE_STORAGE, JSON.stringify(docentes));
    renderizarDocentes();
  }
};

btnAbrir.addEventListener("click", abrirModal);
btnCerrar.addEventListener("click", cerrarModal);
btnCancelar.addEventListener("click", cerrarModal);

modal.addEventListener("click", (e) => {
  if (e.target === modal) cerrarModal();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !modal.classList.contains("oculto")) {
    cerrarModal();
  }
});

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const nombre = document.getElementById("nombreDocente").value.trim().toUpperCase();
  const especialidad = document.getElementById("especialidadDocente").value.trim();
  const turno = document.getElementById("turnoDocente").value;

  if (!nombre || !especialidad) return;

  docentes.push({
    nombre,
    cargo: "Docente",
    especialidad,
    turno
  });

  localStorage.setItem(CLAVE_STORAGE, JSON.stringify(docentes));
  renderizarDocentes();
  cerrarModal();
});

renderizarDocentes();