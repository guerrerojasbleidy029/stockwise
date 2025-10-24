const express = require("express");
const router = express.Router();
const movimientosController = require("../controllers/movimientosController");

//  Rutas CRUD
router.get("/", movimientosController.getMovimientos);
router.post("/", movimientosController.addMovimiento);
router.put("/:id", movimientosController.updateMovimiento);
router.delete("/:id", movimientosController.deleteMovimiento);

module.exports = router;
