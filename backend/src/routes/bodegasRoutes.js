const express = require("express");
const router = express.Router();
const bodegasController = require("../controllers/bodegasController");

// Rutas CRUD
router.get("/", bodegasController.getBodegas);
router.post("/", bodegasController.createBodega);
router.put("/:id", bodegasController.updateBodega);
router.delete("/:id", bodegasController.deleteBodega);
router.get("/buscar/:valor", bodegasController.buscarBodega);

module.exports = router;
