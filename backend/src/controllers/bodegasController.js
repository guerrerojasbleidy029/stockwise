const db = require("../config/db");

// Obtener todas las bodegas
exports.getBodegas = (req, res) => {
  const query = "SELECT id_bodega, nombre, direccion, descripcion FROM bodegas";
  db.query(query, (err, results) => {
    if (err) {
      console.error("Error al obtener bodegas:", err);
      return res.status(500).json({ message: "Error al obtener bodegas" });
    }
    res.json(results);
  });
};

// Crear una nueva bodega
exports.createBodega = (req, res) => {
  const { nombre, direccion, descripcion } = req.body;

  if (!nombre || !direccion || !descripcion) {
    return res.status(400).json({ message: "Todos los campos son requeridos" });
  }

  const query = "INSERT INTO bodegas (nombre, direccion, descripcion) VALUES (?, ?, ?)";
  db.query(query, [nombre, direccion, descripcion], (err) => {
    if (err) {
      console.error("Error al crear bodega:", err);
      return res.status(500).json({ message: "Error al crear bodega" });
    }
    res.json({ message: "Bodega creada correctamente" });
  });
};

// Actualizar una bodega
exports.updateBodega = (req, res) => {
  const { id } = req.params;
  const { nombre, direccion, descripcion } = req.body;

  if (!nombre || !direccion || !descripcion) {
    return res.status(400).json({ message: "Todos los campos son requeridos" });
  }

  const query = "UPDATE bodegas SET nombre = ?, direccion = ?, descripcion = ? WHERE id_bodega = ?";
  db.query(query, [nombre, direccion, descripcion, id], (err) => {
    if (err) {
      console.error("Error al actualizar bodega:", err);
      return res.status(500).json({ message: "Error al actualizar bodega" });
    }
    res.json({ message: "Bodega actualizada correctamente" });
  });
};

// Eliminar una bodega
exports.deleteBodega = (req, res) => {
  const { id } = req.params;
  const query = "DELETE FROM bodegas WHERE id_bodega = ?";

  db.query(query, [id], (err) => {
    if (err) {
      console.error("Error al eliminar bodega:", err);
      return res.status(500).json({ message: "Error al eliminar bodega" });
    }
    res.json({ message: "Bodega eliminada correctamente" });
  });
};

// Buscar bodega por nombre
exports.buscarBodega = (req, res) => {
  const { valor } = req.params;
  const query = "SELECT * FROM bodegas WHERE nombre LIKE ?";
  db.query(query, [`%${valor}%`], (err, results) => {
    if (err) {
      console.error("Error al buscar bodega:", err);
      return res.status(500).json({ message: "Error al buscar bodega" });
    }
    res.json(results);
  });
};
