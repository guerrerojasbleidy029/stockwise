const express = require("express");
const router = express.Router();
const usuariosController = require("../controllers/usuariosController");
const jwt = require("jsonwebtoken");

// Middleware simple de verificación de rol admin
function verifyAdmin(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ message: "Token requerido" });

  const token = authHeader.split(" ")[1];
  jwt.verify(token, process.env.JWT_SECRET || "secreto", (err, user) => {
    if (err) return res.status(403).json({ message: "Token inválido" });
    if (user.rol !== "admin")
      return res.status(403).json({ message: "Acceso denegado, solo administradores" });
    req.user = user;
    next();
  });
}

router.get("/", verifyAdmin, usuariosController.getUsuarios);
router.post("/", verifyAdmin, usuariosController.createUsuario);
router.put("/:id", verifyAdmin, usuariosController.updateUsuario);
router.delete("/:id", verifyAdmin, usuariosController.deleteUsuario);



module.exports = router;
