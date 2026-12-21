// Rutas de la API para los cuadros: /api/cuadros
const { Router } = require('express');
const { listarCuadros, obtenerCuadro } = require('../controllers/cuadros.controller');

const router = Router();

router.get('/', listarCuadros);     // GET /api/cuadros
router.get('/:id', obtenerCuadro);  // GET /api/cuadros/1

module.exports = router;
