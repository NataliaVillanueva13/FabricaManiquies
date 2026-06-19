CREATE DATABASE IF NOT EXISTS fabrica_maniquies;
USE fabrica_maniquies;

CREATE TABLE colores (
    id_color INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL UNIQUE,
    acabado ENUM('Mate', 'Brillante', 'Estándar', 'Satinado', 'Metalizado') DEFAULT 'Estándar'
);

CREATE TABLE materiales (
    id_material INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE modelos (
    id_modelo INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100),
    sexo ENUM('M', 'F') NOT NULL,
    edad ENUM('ADULTO', 'INFANTIL') NOT NULL
);

CREATE TABLE cabezas (
    id_cabeza INT AUTO_INCREMENT PRIMARY KEY,
    fecha_fabricacion DATE NOT NULL,
    id_color INT NOT NULL,
    id_material INT NOT NULL,
    id_modelo INT NOT NULL,
    FOREIGN KEY (id_color) REFERENCES colores(id_color),
    FOREIGN KEY (id_material) REFERENCES materiales(id_material),
    FOREIGN KEY (id_modelo) REFERENCES modelos(id_modelo)
);

CREATE TABLE torsos (
    id_torso INT AUTO_INCREMENT PRIMARY KEY,
    talle ENUM('CHICO', 'MEDIANO', 'LARGO') NOT NULL,
    fecha_fabricacion DATE NOT NULL,
    id_color INT NOT NULL,
    id_material INT NOT NULL,
    id_modelo INT NOT NULL,
    FOREIGN KEY (id_color) REFERENCES colores(id_color),
    FOREIGN KEY (id_material) REFERENCES materiales(id_material),
    FOREIGN KEY (id_modelo) REFERENCES modelos(id_modelo)
);

CREATE TABLE brazos (
    id_brazo INT AUTO_INCREMENT PRIMARY KEY,
    lado ENUM('IZQUIERDO', 'DERECHO') NOT NULL,
    fecha_fabricacion DATE NOT NULL,
    id_color INT NOT NULL,
    id_material INT NOT NULL,
    id_modelo INT NOT NULL,
    FOREIGN KEY (id_color) REFERENCES colores(id_color),
    FOREIGN KEY (id_material) REFERENCES materiales(id_material),
    FOREIGN KEY (id_modelo) REFERENCES modelos(id_modelo)
);

CREATE TABLE piernas (
    id_pierna INT AUTO_INCREMENT PRIMARY KEY,
    lado ENUM('IZQUIERDO', 'DERECHO') NOT NULL,
    fecha_fabricacion DATE NOT NULL,
    id_color INT NOT NULL,
    id_material INT NOT NULL,
    id_modelo INT NOT NULL,
    FOREIGN KEY (id_color) REFERENCES colores(id_color),
    FOREIGN KEY (id_material) REFERENCES materiales(id_material),
    FOREIGN KEY (id_modelo) REFERENCES modelos(id_modelo)
);

CREATE TABLE maniquies (
    id_maniqui INT AUTO_INCREMENT PRIMARY KEY,
    fecha_ensamblaje DATE NOT NULL,
    id_modelo INT NOT NULL,
    id_material INT, 
    id_cabeza INT NOT NULL UNIQUE,
    id_torso INT NOT NULL UNIQUE,
    id_brazo_izq INT NOT NULL UNIQUE,
    id_brazo_der INT NOT NULL UNIQUE,
    id_pierna_izq INT NOT NULL UNIQUE,
    id_pierna_der INT NOT NULL UNIQUE,
    FOREIGN KEY (id_modelo) REFERENCES modelos(id_modelo),
    FOREIGN KEY (id_material) REFERENCES materiales(id_material),
    FOREIGN KEY (id_cabeza) REFERENCES cabezas(id_cabeza),
    FOREIGN KEY (id_torso) REFERENCES torsos(id_torso),
    FOREIGN KEY (id_brazo_izq) REFERENCES brazos(id_brazo),
    FOREIGN KEY (id_brazo_der) REFERENCES brazos(id_brazo),
    FOREIGN KEY (id_pierna_izq) REFERENCES piernas(id_pierna),
    FOREIGN KEY (id_pierna_der) REFERENCES piernas(id_pierna)
);