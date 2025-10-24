const { dbPromise } = require("../config/db");

//  Obtener todo el inventario
exports.getInventario = async (req, res) => {
  try {
    const [rows] = await dbPromise.query("SELECT * FROM inventario");
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener inventario", error });
  }
};

//  Crear nuevo registro de inventario
exports.addInventario = async (req, res) => {
  try {
    console.log("📦 Datos recibidos:", req.body); 

    const { producto_id, bodega_id, cantidad_actual } = req.body;

    if (!producto_id || !bodega_id) {
      return res.status(400).json({ message: "Campos incompletos" });
    }

    const [result] = await dbPromise.query(
      "INSERT INTO inventario (producto_id, bodega_id, cantidad_actual) VALUES (?, ?, ?)",
      [producto_id, bodega_id, cantidad_actual || 0]
    );

    res.json({
      id_inventario: result.insertId,
      message: "Inventario agregado correctamente",
    });
  } catch (error) {
    console.error("❌ Error al crear inventario:", error); // 👈 Importante
    res.status(500).json({ message: "Error al crear inventario", error });
  }
};


//  Actualizar inventario
exports.updateInventario = async (req, res) => {
  try {
    const { id } = req.params;
    const { producto_id, bodega_id, cantidad_actual } = req.body;

    await dbPromise.query(
      "UPDATE inventario SET producto_id = ?, bodega_id = ?, cantidad_actual = ?, ultima_actualizacion = CURRENT_TIMESTAMP WHERE id_inventario = ?",
      [producto_id, bodega_id, cantidad_actual, id]
    );

    res.json({ message: "Inventario actualizado correctamente" });
  } catch (error) {
    res.status(500).json({ message: "Error al actualizar inventario", error });
  }
};

//  Eliminar inventario
exports.deleteInventario = async (req, res) => {
  try {
    const { id } = req.params;
    await dbPromise.query("DELETE FROM inventario WHERE id_inventario = ?", [id]);
    res.json({ message: "Inventario eliminado correctamente" });
  } catch (error) {
    res.status(500).json({ message: "Error al eliminar inventario", error });
  }
};

//  Buscar inventario por producto_id o bodega_id
exports.getInventarioById = async (req, res) => {
  try {
    const { q } = req.query;
    const [rows] = await dbPromise.query(
      "SELECT * FROM inventario WHERE producto_id LIKE ? OR bodega_id LIKE ?",
      [`%${q}%`, `%${q}%`]
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: "Error al buscar inventario", error });
  }
};
