const API_URL = "https://cetpro-maynas-api.onrender.com";
let catalogoCarreras = [];

// Catálogo de respaldo para que la oferta formativa siga visible
// aunque el API esté iniciando, sin conexión o temporalmente fuera de servicio.
const catalogoCarrerasRespaldo = [
    { id_carrera: 1, nombre: "Plataformas y Servicios de TI - 1", ciclo: "TECNICO", duracion: "2 años (4 módulos)", descripcion: "Soporte técnico a usuarios, instalación y configuración de redes, administración de sistemas y desarrollo de aplicaciones web.", requisitos: "Copia de DNI, certificado de estudios y ficha de matrícula.", perfil_egresado: "Brinda soporte técnico y administra sistemas informáticos.", turnos: [] },
    { id_carrera: 2, nombre: "Cocina y Servicios Gastronómicos 2", ciclo: "TECNICO", duracion: "2 años (4 módulos)", descripcion: "Preparación de platos regionales, nacionales e internacionales, manipulación higiénica de alimentos y atención en servicios gastronómicos.", requisitos: "Copia de DNI, certificado de estudios y carnet de sanidad.", perfil_egresado: "Prepara alimentos y atiende servicios gastronómicos.", turnos: [] },
    { id_carrera: 3, nombre: "Estilismo", ciclo: "TECNICO", duracion: "2 años (4 módulos)", descripcion: "Corte, colorimetría, peinados, cuidado capilar, estética personal y gestión de salón de belleza.", requisitos: "Copia de DNI, certificado de estudios y ficha de matrícula.", perfil_egresado: "Realiza tratamientos estéticos y gestiona servicios de belleza.", turnos: [] },
    { id_carrera: 4, nombre: "Fabricación de Prendas de Vestir", ciclo: "TECNICO", duracion: "2 años (4 módulos)", descripcion: "Patronaje, corte, ensamblaje y acabados de prendas de vestir con manejo de maquinaria textil industrial.", requisitos: "Copia de DNI, certificado de estudios y materiales básicos de costura.", perfil_egresado: "Diseña, corta y confecciona prendas con acabados industriales.", turnos: [] },
    { id_carrera: 5, nombre: "Soldadura", ciclo: "TECNICO", duracion: "2 años (4 módulos)", descripcion: "Unión y corte de metales mediante procesos de soldadura, lectura de planos y normas de seguridad industrial.", requisitos: "Copia de DNI, certificado de estudios y equipo de protección personal.", perfil_egresado: "Ejecuta trabajos de soldadura y metalmecánica con seguridad.", turnos: [] },
    { id_carrera: 6, nombre: "Mantenimiento de Motos y Vehículos Afines", ciclo: "TECNICO", duracion: "2 años (4 módulos)", descripcion: "Diagnóstico, mantenimiento preventivo y correctivo del motor, sistema eléctrico, suspensión y frenos.", requisitos: "Copia de DNI, certificado de estudios y declaración de seguro.", perfil_egresado: "Realiza mantenimiento integral de motocicletas y vehículos afines.", turnos: [] },
    { id_carrera: 7, nombre: "Panificación Industrial - 3", ciclo: "TECNICO", duracion: "2 años (4 módulos)", descripcion: "Elaboración de panes especiales, bollería, pastelería fina y control de calidad en procesos de panificación.", requisitos: "Copia de DNI, certificado de estudios y carnet de sanidad.", perfil_egresado: "Produce panadería y pastelería con estándares sanitarios.", turnos: [] },
    { id_carrera: 8, nombre: "Mantenimiento de Servicios Eléctricos", ciclo: "TECNICO", duracion: "2 años (4 módulos)", descripcion: "Instalaciones eléctricas residenciales y comerciales, tableros, iluminación y mantenimiento preventivo.", requisitos: "Copia de DNI, certificado de estudios y herramientas básicas.", perfil_egresado: "Instala y mantiene sistemas eléctricos seguros.", turnos: [] },
    { id_carrera: 9, nombre: "Asistencia en Contabilidad", ciclo: "AUXILIAR TECNICO", duracion: "1 año (2 módulos)", descripcion: "Registro de operaciones contables, documentación mercantil, planillas y apoyo administrativo-contable.", requisitos: "Copia de DNI, certificado de estudios y ficha de matrícula.", perfil_egresado: "Apoya procesos contables y documentarios.", turnos: [] },
    { id_carrera: 10, nombre: "Apoyo Administrativo", ciclo: "AUXILIAR TECNICO", duracion: "1 año (2 módulos)", descripcion: "Gestión documentaria, atención al usuario, redacción administrativa y uso de herramientas ofimáticas.", requisitos: "Copia de DNI, certificado de estudios y ficha de matrícula.", perfil_egresado: "Realiza labores administrativas y de oficina.", turnos: [] },
    { id_carrera: 11, nombre: "Operaciones de Almacenamiento", ciclo: "AUXILIAR TECNICO", duracion: "1 año (2 módulos)", descripcion: "Recepción, clasificación, inventario, despacho y control de existencias en almacenes y centros logísticos.", requisitos: "Copia de DNI, certificado de estudios y ficha de matrícula.", perfil_egresado: "Gestiona recepciones, inventarios y despachos.", turnos: [] },
    { id_carrera: 12, nombre: "Confección de Artículos de Cuero y Marroquinería", ciclo: "AUXILIAR TECNICO", duracion: "1 año (2 módulos)", descripcion: "Diseño básico, corte, costura y acabado de carteras, billeteras, correas y productos de marroquinería.", requisitos: "Copia de DNI, certificado de estudios y materiales básicos.", perfil_egresado: "Elabora artículos de cuero y marroquinería con acabados de calidad.", turnos: [] },
    { id_carrera: 13, nombre: "Servicios para Recepción de Hostelería", ciclo: "AUXILIAR TECNICO", duracion: "1 año (2 módulos)", descripcion: "Atención al huésped, reservas, check-in y check-out, protocolo de servicio y coordinación hotelera.", requisitos: "Copia de DNI, certificado de estudios y buena actitud de servicio.", perfil_egresado: "Atiende recepciones hoteleras y brinda información turística.", turnos: [] }
];

// Al cargar la página, detectar si estamos en index.html o matricula.html
document.addEventListener('DOMContentLoaded', () => {
    cargarConfiguracionPublica();
    if (document.getElementById('contenedor-carreras')) {
        cargarCarrerasPublicas();
    }
    if (document.getElementById('vista-auth')) {
        inicializarPortalMatricula();
    }
});

async function cargarConfiguracionPublica() {
    try {
        const respuesta = await fetch(`${API_URL}/api/configuracion-publica`);
        if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);
        const configuracion = await respuesta.json();

        const formatoFecha = (fecha) => {
            if (!fecha) return '';
            const [anio, mes, dia] = fecha.split('-').map(Number);
            return new Date(anio, mes - 1, dia).toLocaleDateString('es-PE');
        };
        const fechas = document.getElementById('fechasMatriculaPublicas');
        if (fechas && (configuracion.fecha_inicio_matricula || configuracion.fecha_fin_matricula)) {
            const inicio = formatoFecha(configuracion.fecha_inicio_matricula);
            const fin = formatoFecha(configuracion.fecha_fin_matricula);
            fechas.textContent = inicio && fin
                ? `Inscripciones: ${inicio} al ${fin}`
                : inicio
                    ? `Inscripciones desde el ${inicio}`
                    : `Inscripciones hasta el ${fin}`;
            fechas.hidden = false;
        }

        const anuncio = document.getElementById('anuncioPublico');
        if (anuncio && configuracion.anuncio_activo && configuracion.anuncio_contenido) {
            document.getElementById('tituloAnuncioPublico').textContent =
                configuracion.anuncio_titulo || 'Anuncio institucional';
            document.getElementById('contenidoAnuncioPublico').textContent = configuracion.anuncio_contenido;
            anuncio.hidden = false;
        }
    } catch (error) {
        console.error('No se pudo cargar el contenido público:', error);
    }
}

// Helper seguro para asignar texto o HTML sin romper si falta un ID en el HTML
function setTextoSeguro(id, texto) {
    const el = document.getElementById(id);
    if (el) el.textContent = texto ?? '';
}

function setHtmlSeguro(id, html) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html ?? '';
}

function escaparHtml(texto) {
    const el = document.createElement('div');
    el.textContent = texto ?? '';
    return el.innerHTML;
}

// Asigna la imagen correspondiente a cada especialidad según su nombre o ID
function obtenerImagenCarrera(carrera) {
    const texto = `${carrera.id_carrera || ""} ${carrera.id || ""} ${carrera.nombre || carrera.titulo || ""}`.toLowerCase();

    if (texto.includes("admin")) return "img/administracion.jpeg";
    if (texto.includes("almac")) return "img/almacenamiento.avif";
    if (texto.includes("cocina") || texto.includes("gastron")) return "img/cocina.jpeg";
    if (texto.includes("prenda") || texto.includes("vestir") || texto.includes("confecc") || texto.includes("textil") || texto.includes("costura")) return "img/confeccion.jpeg";
    if (texto.includes("contab")) return "img/contabilidad.jpeg";
    if (texto.includes("electri")) return "img/electicidad.jpeg";
    if (texto.includes("estil") || texto.includes("belleza")) return "img/estilismo.jpeg";
    if (texto.includes("hotel") || texto.includes("hostel")) return "img/hosteleria.jpeg";
    if (texto.includes("marroq") || texto.includes("cuero")) return "img/marroqueria.jpeg";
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
    if (!contenedor) return;

    contenedor.innerHTML = '<p style="text-align:center;">Cargando especialidades...</p>';

    const controlador = new AbortController();
    const temporizador = setTimeout(() => controlador.abort(), 8000);

    try {
        const res = await fetch(`${API_URL}/api/carreras`, { signal: controlador.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const carrerasApi = await res.json();
        clearTimeout(temporizador);

        if (!Array.isArray(carrerasApi)) throw new Error('El servidor devolvió un catálogo no válido.');
        catalogoCarreras = carrerasApi.map(carreraApi => {
            const respaldo = catalogoCarrerasRespaldo.find(c =>
                Number(c.id_carrera) === Number(carreraApi.id_carrera) ||
                c.nombre.toLowerCase().trim() === (carreraApi.nombre || '').toLowerCase().trim()
            );
            return respaldo ? { ...respaldo, ...carreraApi } : carreraApi;
        });
    } catch (error) {
        console.error('Error al cargar carreras:', error);
        catalogoCarreras = catalogoCarrerasRespaldo;
    }

    if (catalogoCarreras.length === 0) {
        contenedor.innerHTML = '<p style="text-align:center;">No hay carreras publicadas en este momento.</p>';
        return;
    }

    contenedor.innerHTML = catalogoCarreras.map(c => {
        const rutaImagen = obtenerImagenCarrera(c);
        return `
            <div class="card">
                <img
                    src="${rutaImagen}"
                alt="${escaparHtml(c.nombre)}"
                    class="card-imagen"
                    onerror="this.onerror=null; this.src='img/fachada-cetpro.jpeg';"
                >
                <div class="card-cuerpo">
                <span class="badge">${escaparHtml(c.duracion || 'Duración por confirmar')}</span>
                <h3>${escaparHtml(c.nombre)}</h3>
                    <p style="font-size: 0.95rem; color: var(--texto-secundario); margin-bottom: 0.6rem;">
                    ${escaparHtml(c.descripcion || 'Consulta los detalles de esta especialidad.')}
                    </p>
                </div>
                <div class="card-pie">
                <button class="btn-azul" onclick="verDetalleCarrera(${Number(c.id_carrera)})">
                        Ver Requisitos y Horarios
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

function verDetalleCarrera(idCarrera) {
    const carrera = catalogoCarreras.find(c => c.id_carrera === idCarrera);
    if (!carrera) return;

    const modal = obtenerModalCarrera();

    setTextoSeguro('modal-siglas', carrera.nombre.split(/\s+/).slice(0, 2).map(parte => parte[0]).join('').toUpperCase());
    setTextoSeguro('modal-ciclo', `CICLO: ${carrera.ciclo || 'Por confirmar'}`);
    setTextoSeguro('modal-titulo', carrera.nombre);
    setTextoSeguro('modal-duracion', `Duración: ${carrera.duracion}`);
    setTextoSeguro('modal-descripcion', carrera.descripcion);
    setTextoSeguro('modal-modalidad', carrera.modalidad || 'Presencial');
    setTextoSeguro('modal-certificacion', carrera.certificacion || '');
    setTextoSeguro('modal-perfil', carrera.perfil_egresado);
    setTextoSeguro('modal-requisitos', carrera.requisitos);
    const imagenModal = document.getElementById('modal-imagen');
    if (imagenModal) {
        imagenModal.src = obtenerImagenCarrera(carrera);
        imagenModal.alt = `Imagen de ${carrera.nombre}`;
        imagenModal.onerror = () => {
            imagenModal.onerror = null;
            imagenModal.src = 'img/fachada-cetpro.jpeg';
        };
    }

    const turnosHtml = (carrera.turnos || []).map(t =>
        `<li><strong>${escaparHtml(t.nombre_turno)}</strong> — ${Number(t.vacantes) || 0} vacantes disponibles</li>`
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