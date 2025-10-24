const db = require("../config/db");

// Obtener todos los proveedores
exports.getProveedores = (req, res) => {
  const query = "SELECT id_proveedor, nombre, contacto, telefono, direccion FROM proveedores";
  db.query(query, (err, results) => {
    if (err) {
      console.error("Error al obtener proveedores:", err);
      return res.status(500).json({ message: "Error al obtener proveedores" });
    }
    res.json(results);
  });
};

// Crear un nuevo proveedor
exports.createProveedor = (req, res) => {
  const { nombre, contacto, telefono, direccion } = req.body;

  if (!nombre || !contacto || !telefono || !direccion) {
    return res.status(400).json({ message: "Todos los campos son requeridos" });
  }

  const query = "INSERT INTO proveedores (nombre, contacto, telefono, direccion) VALUES (?, ?, ?, ?)";
  db.query(query, [nombre, contacto, telefono, direccion], (err) => {
    if (err) {
      console.error("Error al crear proveedor:", err);
      return res.status(500).json({ message: "Error al crear proveedor" });
    }
    res.json({ message: "Proveedor creado correctamente" });
  });
};

// Actualizar un proveedor
exports.updateProveedor = (req, res) => {
  const { id } = req.params;
  const { nombre, contacto, telefono, direccion } = req.body;

  if (!nombre || !contacto || !telefono || !direccion) {
    return res.status(400).json({ message: "Todos los campos son requeridos" });
  }

  const query = "UPDATE proveedores SET nombre=?, contacto=?, telefono=?, direccion=? WHERE id_proveedor=?";
  db.query(query, [nombre, contacto, telefono, direccion, id], (err) => {
    if (err) {
      console.error("Error al actualizar proveedor:", err);
      return res.status(500).json({ message: "Error al actualizar proveedor" });
    }
    res.json({ message: "Proveedor actualizado correctamente" });
  });
};

// Eliminar un proveedor
exports.deleteProveedor = (req, res) => {
  const { id } = req.params;
  const query = "DELETE FROM proveedores WHERE id_proveedor=?";

  db.query(query, [id], (err) => {
    if (err) {
      console.error("Error al eliminar proveedor:", err);
      return res.status(500).json({ message: "Error al eliminar proveedor" });
    }
    res.json({ message: "Proveedor eliminado correctamente" });
  });
};

// Buscar proveedor por nombre
exports.searchProveedor = (req, res) => {
  const { valor } = req.params;
  const query = "SELECT * FROM proveedores WHERE nombre LIKE ?";
  db.query(query, [`%${valor}%`], (err, results) => {
    if (err) {
      console.error("Error al buscar proveedor:", err);
      return res.status(500).json({ message: "Error al buscar proveedor" });
    }
    res.json(results);
  });
};
