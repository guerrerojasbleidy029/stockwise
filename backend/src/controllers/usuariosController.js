const db = require("../config/db");
const bcrypt = require("bcryptjs");

// Obtener todos los usuarios (solo admin)
exports.getUsuarios = (req, res) => {
  const query = "SELECT id_usuario, nombre, email, rol FROM usuarios";
  db.query(query, (err, results) => {
    if (err) return res.status(500).json({ message: "Error al obtener usuarios" });
    res.json(results);
  });
};

// Crear un nuevo usuario (solo admin)
exports.createUsuario = async (req, res) => {
  const { nombre, email, password, rol } = req.body;

  if (!nombre || !email || !password)
    return res.status(400).json({ message: "Todos los campos son requeridos" });

  const hashedPassword = await bcrypt.hash(password, 10);
  const query = "INSERT INTO usuarios (nombre, email, rol, password_hash) VALUES (?, ?, ?, ?)";

  db.query(query, [nombre, email, rol || "empleado", hashedPassword], (err) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Error al crear usuario" });
    }
    res.json({ message: "Usuario creado correctamente" });
  });
};

// Actualizar usuario
exports.updateUsuario = async (req, res) => {
  const { id } = req.params;
  const { nombre, email, password, rol } = req.body;

  let query = "UPDATE usuarios SET nombre = ?, email = ?, rol = ? WHERE id_usuario = ?";
  let params = [nombre, email, rol, id];

  if (password) {
    const hashedPassword = await bcrypt.hash(password, 10);
    query = "UPDATE usuarios SET nombre = ?, email = ?, rol = ?, password_hash = ? WHERE id_usuario = ?";
    params = [nombre, email, rol, hashedPassword, id];
  }

  db.query(query, params, (err) => {
    if (err) return res.status(500).json({ message: "Error al actualizar usuario" });
    res.json({ message: "Usuario actualizado correctamente" });
  });
};

// Eliminar usuario
exports.deleteUsuario = (req, res) => {
  const { id } = req.params;
  const query = "DELETE FROM usuarios WHERE id_usuario = ?";

  db.query(query, [id], (err) => {
    if (err) return res.status(500).json({ message: "Error al eliminar usuario" });
    res.json({ message: "Usuario eliminado correctamente" });
  });
};

