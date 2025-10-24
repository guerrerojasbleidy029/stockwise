const express = require("express");
const router = express.Router();
const categoriasController = require("../controllers/categoriasController");


// Obtener todas las categorías
router.get("/", categoriasController.getCategorias);

// Crear nueva categoría (sin restricción de rol)
router.post("/", categoriasController.createCategoria);

// Actualizar categoría (sin restricción de rol)
router.put("/:id",  categoriasController.updateCategoria);

// Eliminar categoría (sin restricción de rol)
router.delete("/:id",  categoriasController.deleteCategoria);

module.exports = router;
