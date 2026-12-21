-- Base de datos de AGOCA
-- Ejecutar en MySQL Workbench para crear la base y sus tablas.

CREATE DATABASE IF NOT EXISTS agoca_db
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE agoca_db;

-- Clientes y administradores
CREATE TABLE IF NOT EXISTS usuarios (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    correo VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,  -- se guardará cifrada, nunca en texto plano
    rol ENUM('cliente', 'administrador') DEFAULT 'cliente',
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Catálogo de cuadros
CREATE TABLE IF NOT EXISTS cuadros (
    id_cuadro INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    categoria VARCHAR(50) NULL,      -- ej. Clásicos, Modernos (se definen con el negocio)
    medidas VARCHAR(50) NOT NULL,
    descripcion TEXT,
    precio DECIMAL(10,2) NOT NULL,
    imagen_url VARCHAR(255)
);

-- Eventos anteriores (bodas, XV años, etc.)
CREATE TABLE IF NOT EXISTS eventos (
    id_evento INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(150) NOT NULL,
    categoria VARCHAR(50) NOT NULL,
    fecha_evento DATE,
    imagen_portada VARCHAR(255)
);

-- Fotos y videos de cada evento
CREATE TABLE IF NOT EXISTS galeria (
    id_media INT AUTO_INCREMENT PRIMARY KEY,
    id_evento INT NOT NULL,
    tipo ENUM('foto', 'video') NOT NULL,
    ruta_archivo VARCHAR(255) NOT NULL,
    es_gratuito BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (id_evento) REFERENCES eventos(id_evento) ON DELETE CASCADE
);

-- Pedidos de cuadros o compras de descargas
CREATE TABLE IF NOT EXISTS pedidos (
    id_pedido INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    tipo_pedido ENUM('cuadro', 'descarga_galeria') NOT NULL,
    detalles TEXT,
    total DECIMAL(10,2) NOT NULL,
    estado ENUM('pendiente', 'completado', 'cancelado') DEFAULT 'pendiente',
    fecha_pedido TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE CASCADE
);

-- Cuadros de ejemplo del prototipo (precios por confirmar con el negocio)
INSERT INTO cuadros (nombre, medidas, descripcion, precio, imagen_url)
SELECT * FROM (
  SELECT 'Cuadro Clásico' AS nombre, '30x40 cm' AS medidas, 'Diseño elegante para fotografías familiares y eventos.' AS descripcion, 850.00 AS precio, 'img/cuadros/cuadro1.jpg' AS imagen_url UNION ALL
  SELECT 'Cuadro Moderno', '40x50 cm', 'Diseño contemporáneo para fotografías especiales.', 1050.00, 'img/cuadros/cuadro2.jpg' UNION ALL
  SELECT 'Cuadro Elegante', '50x60 cm', 'Acabado sofisticado para momentos inolvidables.', 1350.00, 'img/cuadros/cuadro3.jpg' UNION ALL
  SELECT 'Cuadro Personalizado', 'A medida', 'Personaliza el diseño de tu cuadro según tu estilo.', 900.00, 'img/cuadros/cuadro4.jpg'
) AS ejemplos
WHERE NOT EXISTS (SELECT 1 FROM cuadros);
