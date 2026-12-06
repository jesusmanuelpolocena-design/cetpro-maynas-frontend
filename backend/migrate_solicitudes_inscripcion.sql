CREATE TABLE IF NOT EXISTS solicitudes_inscripcion (
    id_solicitud INT AUTO_INCREMENT PRIMARY KEY,
    codigo_seguimiento VARCHAR(20) NOT NULL UNIQUE,
    nombres VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100) NOT NULL,
    correo VARCHAR(150) NOT NULL,
    telefono VARCHAR(20) NOT NULL,
    id_carrera INT NOT NULL,
    id_turno INT NOT NULL,
    modulo VARCHAR(500) NOT NULL,
    estado ENUM('Recibida', 'En revisión', 'Contactado', 'Cerrada') DEFAULT 'Recibida',
    fecha_solicitud TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_carrera) REFERENCES carreras(id_carrera),
    FOREIGN KEY (id_turno) REFERENCES secciones_turnos(id_turno)
);
