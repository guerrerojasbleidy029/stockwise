const db = require("../config/db");

// Obtener todas las categorías
exports.getCategorias = (req, res) => {
  const query = "SELECT id_categoria, nombre, descripcion FROM categorias";
  db.query(query, (err, results) => {
    if (err) {
      console.error("Error al obtener categorías:", err);
      return res.status(500).json({ message: "Error al obtener categorías" });
    }
    res.json(results);
  });
};

// Crear una nueva categoría
exports.createCategoria = (req, res) => {
  const { nombre, descripcion } = req.body;

  if (!nombre || !descripcion) {
    return res.status(400).json({ message: "Todos los campos son requeridos" });
  }

  const query = "INSERT INTO categorias (nombre, descripcion) VALUES (?, ?)";
  db.query(query, [nombre, descripcion], (err) => {
    if (err) {
      console.error("Error al crear categoría:", err);
      return res.status(500).json({ message: "Error al crear categoría" });
    }
    res.json({ message: "Categoría creada correctamente" });
  });
};

// Actualizar una categoría
exports.updateCategoria = (req, res) => {
  const { id } = req.params;
  const { nombre, descripcion } = req.body;

  if (!nombre || !descripcion) {
    return res.status(400).json({ message: "Todos los campos son requeridos" });
  }

  const query =
    "UPDATE categorias SET nombre = ?, descripcion = ? WHERE id_categoria = ?";
  db.query(query, [nombre, descripcion, id], (err) => {
    if (err) {
      console.error("Error al actualizar categoría:", err);
      return res.status(500).json({ message: "Error al actualizar categoría" });
    }
    res.json({ message: "Categoría actualizada correctamente" });
  });
};

// Eliminar una categoría
exports.deleteCategoria = (req, res) => {
  const { id } = req.params;
  const query = "DELETE FROM categorias WHERE id_categoria = ?";

  db.query(query, [id], (err) => {
    if (err) {
      console.error("Error al eliminar categoría:", err);
      return res.status(500).json({ message: "Error al eliminar categoría" });
    }
    res.json({ message: "Categoría eliminada correctamente" });
  });
};
