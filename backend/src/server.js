// Servidor principal de AGOCA.
// 1) Sirve las páginas de la carpeta frontend.
// 2) Ofrece la API en /api conectada a MySQL.
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const express = require('express');
const pool = require('./config/db');
const cuadrosRoutes = require('./routes/cuadros.routes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Páginas del sitio (index.html, css, js, img, paginas/)
app.use(express.static(path.join(__dirname, '..', '..', 'frontend')));

// Comprueba que el servidor y la base de datos responden
app.get('/api/salud', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ servidor: 'ok', baseDeDatos: 'ok' });
  } catch (error) {
    res.status(500).json({ servidor: 'ok', baseDeDatos: 'sin conexión', detalle: error.code });
  }
});

app.use('/api/cuadros', cuadrosRoutes);

// Ruta de la API que no existe
app.use('/api', (req, res) => {
  res.status(404).json({ mensaje: 'Ruta no encontrada' });
});

// Errores no controlados
app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ mensaje: 'Error interno del servidor' });
});

app.listen(PORT, () => {
  console.log(`AGOCA funcionando en http://localhost:${PORT}`);
});
