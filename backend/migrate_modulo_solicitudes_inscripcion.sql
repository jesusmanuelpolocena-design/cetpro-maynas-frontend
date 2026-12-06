USE defaultdb;

ALTER TABLE solicitudes_inscripcion
  ADD COLUMN modulo VARCHAR(500) NULL AFTER id_turno;

DESCRIBE solicitudes_inscripcion;