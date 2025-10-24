// backend/routes/productosRoutes.js
const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const productosController = require("../controllers/productosController");


// Rutas CRUD (sin restricción de roles)
router.get("/", productosController.getProductos);
router.post("/", productosController.createProducto);
router.put("/:id", productosController.updateProducto);
router.delete("/:id", productosController.deleteProducto);

module.exports = router;
