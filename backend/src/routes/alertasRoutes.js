const express = require("express");
const router = express.Router();
const {
  getAlertas,
  actualizarEstado,
  generarAlertasAutomatica,
} = require("../controllers/alertasController");

// 🔹 Endpoint opcional (por si se quiere forzar generación manual)
router.post("/generar", async (req, res) => {
  try {
    await generarAlertasAutomatica();
    res.json({ message: "Alertas generadas correctamente" });
  } catch (error) {
    console.error("Error generando alertas manualmente:", error);
    res.status(500).json({ error: "Error generando alertas" });
  }
});

// 🔹 Listar alertas
router.get("/", getAlertas);

// 🔹 Cambiar estado
router.put("/:id", actualizarEstado);

module.exports = router;
