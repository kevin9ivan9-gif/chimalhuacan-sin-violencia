-- Chimalhuacán sin violencia: estructura de la base de datos MySQL / MariaDB (XAMPP).
--
-- Cómo usarlo en phpMyAdmin:
--   1. Crea la base "chimalhuacan" con cotejamiento utf8mb4_general_ci.
--   2. Selecciónala, entra a "Importar", elige este archivo y presiona "Importar".
-- Se puede importar varias veces: no borra tablas ni datos que ya existan.
-- Flask también ejecuta este archivo al arrancar, para crear lo que falte.
--
-- Las fechas se guardan en hora UTC; la API las convierte a la hora local al mostrarlas.
-- Los nombres de usuario usan utf8mb4_bin para distinguir mayúsculas al iniciar sesión,
-- igual que antes con SQLite.

SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS usuarios (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    usuario       VARCHAR(40) COLLATE utf8mb4_bin NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    rol           VARCHAR(20) NOT NULL DEFAULT 'comun', -- comun o personal
    creado        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Palabra secreta de recuperación (con hash, igual que la contraseña) y bloqueo por intentos.
-- ADD COLUMN IF NOT EXISTS: en una base que ya existe (XAMPP o TiDB) solo agrega lo que falta.
-- Las cuentas anteriores quedan con palabra_hash NULL: pueden crearla en Cambiar contraseña.
ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS palabra_hash VARCHAR(255) NULL;
ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS recuperar_fallidos TINYINT NOT NULL DEFAULT 0;
ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS recuperar_bloqueo DATETIME NULL; -- hasta cuándo no se puede intentar

CREATE TABLE IF NOT EXISTS colonias (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    nombre        VARCHAR(100) NOT NULL UNIQUE,
    tipo          VARCHAR(30) NULL,       -- Colonia, Barrio, Fraccionamiento o Ejido (SEPOMEX)
    codigo_postal CHAR(5) NULL,
    activa        TINYINT NOT NULL DEFAULT 1 -- 0 = ya no se ofrece en Detecte, pero se conserva para casos viejos
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Para bases creadas antes de usar el catálogo de SEPOMEX (MariaDB acepta IF NOT EXISTS aquí).
ALTER TABLE colonias ADD COLUMN IF NOT EXISTS tipo VARCHAR(30) NULL;
ALTER TABLE colonias ADD COLUMN IF NOT EXISTS codigo_postal CHAR(5) NULL;
ALTER TABLE colonias ADD COLUMN IF NOT EXISTS activa TINYINT NOT NULL DEFAULT 1;

CREATE TABLE IF NOT EXISTS detecciones (
    id         INT AUTO_INCREMENT PRIMARY KEY, -- es el folio del caso
    usuario    VARCHAR(40) COLLATE utf8mb4_bin NOT NULL,
    rol        VARCHAR(60) NOT NULL,
    lugar      VARCHAR(60) NOT NULL,
    sobre      VARCHAR(10) NOT NULL, -- yo u otra
    colonia_id INT NOT NULL,
    fecha      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (colonia_id) REFERENCES colonias(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS detecciones_respuestas (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    deteccion_id INT NOT NULL,
    codigo       VARCHAR(5) NOT NULL, -- v01 a v19 (violentómetro) o c01 a c07 (cuestionario)
    valor        TINYINT NOT NULL,    -- 1 = marcado o sí, 0 = no
    FOREIGN KEY (deteccion_id) REFERENCES detecciones(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS evaluaciones (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    deteccion_id INT NOT NULL UNIQUE,
    nivel        TINYINT NOT NULL, -- 1 Bajo, 2 Medio, 3 Alto, 4 Alerta
    fecha        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (deteccion_id) REFERENCES detecciones(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS canalizaciones (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    deteccion_id INT NOT NULL UNIQUE,
    institucion  VARCHAR(30) NOT NULL, -- clave elegida (ver instituciones.py)
    sugerida     VARCHAR(30) NOT NULL, -- clave que sugirió la regla
    fecha        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (deteccion_id) REFERENCES detecciones(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS bitacora_casos (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    deteccion_id INT NOT NULL,
    estado       VARCHAR(20) NOT NULL, -- recibido, en_revision, canalizado, en_atencion o concluido
    autor        VARCHAR(40) COLLATE utf8mb4_bin NOT NULL, -- usuario del personal, o sistema
    visto        TINYINT NOT NULL DEFAULT 1, -- 0 = la persona tiene un aviso sin leer
    fecha        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (deteccion_id) REFERENCES detecciones(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Notas internas del personal sobre un caso. Solo las ve el personal (la persona que hizo el
-- reporte no las ve en Dé seguimiento). No se editan ni se borran, igual que la bitácora.
-- CREATE TABLE IF NOT EXISTS: en una base que ya existe (XAMPP o TiDB) solo agrega esta tabla.
CREATE TABLE IF NOT EXISTS notas_casos (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    deteccion_id INT NOT NULL,
    autor        VARCHAR(40) COLLATE utf8mb4_bin NOT NULL, -- usuario del personal que la escribió
    texto        VARCHAR(1000) NOT NULL,
    fecha        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (deteccion_id) REFERENCES detecciones(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Códigos de recuperación de contraseña. Las cuentas no tienen correo: alguien del personal genera
-- un código para una cuenta y se lo entrega en persona. Se guarda solo el hash del código. Dura 30
-- minutos, sirve una vez, un código nuevo anula el anterior y se anula tras 5 intentos fallidos.
-- Los renglones no se borran: quedan como registro de quién generó cada código y cuándo.
CREATE TABLE IF NOT EXISTS codigos_recuperacion (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id  INT NOT NULL,
    codigo_hash VARCHAR(255) NOT NULL,
    creado_por  VARCHAR(40) COLLATE utf8mb4_bin NOT NULL, -- usuario del personal que lo generó
    creado      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expira      DATETIME NOT NULL,
    usado       DATETIME NULL,              -- cuándo se usó para cambiar la contraseña
    anulado     TINYINT NOT NULL DEFAULT 0, -- 1 = lo reemplazó otro código o se acabaron los intentos
    intentos    TINYINT NOT NULL DEFAULT 0, -- intentos fallidos con este código
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Datos iniciales: colonias.
-- Fuente: Catálogo Nacional de Códigos Postales de Correos de México (SEPOMEX), estado de México,
-- municipio Chimalhuacán (clave 031): 128 asentamientos. Descargado el 07/11/2026 de
-- https://www.correosdemexico.gob.mx/SSLServicios/ConsultaCP/CodigoPostal_Exportar.aspx
-- Correos de México indica que el catálogo se proporciona gratis para uso particular y que no se permite
-- su comercialización ni su distribución a terceros.

-- Filas 1 a 6: lista de la versión anterior. Se conservan para no perder casos ya registrados.
INSERT IGNORE INTO colonias (id, nombre, activa) VALUES
    (1, 'San Agustín Atlapulco', 0),
    (2, 'Santa María Nativitas', 1),
    (3, 'Xochiaca', 1),
    (4, 'San Lorenzo', 1),
    (5, 'Transfiguración', 0),
    (6, 'Otra / no sé', 1);
-- "San Agustín Atlapulco" y "Transfiguración" no aparecen con ese nombre en SEPOMEX: ya no se ofrecen.
UPDATE colonias SET activa = 0 WHERE id IN (1, 5) AND codigo_postal IS NULL;
-- Estas tres sí tienen el mismo nombre en SEPOMEX: se completan con su tipo y código postal.
UPDATE colonias SET tipo = 'Fraccionamiento', codigo_postal = '56340', activa = 1 WHERE id = 4 AND nombre = 'San Lorenzo';
UPDATE colonias SET tipo = 'Barrio', codigo_postal = '56335', activa = 1 WHERE id = 2 AND nombre = 'Santa María Nativitas';
UPDATE colonias SET tipo = 'Barrio', codigo_postal = '56350', activa = 1 WHERE id = 3 AND nombre = 'Xochiaca';

INSERT IGNORE INTO colonias (id, nombre, tipo, codigo_postal, activa) VALUES
    (7, '4 de Febrero', 'Colonia', '56335', 1),
    (8, 'Acuitlapilco Primera Sección', 'Colonia', '56335', 1),
    (9, 'Acuitlapilco Segunda Sección', 'Colonia', '56335', 1),
    (10, 'Acuitlapilco Tercera Sección', 'Colonia', '56335', 1),
    (11, 'Adolfo López Mateos', 'Colonia', '56343', 1),
    (12, 'Alfareros', 'Barrio', '56363', 1),
    (13, 'Ampliación Lomas de San Pablo', 'Colonia', '56338', 1),
    (14, 'Ampliación San Agustín', 'Colonia', '56343', 1),
    (15, 'Ampliación San Agustín Zona Oriente', 'Colonia', '56343', 1),
    (16, 'Ampliación San Agustín Zona Poniente', 'Colonia', '56343', 1),
    (17, 'Ampliación San Lorenzo (Parte Alta)', 'Colonia', '56340', 1),
    (18, 'Ampliación Xochiaca parte Alta', 'Colonia', '56350', 1),
    (19, 'Apapasco', 'Colonia', '56335', 1),
    (20, 'Apelsa', 'Fraccionamiento', '56337', 1),
    (21, 'Arboledas', 'Colonia', '56335', 1),
    (22, 'Arenitas', 'Colonia', '56337', 1),
    (23, 'Artesanos', 'Barrio', '56334', 1),
    (24, 'Arturo Montiel', 'Colonia', '56353', 1),
    (25, 'Balcones de San Agustín', 'Colonia', '56343', 1),
    (26, 'Buenos Aires', 'Colonia', '56343', 1),
    (27, 'Canasteros', 'Barrio', '56334', 1),
    (28, 'Canteros', 'Barrio', '56356', 1),
    (29, 'Carpinteros', 'Barrio', '56334', 1),
    (30, 'Cerro de Las Palomas', 'Colonia', '56340', 1),
    (31, 'Cesteros', 'Barrio', '56366', 1),
    (32, 'Chimalhuacán Centro', 'Colonia', '56330', 1),
    (33, 'Ciudad Alegre', 'Colonia', '56335', 1),
    (34, 'Constructores', 'Barrio', '56335', 1),
    (35, 'Copalera', 'Colonia', '56337', 1),
    (36, 'Cornejal', 'Colonia', '56337', 1),
    (37, 'Corte el Pocito', 'Colonia', '56338', 1),
    (38, 'Corte Escalerillas', 'Colonia', '56338', 1),
    (39, 'Corte Huatongo', 'Colonia', '56338', 1),
    (40, 'Corte la Joya', 'Colonia', '56338', 1),
    (41, 'Corte la Palma Primera Sección', 'Ejido', '56338', 1),
    (42, 'Corte la Palma Segunda Sección', 'Colonia', '56338', 1),
    (43, 'Corte Lomas de Buenavista', 'Colonia', '56338', 1),
    (44, 'Corte Portezuelos', 'Colonia', '56335', 1),
    (45, 'Corte San Isidro', 'Colonia', '56338', 1),
    (46, 'Corte San Pablo', 'Colonia', '56338', 1),
    (47, 'Corte Santa Cruz', 'Colonia', '56338', 1),
    (48, 'Corte Xolhuango', 'Colonia', '56338', 1),
    (49, 'Curtidores', 'Barrio', '56366', 1),
    (50, 'Dieciséis de Septiembre', 'Colonia', '56350', 1),
    (51, 'Diecisiete de Marzo', 'Colonia', '56343', 1),
    (52, 'Ebanistas', 'Barrio', '56363', 1),
    (53, 'Ejido San Agustín Atlapulco', 'Colonia', '56344', 1),
    (54, 'El Capulín', 'Colonia', '56337', 1),
    (55, 'El Llano de Santa María', 'Colonia', '56335', 1),
    (56, 'El Molino', 'Fraccionamiento', '56334', 1),
    (57, 'El Pocito', 'Colonia', '56337', 1),
    (58, 'Filiberto Gómez', 'Colonia', '56346', 1),
    (59, 'Fundidores', 'Barrio', '56334', 1),
    (60, 'Guadalupe', 'Colonia', '56335', 1),
    (61, 'Herreros', 'Barrio', '56334', 1),
    (62, 'Hojalateros', 'Barrio', '56366', 1),
    (63, 'Israel', 'Colonia', '56343', 1),
    (64, 'Jardines de Acuitlapilco', 'Colonia', '56335', 1),
    (65, 'Jardines de San Agustín (La Isla, Sancho Ganadero)', 'Colonia', '56343', 1),
    (66, 'José María Luis Mora', 'Colonia', '56335', 1),
    (67, 'Jugueteros', 'Barrio', '56356', 1),
    (68, 'La Joyita', 'Colonia', '56350', 1),
    (69, 'La Ladera', 'Colonia', '56337', 1),
    (70, 'La Mina', 'Colonia', '56337', 1),
    (71, 'La Rosita', 'Colonia', '56363', 1),
    (72, 'Labradores', 'Barrio', '56366', 1),
    (73, 'Lomas de Chimalhuacán', 'Colonia', '56337', 1),
    (74, 'Lomas de Chocolín', 'Colonia', '56338', 1),
    (75, 'Lomas de San Pablo', 'Colonia', '56338', 1),
    (76, 'Lomas de Totolco', 'Colonia', '56337', 1),
    (77, 'Los Olivos', 'Fraccionamiento', '56343', 1),
    (78, 'Luis Córdoba Reyes', 'Colonia', '56334', 1),
    (79, 'Luis Donaldo Colosio', 'Colonia', '56335', 1),
    (80, 'Marco Antonio Sosa', 'Colonia', '56334', 1),
    (81, 'Melchor Ocampo', 'Colonia', '56334', 1),
    (82, 'Mineros', 'Barrio', '56334', 1),
    (83, 'Miramar', 'Colonia', '56343', 1),
    (84, 'Niños Héroes', 'Colonia', '56363', 1),
    (85, 'Nueva Santa Cruz', 'Colonia', '56356', 1),
    (86, 'Nueva Tepalcates', 'Colonia', '56334', 1),
    (87, 'Olmedo', 'Colonia', '56337', 1),
    (88, 'Orfebres', 'Barrio', '56353', 1),
    (89, 'Pescadores', 'Barrio', '56334', 1),
    (90, 'Plateros', 'Barrio', '56356', 1),
    (91, 'Progreso de Oriente', 'Colonia', '56346', 1),
    (92, 'Rancho de las Nieves', 'Colonia', '56335', 1),
    (93, 'San Andrés', 'Barrio', '56337', 1),
    (94, 'San Isidro', 'Barrio', '56337', 1),
    (95, 'San José Buenavista', 'Fraccionamiento', '56343', 1),
    (96, 'San Juan Xochitenco', 'Colonia', '56360', 1),
    (97, 'San Juan Zapotla', 'Colonia', '56337', 1),
    (98, 'San Lorenzo Chimalco', 'Colonia', '56340', 1),
    (99, 'San Lorenzo Parte Alta', 'Barrio', '56340', 1),
    (100, 'San Miguel Acuitlapilco', 'Colonia', '56335', 1),
    (101, 'San Pablo', 'Barrio', '56334', 1),
    (102, 'San Pablo Parte Baja', 'Barrio', '56334', 1),
    (103, 'San Pedro', 'Barrio', '56334', 1),
    (104, 'San Pedro Parte Baja', 'Barrio', '56334', 1),
    (105, 'Santa Cecilia', 'Colonia', '56350', 1),
    (106, 'Santo Domingo', 'Colonia', '56337', 1),
    (107, 'Saraperos', 'Barrio', '56353', 1),
    (108, 'SUTAUR Oriente', 'Fraccionamiento', '56343', 1),
    (109, 'Talabarteros', 'Barrio', '56356', 1),
    (110, 'Talladores', 'Barrio', '56366', 1),
    (111, 'Tejedores', 'Barrio', '56356', 1),
    (112, 'Tepalcate', 'Colonia', '56334', 1),
    (113, 'Tepenepantla', 'Colonia', '56337', 1),
    (114, 'Tequesquináhuac', 'Colonia', '56343', 1),
    (115, 'Tierra Santa (Maravillas)', 'Fraccionamiento', '56343', 1),
    (116, 'Tlaixco', 'Colonia', '56337', 1),
    (117, 'Tlatel Xochitenco', 'Colonia', '56366', 1),
    (118, 'Tlatelco', 'Colonia', '56353', 1),
    (119, 'Transportistas', 'Barrio', '56363', 1),
    (120, 'Unión Antorchista', 'Colonia', '56335', 1),
    (121, 'Vidrieros', 'Barrio', '56356', 1),
    (122, 'Villa los Colorines', 'Fraccionamiento', '56344', 1),
    (123, 'Villa San Agustín Atlapulco', 'Colonia', '56343', 1),
    (124, 'Xaltipac', 'Colonia', '56346', 1),
    (125, 'Xochiaca 2a Sección', 'Barrio', '56350', 1),
    (126, 'Xochitenco 1a Sección', 'Colonia', '56360', 1),
    (127, 'Xochitenco 2a Sección', 'Colonia', '56360', 1),
    (128, 'Xochitenco 3a Sección', 'Colonia', '56350', 1),
    (129, 'Xochitenco Parte Alta', 'Colonia', '56350', 1),
    (130, 'Zapotla', 'Colonia', '56337', 1),
    (131, 'Zona Comunal San Agustín', 'Colonia', '56343', 1);
