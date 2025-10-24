const express = require("express");
const router = express.Router();
const {
  getDashboardData,
  getUltimosMovimientos
} = require("../controllers/homeController");

// Ruta principal del dashboard
router.get("/dashboard", getDashboardData);

// Últimos movimientos
router.get("/movimientos", getUltimosMovimientos);

module.exports = router;
