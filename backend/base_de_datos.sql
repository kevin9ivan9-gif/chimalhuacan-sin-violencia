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

CREATE TABLE IF NOT EXISTS colonias (
    id     INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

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

-- Datos iniciales: colonias. Los números (id) se fijan para que coincidan con los de SQLite.
INSERT IGNORE INTO colonias (id, nombre) VALUES
    (1, 'San Agustín Atlapulco'),
    (2, 'Santa María Nativitas'),
    (3, 'Xochiaca'),
    (4, 'San Lorenzo'),
    (5, 'Transfiguración'),
    (6, 'Otra / no sé');
