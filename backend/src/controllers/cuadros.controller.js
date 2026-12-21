// Lógica de los cuadros: consulta la tabla "cuadros" de agoca_db.
const pool = require('../config/db');

async function listarCuadros(req, res, next) {
  try {
    const [filas] = await pool.query(
      'SELECT id_cuadro, nombre, categoria, medidas, descripcion, precio, imagen_url FROM cuadros ORDER BY id_cuadro'
    );
    res.json(filas);
  } catch (error) {
    next(error);
  }
}

async function obtenerCuadro(req, res, next) {
  try {
    const [filas] = await pool.query(
      'SELECT id_cuadro, nombre, categoria, medidas, descripcion, precio, imagen_url FROM cuadros WHERE id_cuadro = ?',
      [req.params.id]
    );
    if (filas.length === 0) {
      return res.status(404).json({ mensaje: 'Cuadro no encontrado' });
    }
    res.json(filas[0]);
  } catch (error) {
    next(error);
  }
}

module.exports = { listarCuadros, obtenerCuadro };
