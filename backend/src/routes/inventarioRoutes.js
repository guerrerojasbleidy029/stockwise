const express = require("express");
const router = express.Router();
const inventarioController = require("../controllers/inventarioController");

// Rutas CRUD
router.get("/", inventarioController.getInventario);
router.get("/:id", inventarioController.getInventarioById);
router.post("/", inventarioController.addInventario);
router.put("/:id", inventarioController.updateInventario);
router.delete("/:id", inventarioController.deleteInventario);

module.exports = router;
