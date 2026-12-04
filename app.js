const API_URL = "https://cetpro-maynas-api.onrender.com";
let catalogoCarreras = [];

// Al cargar la página, detectar si estamos en index.html o matricula.html
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('contenedor-carreras')) {
        cargarCarrerasPublicas();
    }
    if (document.getElementById('vista-auth')) {
        inicializarPortalMatricula();
    }
});

// Helper seguro para asignar texto o HTML sin romper si falta un ID en el HTML
function setTextoSeguro(id, texto) {
    const el = document.getElementById(id);
    if (el) el.textContent = texto ?? '';
}

function setHtmlSeguro(id, html) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html ?? '';
}

// Asigna la imagen correspondiente a cada especialidad según su nombre o ID
function obtenerImagenCarrera(carrera) {
    const texto = `${carrera.id_carrera || ""} ${carrera.id || ""} ${carrera.nombre || carrera.titulo || ""}`.toLowerCase();

    if (texto.includes("admin")) return "img/administracion.jpeg";
    if (texto.includes("almac")) return "img/almacenamiento.avif";
    if (texto.includes("cocina") || texto.includes("gastron")) return "img/cocina.jpeg";
    if (texto.includes("prenda") || texto.includes("vestir") || texto.includes("confecc") || texto.includes("textil") || texto.includes("costura")) return "img/confeccion.jpeg";
    if (texto.includes("contab")) return "img/contabilidad.jpeg";
    if (texto.includes("electri")) return "img/electricidad.jpeg";
    if (texto.includes("estil") || texto.includes("belleza")) return "img/estilismo.jpeg";
    if (texto.includes("hotel") || texto.includes("hostel")) return "img/hosteleria.jpeg";
    if (texto.includes("marroq") || texto.includes("cuero")) return "img/marroquieria.jpeg";
    if (texto.includes("moto") || texto.includes("vehic") || texto.includes("mecani")) return "img/mecanica.jpeg";
    if (texto.includes("panif") || texto.includes("pastel") || texto.includes("panad")) return "img/panificacion.jpg";
    if (texto.includes("solda")) return "img/soldadura.jpeg";
    if (texto.includes("plataforma") || texto.includes("ti") || texto.includes("computa") || texto.includes("soporte")) return "img/plataforma.jpeg";

    return "img/fachada-cetpro.jpeg";
}

// Crea o recupera el modal en index.html (usa #modal-carrera si existe, o genera uno automático)
function obtenerModalCarrera() {
    let modal = document.getElementById('modal-carrera');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'modal-carrera';
    modal.style.cssText = [
        'display:none',
        'position:fixed',
        'inset:0',
        'background:rgba(0,0,0,0.6)',
        'z-index:9999',
        'align-items:center',
        'justify-content:center',
        'padding:1rem'
    ].join(';');

    modal.innerHTML = `
        <div style="background:#fff;color:#111;max-width:560px;width:100%;border-radius:10px;padding:1.5rem;position:relative;max-height:90vh;overflow-y:auto;box-shadow:0 10px 30px rgba(0,0,0,0.3);">
            <button type="button" onclick="cerrarModal()" aria-label="Cerrar"
                style="position:absolute;top:12px;right:14px;background:none;border:none;font-size:1.4rem;cursor:pointer;">✕</button>
            <h2 id="modal-titulo" style="margin-top:0;margin-bottom:0.4rem;"></h2>
            <p id="modal-duracion" style="font-weight:bold;margin:0 0 0.8rem 0;"></p>
            <p id="modal-descripcion" style="margin:0 0 1rem 0;"></p>
            <h4 style="margin:0.8rem 0 0.25rem 0;">Perfil del egresado</h4>
            <p id="modal-perfil" style="margin:0 0 1rem 0;"></p>
            <h4 style="margin:0.8rem 0 0.25rem 0;">Requisitos</h4>
            <p id="modal-requisitos" style="margin:0 0 1rem 0;"></p>
            <h4 style="margin:0.8rem 0 0.25rem 0;">Turnos y vacantes</h4>
            <ul id="modal-turnos" style="margin:0;padding-left:1.2rem;"></ul>
        </div>
    `;

    modal.addEventListener('click', (e) => {
        if (e.target === modal) cerrarModal();
    });

    document.body.appendChild(modal);
    return modal;
}

// =========================================================
// FUNCIONES DE LA PÁGINA WEB INSTITUCIONAL (index.html)
// =========================================================
async function cargarCarrerasPublicas() {
    const contenedor = document.getElementById('contenedor-carreras');
    try {
        const res = await fetch(`${API_URL}/api/carreras`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        catalogoCarreras = await res.json();

        contenedor.innerHTML = catalogoCarreras.map(c => {
            const rutaImagen = obtenerImagenCarrera(c);
            return `
                <div class="card">
                    <img
                        src="${rutaImagen}"
                        alt="${c.nombre}"
                        class="card-imagen"
                        onerror="this.onerror=null; this.src='img/fachada-cetpro.jpeg';"
                    >
                    <div class="card-cuerpo">
                        <span class="badge">${c.duracion}</span>
                        <h3>${c.nombre}</h3>
                        <p style="font-size: 0.95rem; color: var(--texto-secundario); margin-bottom: 0.6rem;">
                            ${c.descripcion}
                        </p>
                    </div>
                    <div class="card-pie">
                        <button class="btn-azul" onclick="verDetalleCarrera(${c.id_carrera})">
                            Ver Requisitos y Horarios
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    } catch (error) {
        console.error('Error al cargar carreras:', error);
        contenedor.innerHTML = '<p style="color: red;">Error al conectar con el servidor Python. Asegúrate de ejecutar app.py.</p>';
    }
}

function verDetalleCarrera(idCarrera) {
    const carrera = catalogoCarreras.find(c => c.id_carrera === idCarrera);
    if (!carrera) return;

    const modal = obtenerModalCarrera();

    setTextoSeguro('modal-titulo', carrera.nombre);
    setTextoSeguro('modal-duracion', `Duración: ${carrera.duracion}`);
    setTextoSeguro('modal-descripcion', carrera.descripcion);
    setTextoSeguro('modal-perfil', carrera.perfil_egresado);
    setTextoSeguro('modal-requisitos', carrera.requisitos);

    const turnosHtml = (carrera.turnos || []).map(t =>
        `<li><strong>${t.nombre_turno}</strong> — ${t.vacantes} vacantes disponibles</li>`
    ).join('');
    setHtmlSeguro('modal-turnos', turnosHtml);

    modal.style.display = 'flex';
}

function cerrarModal() {
    const modal = document.getElementById('modal-carrera');
    if (modal) modal.style.display = 'none';
}

// =========================================================
// FUNCIONES DEL SISTEMA DE AUTOMATRÍCULA (matricula.html)
// =========================================================
function inicializarPortalMatricula() {
    const usuarioGuardado = JSON.parse(localStorage.getItem('cetpro_usuario'));
    if (usuarioGuardado) {
        mostrarPanelEstudiante(usuarioGuardado);
    }

    // Evento Registro
    const formRegistro = document.getElementById('form-registro');
    if (formRegistro) {
        formRegistro.addEventListener('submit', async (e) => {
            e.preventDefault();
            const datos = {
                dni: document.getElementById('reg-dni').value.trim(),
                nombres: document.getElementById('reg-nombres').value.trim(),
                apellidos: document.getElementById('reg-apellidos').value.trim(),
                correo: document.getElementById('reg-correo').value.trim(),
                telefono: document.getElementById('reg-telefono').value.trim(),
                password: document.getElementById('reg-password').value
            };

            const res = await fetch(`${API_URL}/api/registro`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(datos)
            });
            const resultado = await res.json();
            alert(resultado.mensaje || resultado.error);
            if (res.ok) formRegistro.reset();
        });
    }

    // Evento Login
    const formLogin = document.getElementById('form-login');
    if (formLogin) {
        formLogin.addEventListener('submit', async (e) => {
            e.preventDefault();
            const datos = {
                usuario: document.getElementById('login-usuario').value.trim(),
                password: document.getElementById('login-password').value
            };

            const res = await fetch(`${API_URL}/api/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(datos)
            });
            const resultado = await res.json();

            if (res.ok) {
                localStorage.setItem('cetpro_usuario', JSON.stringify(resultado.usuario));
                mostrarPanelEstudiante(resultado.usuario);
            } else {
                alert(resultado.error);
            }
        });
    }

    // Evento Enviar Solicitud de Matrícula
    const formMatricula = document.getElementById('form-matricula');
    if (formMatricula) {
        formMatricula.addEventListener('submit', async (e) => {
            e.preventDefault();
            const user = JSON.parse(localStorage.getItem('cetpro_usuario'));
            const datos = {
                id_estudiante: user.id_estudiante,
                id_carrera: document.getElementById('select-carrera').value,
                id_turno: document.getElementById('select-turno').value
            };

            const res = await fetch(`${API_URL}/api/matriculas`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(datos)
            });
            const resultado = await res.json();

            if (res.ok) {
                alert(`¡Éxito! Tu código de seguimiento es: ${resultado.codigo_seguimiento}`);
                cargarMisMatriculas(user.id_estudiante);
                cargarCarrerasEnSelect(); // Actualizar vacantes
            } else {
                alert(resultado.error);
            }
        });
    }
}

async function mostrarPanelEstudiante(usuario) {
    const vistaAuth = document.getElementById('vista-auth');
    const vistaPanel = document.getElementById('vista-panel');
    const navCerrar = document.getElementById('nav-cerrar-sesion');

    if (vistaAuth) vistaAuth.style.display = 'none';
    if (vistaPanel) vistaPanel.style.display = 'block';
    if (navCerrar) navCerrar.style.display = 'block';
    setTextoSeguro(
        'bienvenida-estudiante',
        `Bienvenido(a), ${usuario.nombres} ${usuario.apellidos} (DNI: ${usuario.documento})`
    );

    await cargarCarrerasEnSelect();
    await cargarMisMatriculas(usuario.id_estudiante);
}

async function cargarCarrerasEnSelect() {
    const res = await fetch(`${API_URL}/api/carreras`);
    catalogoCarreras = await res.json();

    const selectCarrera = document.getElementById('select-carrera');
    if (!selectCarrera) return;
    selectCarrera.innerHTML = '<option value="">-- Seleccione una carrera --</option>' +
        catalogoCarreras.map(c => `<option value="${c.id_carrera}">${c.nombre}</option>`).join('');
}

function cargarTurnosSelect() {
    const selectCarrera = document.getElementById('select-carrera');
    const selectTurno = document.getElementById('select-turno');
    if (!selectCarrera || !selectTurno) return;

    const idCarrera = parseInt(selectCarrera.value);
    const carrera = catalogoCarreras.find(c => c.id_carrera === idCarrera);

    if (!carrera) {
        selectTurno.innerHTML = '<option value="">-- Primero elija una carrera --</option>';
        return;
    }

    selectTurno.innerHTML = (carrera.turnos || []).map(t =>
        `<option value="${t.id_turno}" ${t.vacantes <= 0 ? 'disabled' : ''}>
            ${t.nombre_turno} (${t.vacantes} vacantes)
        </option>`
    ).join('');
}

async function cargarMisMatriculas(idEstudiante) {
    const res = await fetch(`${API_URL}/api/matriculas/${idEstudiante}`);
    const matriculas = await res.json();
    const tbody = document.getElementById('tabla-mis-matriculas');

    if (!tbody || matriculas.length === 0) return;

    tbody.innerHTML = matriculas.map(m => `
        <tr>
            <td><strong>${m.codigo_seguimiento}</strong></td>
            <td>${m.carrera}</td>
            <td>${m.turno}</td>
            <td><span class="badge">${m.estado}</span></td>
        </tr>
    `).join('');
}

function cerrarSesion() {
    localStorage.removeItem('cetpro_usuario');
    location.reload();
}