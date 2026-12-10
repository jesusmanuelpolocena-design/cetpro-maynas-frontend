USE defaultdb;

CREATE TABLE IF NOT EXISTS modulos_carrera (
    id_modulo INT AUTO_INCREMENT PRIMARY KEY,
    id_carrera INT NOT NULL,
    nombre_modulo VARCHAR(500) NOT NULL,
    FOREIGN KEY (id_carrera) REFERENCES carreras(id_carrera) ON DELETE CASCADE
);

ALTER TABLE secciones_turnos
  MODIFY COLUMN nombre_turno VARCHAR(100) NOT NULL,
  ADD COLUMN activo BOOLEAN NOT NULL DEFAULT TRUE;

ALTER TABLE carreras
  ADD COLUMN modalidad VARCHAR(50) NOT NULL DEFAULT 'Presencial',
  ADD COLUMN certificacion VARCHAR(250) NOT NULL DEFAULT '';

CREATE TABLE IF NOT EXISTS docentes (
    id_docente INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL UNIQUE,
    cargo VARCHAR(100) NOT NULL,
    especialidad VARCHAR(180) NOT NULL,
    turno VARCHAR(60) NULL,
    activo BOOLEAN NOT NULL DEFAULT TRUE
);

INSERT IGNORE INTO docentes (nombre, cargo, especialidad, turno) VALUES
('HINOJOSA CHAVEZ JORGE RUPERTO', 'Jerárquico', 'Director', NULL),
('RENGIFO PINEDO MARIESTHELL', 'Jerárquico', 'Coordinadora Académica', 'Mañana'),
('LOPEZ NARO MARA YADIRA', 'Jerárquico', 'Coordinadora Académica', 'Tarde'),
('GOMEZ SILVA ROCIO DEL PILAR', 'Administrativo', 'Secretaria', 'Mañana'),
('FLORES CORDOVA SELVA', 'Administrativo', 'Secretaria', 'Tarde'),
('LAVINTO TORRES JUAN HOLMEDO', 'Administrativo', 'Personal de servicio', 'Mañana'),
('GUERRA MORI ORLANDO MANUEL', 'Administrativo', 'Personal de servicio', 'Tarde'),
('ASPAJO VASQUEZ ROBERTO ENRIQUE', 'Administrativo', 'Personal de servicio', 'Noche'),
('INGA VASQUEZ VALENTINA CESILIA', 'Docente', 'Fabricación de prendas de vestir', 'Mañana'),
('LOPEZ CANAYO NEYBA', 'Docente', 'Fabricación de prendas de vestir', 'Noche'),
('TELLO HIDALGO ROCIO', 'Docente', 'Estampado de prendas de vestir', 'Noche'),
('RUIZ RIOS ZOILA HURI', 'Docente', 'Recepción para servicios de hostelería', 'Mañana'),
('ALVAREZ SANTILLAN EDUARDO', 'Docente', 'Recepción para servicios de hostelería', 'Noche'),
('SILVA PALIZA CLAUDIA VERONIKA', 'Docente', 'Panificación industrial', 'Mañana'),
('RUIZ VASQUEZ SEGUNDO MILTON CESAR', 'Docente', 'Panificación industrial', 'Noche'),
('PAREDES LOPEZ DIANA CAROLINA', 'Docente', 'Cocina', 'Mañana'),
('GUERRA AGUILAR MIRTHA MARINA', 'Docente', 'Cocina', 'Noche'),
('PANDURO PINEDO ROCIO ALDRIANA', 'Docente', 'Estilismo', 'Mañana'),
('ESCOBEDO SHIHUANGO YADIRA BRIGITH', 'Docente', 'Estilismo', 'Noche'),
('RENGIFO CASTILLO RUBELA', 'Docente', 'Apoyo administrativo', 'Mañana'),
('MACEDO PINEDO JUAN CARLOS', 'Docente', 'Apoyo administrativo', 'Tarde'),
('LOPEZ NARO KARLA VERONICA', 'Docente', 'Apoyo administrativo', 'Noche'),
('TRIGOSO LOPEZ PAOLA EMIRA', 'Docente', 'Asistencia en contabilidad', 'Mañana'),
('NUÑEZ LACHOS LINDA MEYRI', 'Docente', 'Asistencia en contabilidad', 'Mañana'),
('HUANUIRI AHUANARI HITLER LADISLAO', 'Docente', 'Asistencia en contabilidad', 'Noche'),
('FLORES TELLO OLGA', 'Docente', 'Mecánica de motos y vehículos afines', 'Mañana'),
('ARMAS CHAVEZ ROMULO', 'Docente', 'Mantenimiento de motos y vehículos afines', 'Noche'),
('LOYOLA SAAVEDRA EMERSON', 'Docente', 'Bar y coctelería', 'Noche'),
('MARIN APAGUEÑO LADMARLOP', 'Docente', 'Mantenimiento de sistemas eléctricos', 'Noche'),
('LLERENA DIAZ MARCO ANTONIO', 'Docente', 'Soldadura', 'Mañana'),
('VASQUEZ VALDERRAMA GRACIELA', 'Docente', 'Soldadura', 'Noche'),
('SIAS MONTESINOS LESLIA ENITH', 'Docente', 'Plataforma y servicios de tecnologías de la información', 'Mañana'),
('VILCHEZ ESCOBEDO ENRIQUE ROBERTO', 'Docente', 'Plataforma y servicios de tecnologías de la información', 'Noche'),
('RODRIGUEZ ACOSTA DANIELA CRUZ', 'Docente', 'Plataforma y servicios de tecnologías de la información', 'Mañana'),
('RODRIGUEZ ALVA GISELA', 'Docente', 'Plataforma y servicios de tecnologías de la información', 'Noche'),
('RUIZ ASIU TONY HAROLD', 'Docente', 'Soporte técnico', NULL);
