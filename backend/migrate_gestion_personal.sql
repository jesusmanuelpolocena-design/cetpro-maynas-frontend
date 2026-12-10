USE defaultdb;

ALTER TABLE solicitudes_inscripcion
  MODIFY COLUMN estado ENUM(
    'Recibida',
    'En revisión',
    'Contactado',
    'Cerrada',
    'Aprobada',
    'Rechazada'
  ) NOT NULL DEFAULT 'Recibida';

CREATE TABLE IF NOT EXISTS configuracion_sitio (
    id_configuracion TINYINT PRIMARY KEY,
    fecha_inicio_matricula DATE NULL,
    fecha_fin_matricula DATE NULL,
    anuncio_titulo VARCHAR(120) NOT NULL DEFAULT '',
    anuncio_contenido TEXT NOT NULL,
    anuncio_activo BOOLEAN NOT NULL DEFAULT FALSE,
    fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT INTO configuracion_sitio (id_configuracion, anuncio_contenido)
VALUES (1, '')
ON DUPLICATE KEY UPDATE id_configuracion = VALUES(id_configuracion);
