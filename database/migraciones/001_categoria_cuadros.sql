-- Agrega la columna "categoria" a la tabla cuadros.
-- Ejecútalo UNA sola vez en tu base agoca_db (por ejemplo desde DataGrip).
USE agoca_db;

ALTER TABLE cuadros
  ADD COLUMN categoria VARCHAR(50) NULL AFTER nombre;

-- Ejemplo para asignar categoría cuando el negocio las defina:
-- UPDATE cuadros SET categoria = 'Clásicos' WHERE id_cuadro IN (1, 3);
