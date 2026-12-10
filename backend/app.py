from datetime import date, datetime
import os
import random
import re
import secrets
from flask import Flask, jsonify, request
from flask_cors import CORS
import mysql.connector
from werkzeug.security import check_password_hash, generate_password_hash

app = Flask(__name__)

# Habilita CORS para los dominios publicados del frontend y el entorno local.
CORS(app, origins=[
    "https://cetpro-maynas.netlify.app",
    "https://cetpro-maynas-frontend.vercel.app",
    "http://localhost:5500",
    "http://127.0.0.1:5500"
])

# Configuración de conexión a MySQL (usa variables de entorno si existen)
DB_CONFIG = {
    'host': os.environ.get('DB_HOST', 'localhost'),
    'port': int(os.environ.get('DB_PORT', 3306)),
    'user': os.environ.get('DB_USER', 'root'),
    'password': os.environ.get('DB_PASSWORD', 'COMPUTO27'),
    'database': os.environ.get('DB_NAME', 'cetpro_maynas'),
    'ssl_disabled': False,
    'connection_timeout': 10,
}

MODULOS_POR_CARRERA = {
    1: [
        "MÓDULO I: MANTENIMIENTO Y REPARACIÓN DE SISTEMAS INFORMÁTICOS Y DE SERVICIO FUNCIONAL.",
        "MÓDULO II: CONTROL DE RIESGOS Y ADMINISTRACIÓN DE CENTRO DE PROCESAMIENTO DE DATOS (CPD)",
        "MÓDULO III: DESARROLLO DE SISTEMAS DE TI Y BASE DE DATOS",
        "MÓDULO IV: ADMINISTRACIÓN DE PLATAFORMAS TI",
    ],
    2: [
        "MÓDULO I: ORGANIZACIÓN Y GESTIÓN DEL ÁREA DE COCINA",
        "MÓDULO II: GESTIÓN DE INSUMOS DEL ÁREA DE COCINA",
        "MÓDULO III: PREPARACIONES CULINARIAS",
        "MÓDULO IV: SERVICIOS GASTRONÓMICOS",
    ],
    3: [
        "MÓDULO I: CORTES, BARBERÍA, PEINADOS Y POSTIZOS",
        "MÓDULO II: TRATAMIENTO CAPILAR, TINTURACIÓN, ONDULACIÓN Y LACEADO",
        "MÓDULO III: MAQUILLAJE INTEGRAL",
        "MÓDULO IV: MANICURE Y PEDICURE",
    ],
    4: [
        "MÓDULO I: CONTROL DE CALIDAD DE LA PRODUCCIÓN DE PRENDAS DE VESTIR",
        "MÓDULO II: TÉCNICAS DE TRAZADO, TENDIDO Y CORTE DE PRENDAS DE VESTIR.",
        "MÓDULO III: TÉCNICAS DE CONFECCIÓN DE PRENDAS DE VESTIR",
        "MÓDULO IV: TÉCNICAS DE PROCESO DE ACABADOS EN PRENDAS DE VESTIR",
    ],
    5: [
        "MÓDULO I: DIBUJO DE PLANOS EN SOLDADURA",
        "MÓDULO II: HABILITADO DE MATERIALES EN SOLDADURA",
        "MÓDULO III: PROCESOS DE SOLDADURA I",
        "MÓDULO IV: PROCESOS DE SOLDADURA II",
    ],
    6: [
        "MÓDULO I: MANTENIMIENTO DE MOTORES DE COMBUSTIÓN INTERNA Y AFINAMIENTO DE MOTORES GASOLINEROS Y FULL INYECCIÓN",
        "MÓDULO II: DIAGNÓSTICO Y MANTENIMIENTO DE SISTEMAS PRINCIPALES; ALIMENTACIÓN, REFRIGERACIÓN, LUBRICACIÓN, DISTRIBUCIÓN DEL MOTOR",
        "MÓDULO III: MANTENIMIENTO DEL SISTEMA ELÉCTRICO CARGA ARRANQUE Y CIRCUITOS AUXILIARES ELÉCTRICOS",
        "MÓDULO IV: MANTENIMIENTO Y REPARACIÓN DEL SISTEMA DE TRANSMISIÓN, SUSPENSIÓN, FRENO Y DIRECCIÓN.",
    ],
    7: [
        "MÓDULO I: ACONDICIONAMIENTO, MEZCLADO Y TÉCNICAS DE BIOTECNOLOGÍA EN PRODUCTOS DE PANADERÍA Y PASTELERÍA",
        "MÓDULO II: TÉCNICAS DE FORMADO, TRATAMIENTO TÉRMICO Y PRESENTACIÓN DE PRODUCTOS DE PANADERÍA Y PASTELERÍA",
        "MÓDULO III: ACABADOS DE PRODUCTOS DE PANIFICACIÓN",
        "MÓDULO IV: ENVASADO Y CONTROL DE CALIDAD DE PRODUCTOS DE PANIFICACIÓN INDUSTRIAL",
    ],
    8: [
        "MÓDULO I: IMPLEMENTACIÓN Y OPERATIVIDAD DE SISTEMAS ELÉCTRICOS",
        "MÓDULO II: INSTALACIÓN Y MANTENIMIENTO DE SISTEMAS ELÉCTRICOS Y ELECTRÓNICOS.",
        "MÓDULO III: INSTALACIÓN Y MANTENIMIENTO DE SUMINISTRO ELÉCTRICO I",
        "MÓDULO IV: INSTALACIÓN Y MANTENIMIENTO DE SUMINISTRO ELÉCTRICO I",
    ],
    9: [
        "MÓDULO 1: PROCESOS DE CONTABILIDAD Y FINANZAS I.",
        "MÓDULO 2: PROCESOS DE CONTABILIDAD Y FINANZAS II.",
    ],
    10: [
        "MÓDULO 1: REDACCIÓN Y TRÁMITE DOCUMENTARIO",
        "MÓDULO 2: PROCESAMIENTO Y ARCHIVO DOCUMENTARIO",
    ],
    11: [
        "MÓDULO 1: ACTIVIDADES DE ALMACENAMIENTO",
        "MÓDULO 2: ALMACENAMIENTO DE LOS PRODUCTOS",
    ],
    12: [
        "MÓDULO 1: TÉCNICAS BÁSICAS DE CONFECCIÓN DE ARTÍCULOS DE CUERO Y MARROQUINERÍA",
        "MÓDULO 2: ARMADO Y ACABADO DE ARTÍCULOS DE CUERO Y MARROQUINERÍA",
    ],
    13: [
        "MÓDULO 1: ORGANIZACIÓN PARA EL SERVICIO HOSTELERO.",
        "MÓDULO 2: ATENCIÓN Y GESTIÓN HOSTELERA",
    ],
}

CONFIGURACION_PUBLICA_POR_DEFECTO = {
    'fecha_inicio_matricula': None,
    'fecha_fin_matricula': None,
    'anuncio_titulo': '',
    'anuncio_contenido': '',
    'anuncio_activo': False,
}


def get_db_connection():
    return mysql.connector.connect(**DB_CONFIG)


def validar_acceso_personal():
    usuario_configurado = os.environ.get('PANEL_PERSONAL_USUARIO')
    clave_configurada = os.environ.get('PANEL_PERSONAL_CLAVE')
    if not usuario_configurado or not clave_configurada:
        return jsonify({'error': 'El acceso de personal no está configurado en el servidor.'}), 503

    credenciales = request.authorization
    if (
        not credenciales
        or credenciales.type.lower() != 'basic'
        or not secrets.compare_digest(credenciales.username or '', usuario_configurado)
        or not secrets.compare_digest(credenciales.password or '', clave_configurada)
    ):
        return jsonify({'error': 'Usuario o contraseña incorrectos.'}), 401

    return None


def serializar_configuracion_publica(configuracion):
    if not configuracion:
        return CONFIGURACION_PUBLICA_POR_DEFECTO.copy()

    resultado = dict(configuracion)
    for campo in ('fecha_inicio_matricula', 'fecha_fin_matricula'):
        if resultado.get(campo):
            resultado[campo] = resultado[campo].isoformat()
    resultado['anuncio_activo'] = bool(resultado.get('anuncio_activo'))
    return resultado


def obtener_configuracion_publica(cursor):
    cursor.execute(
        """
        SELECT fecha_inicio_matricula, fecha_fin_matricula,
               anuncio_titulo, anuncio_contenido, anuncio_activo
        FROM configuracion_sitio
        WHERE id_configuracion = 1
        """
    )
    return serializar_configuracion_publica(cursor.fetchone())


# ---------------------------------------------------------
# 0. COMPROBACIÓN DE ESTADO DEL SERVIDOR
# ---------------------------------------------------------
@app.route('/', methods=['GET'])
@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({'estado': 'ok', 'mensaje': 'API funcionando correctamente'}), 200


@app.route('/api/personal/login', methods=['POST'])
def login_personal():
    error_acceso = validar_acceso_personal()
    if error_acceso:
        return error_acceso
    return jsonify({'mensaje': 'Acceso autorizado.'}), 200


@app.route('/api/configuracion-publica', methods=['GET'])
def obtener_configuracion_sitio():
    conn = None
    cursor = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        return jsonify(obtener_configuracion_publica(cursor)), 200
    except mysql.connector.Error as err:
        print("ERROR MYSQL EN GET /api/configuracion-publica:", repr(err), flush=True)
        return jsonify({'error': f'Error de base de datos: {err}'}), 500
    finally:
        if cursor:
            cursor.close()
        if conn and conn.is_connected():
            conn.close()


@app.route('/api/configuracion-publica', methods=['PUT'])
def actualizar_configuracion_sitio():
    error_acceso = validar_acceso_personal()
    if error_acceso:
        return error_acceso

    datos = request.get_json(silent=True) or {}
    fecha_inicio = datos.get('fecha_inicio_matricula') or None
    fecha_fin = datos.get('fecha_fin_matricula') or None
    anuncio_titulo = str(datos.get('anuncio_titulo') or '').strip()
    anuncio_contenido = str(datos.get('anuncio_contenido') or '').strip()
    anuncio_activo = datos.get('anuncio_activo') is True

    try:
        fecha_inicio = datetime.strptime(fecha_inicio, '%Y-%m-%d').date() if fecha_inicio else None
        fecha_fin = datetime.strptime(fecha_fin, '%Y-%m-%d').date() if fecha_fin else None
    except (TypeError, ValueError):
        return jsonify({'error': 'Las fechas deben tener un formato válido.'}), 400

    if fecha_inicio and fecha_fin and fecha_fin < fecha_inicio:
        return jsonify({'error': 'La fecha de cierre no puede ser anterior a la fecha de inicio.'}), 400
    if len(anuncio_titulo) > 120 or len(anuncio_contenido) > 2000:
        return jsonify({'error': 'El título admite hasta 120 caracteres y el anuncio hasta 2000.'}), 400
    if anuncio_activo and not anuncio_contenido:
        return jsonify({'error': 'Escribe el contenido del anuncio antes de publicarlo.'}), 400

    conn = None
    cursor = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            """
            INSERT INTO configuracion_sitio
                (id_configuracion, fecha_inicio_matricula, fecha_fin_matricula,
                 anuncio_titulo, anuncio_contenido, anuncio_activo)
            VALUES (1, %s, %s, %s, %s, %s)
            ON DUPLICATE KEY UPDATE
                fecha_inicio_matricula = VALUES(fecha_inicio_matricula),
                fecha_fin_matricula = VALUES(fecha_fin_matricula),
                anuncio_titulo = VALUES(anuncio_titulo),
                anuncio_contenido = VALUES(anuncio_contenido),
                anuncio_activo = VALUES(anuncio_activo)
            """,
            (
                fecha_inicio,
                fecha_fin,
                anuncio_titulo,
                anuncio_contenido,
                anuncio_activo
            )
        )
        conn.commit()
        cursor.close()
        cursor = conn.cursor(dictionary=True)
        return jsonify(obtener_configuracion_publica(cursor)), 200
    except mysql.connector.Error as err:
        if conn:
            conn.rollback()
        print("ERROR MYSQL EN PUT /api/configuracion-publica:", repr(err), flush=True)
        return jsonify({'error': f'Error de base de datos: {err}'}), 500
    finally:
        if cursor:
            cursor.close()
        if conn and conn.is_connected():
            conn.close()


# ---------------------------------------------------------
# 1. ENDPOINT PÚBLICO: Obtener catálogo de carreras (RF-02, RF-03)
# ---------------------------------------------------------
@app.route('/api/carreras', methods=['GET'])
def obtener_carreras():
    conn = None
    cursor = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        cursor.execute(
            "SELECT * FROM carreras WHERE estado = 'publicada' ORDER BY id_carrera ASC"
        )
        carreras = cursor.fetchall()

        for carrera in carreras:
            carrera['modulos'] = MODULOS_POR_CARRERA.get(carrera['id_carrera'], [])
            cursor.execute(
                """
                SELECT id_turno, nombre_turno, vacantes
                FROM secciones_turnos
                WHERE id_carrera = %s
                ORDER BY id_turno ASC
                """,
                (carrera['id_carrera'],)
            )
            carrera['turnos'] = cursor.fetchall()

        return jsonify(carreras), 200

    except mysql.connector.Error as err:
        print("ERROR MYSQL EN /api/carreras:", repr(err), flush=True)
        return jsonify({'error': f'Error de conexión o consulta en MySQL: {err}'}), 500
    finally:
        if cursor:
            cursor.close()
        if conn and conn.is_connected():
            conn.close()


# ---------------------------------------------------------
# SOLICITUD PÚBLICA DE INSCRIPCIÓN (sin crear una cuenta)
# ---------------------------------------------------------
@app.route('/api/solicitudes-inscripcion', methods=['POST'])
def crear_solicitud_inscripcion():
    datos = request.get_json(silent=True) or {}
    nombres = str(datos.get('nombres') or '').strip()
    apellidos = str(datos.get('apellidos') or '').strip()
    correo = str(datos.get('correo') or '').strip().lower()
    telefono = str(datos.get('telefono') or '').strip()
    modulo = str(datos.get('modulo') or '').strip()

    try:
        id_carrera = int(datos.get('id_carrera'))
        id_turno = int(datos.get('id_turno'))
    except (TypeError, ValueError):
        return jsonify({'error': 'Selecciona una especialidad y un turno válidos.'}), 400

    if modulo not in MODULOS_POR_CARRERA.get(id_carrera, []):
        return jsonify({'error': 'Selecciona un módulo válido para la especialidad elegida.'}), 400

    if not nombres or len(nombres) > 100:
        return jsonify({'error': 'Ingresa nombres válidos (máximo 100 caracteres).'}), 400
    if not apellidos or len(apellidos) > 100:
        return jsonify({'error': 'Ingresa apellidos válidos (máximo 100 caracteres).'}), 400
    if len(correo) > 150 or not re.fullmatch(r'[^@\s]+@[^@\s]+\.[^@\s]+', correo):
        return jsonify({'error': 'Ingresa un correo electrónico válido.'}), 400
    if not re.fullmatch(r'[0-9+()\-\s]{7,20}', telefono) or sum(caracter.isdigit() for caracter in telefono) < 7:
        return jsonify({'error': 'Ingresa un número de celular válido.'}), 400

    conn = None
    cursor = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        configuracion = obtener_configuracion_publica(cursor)
        hoy = date.today().isoformat()
        fecha_inicio = configuracion['fecha_inicio_matricula']
        fecha_fin = configuracion['fecha_fin_matricula']
        if fecha_inicio and hoy < fecha_inicio:
            return jsonify({'error': f'Las inscripciones abrirán el {fecha_inicio}.'}), 409
        if fecha_fin and hoy > fecha_fin:
            return jsonify({'error': 'El periodo de inscripción ya finalizó.'}), 409

        cursor.execute(
            """
            SELECT s.vacantes
            FROM carreras c
            JOIN secciones_turnos s ON s.id_carrera = c.id_carrera
            WHERE c.id_carrera = %s
              AND s.id_turno = %s
              AND c.estado = 'publicada'
            """,
            (id_carrera, id_turno)
        )
        turno = cursor.fetchone()
        if not turno:
            return jsonify({'error': 'La especialidad o el turno seleccionado ya no está disponible.'}), 400
        if turno['vacantes'] <= 0:
            return jsonify({'error': 'No quedan vacantes disponibles en ese turno.'}), 409

        codigo = None
        for _ in range(10):
            candidato = f"PRE-{datetime.now().year}-{random.randint(1000, 9999)}"
            try:
                cursor.execute(
                    """
                    INSERT INTO solicitudes_inscripcion
                        (codigo_seguimiento, nombres, apellidos, correo, telefono, id_carrera, id_turno, modulo)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
                    """,
                    (candidato, nombres, apellidos, correo, telefono, id_carrera, id_turno, modulo)
                )
                codigo = candidato
                break
            except mysql.connector.IntegrityError:
                continue

        if not codigo:
            conn.rollback()
            return jsonify({'error': 'No se pudo generar un código de seguimiento. Intenta nuevamente.'}), 500

        conn.commit()
        return jsonify({
            'mensaje': 'Solicitud de inscripción recibida.',
            'codigo_seguimiento': codigo,
            'estado': 'Recibida'
        }), 201

    except mysql.connector.Error as err:
        if conn:
            conn.rollback()
        return jsonify({'error': f'Error de base de datos: {err}'}), 500
    finally:
        if cursor:
            cursor.close()
        if conn and conn.is_connected():
            conn.close()


@app.route('/api/solicitudes-inscripcion', methods=['GET'])
def obtener_solicitudes_inscripcion():
    error_acceso = validar_acceso_personal()
    if error_acceso:
        return error_acceso

    conn = None
    cursor = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute(
            """
            SELECT s.codigo_seguimiento, s.nombres, s.apellidos, s.correo, s.telefono,
                   s.id_solicitud, s.modulo, s.estado, s.fecha_solicitud,
                   c.nombre AS carrera, t.nombre_turno AS turno
            FROM solicitudes_inscripcion s
            JOIN carreras c ON c.id_carrera = s.id_carrera
            JOIN secciones_turnos t ON t.id_turno = s.id_turno
            ORDER BY s.fecha_solicitud DESC, s.id_solicitud DESC
            """
        )
        return jsonify(cursor.fetchall()), 200

    except mysql.connector.Error as err:
        print("ERROR MYSQL EN GET /api/solicitudes-inscripcion:", repr(err), flush=True)
        return jsonify({'error': f'Error de base de datos: {err}'}), 500
    finally:
        if cursor:
            cursor.close()
        if conn and conn.is_connected():
            conn.close()


@app.route('/api/solicitudes-inscripcion/<int:id_solicitud>/estado', methods=['PATCH'])
def actualizar_estado_solicitud_inscripcion(id_solicitud):
    error_acceso = validar_acceso_personal()
    if error_acceso:
        return error_acceso

    datos = request.get_json(silent=True) or {}
    nuevo_estado = datos.get('estado')
    if nuevo_estado not in ('Aprobada', 'Rechazada'):
        return jsonify({'error': 'El estado debe ser Aprobada o Rechazada.'}), 400

    conn = None
    cursor = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute(
            """
            SELECT estado
            FROM solicitudes_inscripcion
            WHERE id_solicitud = %s
            FOR UPDATE
            """,
            (id_solicitud,)
        )
        solicitud = cursor.fetchone()
        if not solicitud:
            return jsonify({'error': 'No se encontró la solicitud.'}), 404
        if solicitud['estado'] in ('Aprobada', 'Rechazada', 'Cerrada'):
            return jsonify({'error': 'Esta solicitud ya fue resuelta.'}), 409

        cursor.execute(
            """
            UPDATE solicitudes_inscripcion
            SET estado = %s
            WHERE id_solicitud = %s
            """,
            (nuevo_estado, id_solicitud)
        )
        conn.commit()
        return jsonify({'mensaje': f'Solicitud {nuevo_estado.lower()} correctamente.', 'estado': nuevo_estado}), 200
    except mysql.connector.Error as err:
        if conn:
            conn.rollback()
        print("ERROR MYSQL EN PATCH /api/solicitudes-inscripcion:", repr(err), flush=True)
        return jsonify({'error': f'Error de base de datos: {err}'}), 500
    finally:
        if cursor:
            cursor.close()
        if conn and conn.is_connected():
            conn.close()


# ---------------------------------------------------------
# 2. REGISTRO DE ESTUDIANTE (RF-06, RF-07, RNF-03)
# ---------------------------------------------------------
@app.route('/api/registro', methods=['POST'])
def registrar_estudiante():
    datos = request.get_json(silent=True) or {}
    campos_req = ['dni', 'nombres', 'apellidos', 'correo', 'telefono', 'password']

    if not all(str(datos.get(c) or '').strip() for c in campos_req):
        return jsonify({'error': 'Todos los campos son obligatorios'}), 400

    dni = str(datos['dni']).strip()
    correo = str(datos['correo']).strip()
    nombres = str(datos['nombres']).strip()
    apellidos = str(datos['apellidos']).strip()
    telefono = str(datos['telefono']).strip()
    password = str(datos['password'])

    conn = None
    cursor = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor()

        password_hash = generate_password_hash(password)

        cursor.execute(
            """
            INSERT INTO usuarios (nombre_usuario, correo, hash_contrasena, rol, estado)
            VALUES (%s, %s, %s, 'estudiante', 'activo')
            """,
            (dni, correo, password_hash)
        )
        id_usuario = cursor.lastrowid

        cursor.execute(
            """
            INSERT INTO estudiantes (id_usuario, documento, nombres, apellidos, telefono)
            VALUES (%s, %s, %s, %s, %s)
            """,
            (id_usuario, dni, nombres, apellidos, telefono)
        )

        conn.commit()
        return jsonify({'mensaje': 'Cuenta creada correctamente. Ahora puedes iniciar sesión.'}), 201

    except mysql.connector.IntegrityError:
        if conn:
            conn.rollback()
        return jsonify({'error': 'El DNI o correo electrónico ya se encuentra registrado.'}), 409
    except mysql.connector.Error as err:
        if conn:
            conn.rollback()
        return jsonify({'error': f'Error de base de datos: {err}'}), 500
    finally:
        if cursor:
            cursor.close()
        if conn and conn.is_connected():
            conn.close()


# ---------------------------------------------------------
# 3. INICIO DE SESIÓN (RF-07, RNF-01)
# ---------------------------------------------------------
@app.route('/api/login', methods=['POST'])
def login():
    datos = request.get_json(silent=True) or {}
    usuario = (datos.get('usuario') or '').strip()
    password = datos.get('password') or ''

    if not usuario or not password:
        return jsonify({'error': 'Debe ingresar usuario/correo y contraseña.'}), 400

    conn = None
    cursor = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT u.id_usuario, u.nombre_usuario, u.correo, u.hash_contrasena,
                   u.rol, u.estado, e.id_estudiante, e.nombres, e.apellidos, e.documento
            FROM usuarios u
            LEFT JOIN estudiantes e ON u.id_usuario = e.id_usuario
            WHERE u.nombre_usuario = %s OR u.correo = %s
            LIMIT 1
            """,
            (usuario, usuario)
        )
        user = cursor.fetchone()

        if user and check_password_hash(user['hash_contrasena'], password):
            if user['estado'] != 'activo':
                return jsonify({'error': 'El usuario se encuentra inactivo.'}), 403

            del user['hash_contrasena']
            del user['estado']
            return jsonify({'mensaje': 'Acceso exitoso', 'usuario': user}), 200

        return jsonify({'error': 'Credenciales incorrectas'}), 401

    except mysql.connector.Error as err:
        return jsonify({'error': f'Error de base de datos: {err}'}), 500
    finally:
        if cursor:
            cursor.close()
        if conn and conn.is_connected():
            conn.close()


# ---------------------------------------------------------
# 4. ENVIAR SOLICITUD DE AUTOMATRÍCULA (RF-10, RF-12)
# ---------------------------------------------------------
@app.route('/api/matriculas', methods=['POST'])
def crear_matricula():
    datos = request.get_json(silent=True) or {}
    id_estudiante = datos.get('id_estudiante')
    id_carrera = datos.get('id_carrera')
    id_turno = datos.get('id_turno')

    if not all([id_estudiante, id_carrera, id_turno]):
        return jsonify({'error': 'Debe iniciar sesión como estudiante y seleccionar carrera y turno.'}), 400

    conn = None
    cursor = None
    try:
        conn = get_db_connection()
        conn.autocommit = False
        cursor = conn.cursor(dictionary=True)

        # Verificar que el estudiante exista
        cursor.execute("SELECT id_estudiante FROM estudiantes WHERE id_estudiante = %s", (id_estudiante,))
        if not cursor.fetchone():
            conn.rollback()
            return jsonify({'error': 'El perfil de estudiante no es válido.'}), 404

        # Bloquear la fila del turno para evitar condiciones de carrera
        cursor.execute(
            """
            SELECT vacantes
            FROM secciones_turnos
            WHERE id_turno = %s AND id_carrera = %s
            FOR UPDATE
            """,
            (id_turno, id_carrera)
        )
        turno = cursor.fetchone()
        if not turno:
            conn.rollback()
            return jsonify({'error': 'El turno seleccionado no corresponde a la carrera elegida.'}), 400
        if turno['vacantes'] <= 0:
            conn.rollback()
            return jsonify({'error': 'Lo sentimos, ya no quedan vacantes en este turno.'}), 400

        # Obtener periodo activo
        cursor.execute(
            """
            SELECT id_periodo
            FROM periodos
            WHERE estado = 'activo'
            ORDER BY id_periodo DESC
            LIMIT 1
            """
        )
        periodo = cursor.fetchone()
        if not periodo:
            conn.rollback()
            return jsonify({'error': 'No hay un periodo académico activo en este momento.'}), 400

        # Evitar matrícula duplicada en la misma carrera y periodo
        cursor.execute(
            """
            SELECT id_matricula
            FROM matriculas
            WHERE id_estudiante = %s
              AND id_carrera = %s
              AND id_periodo = %s
              AND estado NOT IN ('Anulada', 'Rechazada')
            LIMIT 1
            """,
            (id_estudiante, id_carrera, periodo['id_periodo'])
        )
        if cursor.fetchone():
            conn.rollback()
            return jsonify({'error': 'Ya tienes una solicitud o matrícula activa para esta carrera en el periodo actual.'}), 409

        # Generar código único de seguimiento
        codigo = None
        for _ in range(10):
            candidato = f"MAT-{datetime.now().year}-{random.randint(1000, 9999)}"
            try:
                cursor.execute(
                    """
                    INSERT INTO matriculas (codigo_seguimiento, id_estudiante, id_carrera, id_turno, id_periodo, estado)
                    VALUES (%s, %s, %s, %s, %s, 'Enviada')
                    """,
                    (candidato, id_estudiante, id_carrera, id_turno, periodo['id_periodo'])
                )
                codigo = candidato
                break
            except mysql.connector.IntegrityError:
                continue

        if not codigo:
            conn.rollback()
            return jsonify({'error': 'No se pudo generar un código de seguimiento único, intente de nuevo.'}), 500

        # Descontar 1 vacante de forma segura
        cursor.execute(
            """
            UPDATE secciones_turnos
            SET vacantes = vacantes - 1
            WHERE id_turno = %s AND id_carrera = %s AND vacantes > 0
            """,
            (id_turno, id_carrera)
        )
        if cursor.rowcount == 0:
            conn.rollback()
            return jsonify({'error': 'No se pudo reservar la vacante; intente nuevamente.'}), 409

        conn.commit()
        return jsonify({
            'mensaje': 'Solicitud de automatrícula enviada con éxito.',
            'codigo_seguimiento': codigo,
            'estado': 'Enviada'
        }), 201

    except mysql.connector.Error as err:
        if conn:
            conn.rollback()
        return jsonify({'error': f'Error de base de datos: {err}'}), 500
    finally:
        if cursor:
            cursor.close()
        if conn and conn.is_connected():
            conn.close()


# ---------------------------------------------------------
# 5. CONSULTAR MIS SOLICITUDES (RF-13)
# ---------------------------------------------------------
@app.route('/api/matriculas/<int:id_estudiante>', methods=['GET'])
def mis_matriculas(id_estudiante):
    conn = None
    cursor = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT m.codigo_seguimiento, m.estado, m.observacion, m.fecha_solicitud,
                   c.nombre AS carrera, t.nombre_turno AS turno, p.nombre AS periodo
            FROM matriculas m
            JOIN carreras c ON m.id_carrera = c.id_carrera
            JOIN secciones_turnos t ON m.id_turno = t.id_turno
            JOIN periodos p ON m.id_periodo = p.id_periodo
            WHERE m.id_estudiante = %s
            ORDER BY m.fecha_solicitud DESC
            """,    
            (id_estudiante,)
        )

        lista = cursor.fetchall()
        return jsonify(lista), 200

    except mysql.connector.Error as err:
        return jsonify({'error': f'Error de base de datos: {err}'}), 500
    finally:
        if cursor:
            cursor.close()
        if conn and conn.is_connected():
            conn.close()


if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    debug_mode = os.environ.get('FLASK_DEBUG', 'false').lower() == 'true'
    app.run(host='0.0.0.0', debug=debug_mode, port=port)