const { dbPromise } = require("../config/db");

// ✅ Obtener todos los movimientos
const getMovimientos = async (req, res) => {
  try {
    const [rows] = await dbPromise.query(`
      SELECT m.*, 
             p.nombre AS producto, 
             b.nombre AS bodega, 
             u.nombre AS usuario
      FROM movimientos m
      LEFT JOIN productos p ON m.producto_id = p.id_producto
      LEFT JOIN bodegas b ON m.bodega_id = b.id_bodega
      LEFT JOIN usuarios u ON m.usuario_id = u.id_usuario
      ORDER BY m.fecha DESC
    `);
    res.json(rows);
  } catch (error) {
    console.error("❌ Error al obtener movimientos:", error);
    res.status(500).json({ message: "Error al obtener movimientos", error });
  }
};

// ✅ Crear movimiento y actualizar inventario
const addMovimiento = async (req, res) => {
  try {
    const { producto_id, bodega_id, usuario_id, tipo, cantidad, motivo } = req.body;

    if (!producto_id || !bodega_id || !usuario_id || !tipo || !cantidad) {
      return res.status(400).json({ message: "Faltan campos obligatorios" });
    }

    // Insertar movimiento
    const [result] = await dbPromise.query(
      "INSERT INTO movimientos (producto_id, bodega_id, usuario_id, tipo, cantidad, motivo) VALUES (?, ?, ?, ?, ?, ?)",
      [producto_id, bodega_id, usuario_id, tipo, cantidad, motivo]
    );

    // Actualizar inventario según el tipo
    if (tipo === "entrada") {
      await dbPromise.query(
        "UPDATE inventario SET cantidad_actual = cantidad_actual + ?, ultima_actualizacion = CURRENT_TIMESTAMP WHERE producto_id = ? AND bodega_id = ?",
        [cantidad, producto_id, bodega_id]
      );
    } else if (tipo === "salida") {
      await dbPromise.query(
        "UPDATE inventario SET cantidad_actual = cantidad_actual - ?, ultima_actualizacion = CURRENT_TIMESTAMP WHERE producto_id = ? AND bodega_id = ?",
        [cantidad, producto_id, bodega_id]
      );
    }

    res.json({ id_movimiento: result.insertId, message: "Movimiento agregado correctamente" });
  } catch (error) {
    console.error("❌ Error al agregar movimiento:", error);
    res.status(500).json({ message: "Error al agregar movimiento", error });
  }
};

// ✅ Editar movimiento y actualizar inventario
const updateMovimiento = async (req, res) => {
  try {
    const { id } = req.params;
    const { producto_id, bodega_id, usuario_id, tipo, cantidad, motivo } = req.body;

    // Obtener el movimiento original
    const [original] = await dbPromise.query("SELECT * FROM movimientos WHERE id_movimiento = ?", [id]);
    if (!original.length) return res.status(404).json({ message: "Movimiento no encontrado" });

    const movAntiguo = original[0];

    // Revertir efecto del movimiento anterior
    if (movAntiguo.tipo === "entrada") {
      await dbPromise.query(
        "UPDATE inventario SET cantidad_actual = cantidad_actual - ? WHERE producto_id = ? AND bodega_id = ?",
        [movAntiguo.cantidad, movAntiguo.producto_id, movAntiguo.bodega_id]
      );
    } else if (movAntiguo.tipo === "salida") {
      await dbPromise.query(
        "UPDATE inventario SET cantidad_actual = cantidad_actual + ? WHERE producto_id = ? AND bodega_id = ?",
        [movAntiguo.cantidad, movAntiguo.producto_id, movAntiguo.bodega_id]
      );
    }

    // Actualizar movimiento
    await dbPromise.query(
      "UPDATE movimientos SET producto_id = ?, bodega_id = ?, usuario_id = ?, tipo = ?, cantidad = ?, motivo = ? WHERE id_movimiento = ?",
      [producto_id, bodega_id, usuario_id, tipo, cantidad, motivo, id]
    );

    // Aplicar nuevo efecto
    if (tipo === "entrada") {
      await dbPromise.query(
        "UPDATE inventario SET cantidad_actual = cantidad_actual + ?, ultima_actualizacion = CURRENT_TIMESTAMP WHERE producto_id = ? AND bodega_id = ?",
        [cantidad, producto_id, bodega_id]
      );
    } else if (tipo === "salida") {
      await dbPromise.query(
        "UPDATE inventario SET cantidad_actual = cantidad_actual - ?, ultima_actualizacion = CURRENT_TIMESTAMP WHERE producto_id = ? AND bodega_id = ?",
        [cantidad, producto_id, bodega_id]
      );
    }

    res.json({ message: "Movimiento actualizado correctamente" });
  } catch (error) {
    console.error("❌ Error al actualizar movimiento:", error);
    res.status(500).json({ message: "Error al actualizar movimiento", error });
  }
};

// ✅ Eliminar movimiento y revertir inventario
const deleteMovimiento = async (req, res) => {
  try {
    const { id } = req.params;

    // Obtener movimiento original
    const [mov] = await dbPromise.query("SELECT * FROM movimientos WHERE id_movimiento = ?", [id]);
    if (!mov.length) return res.status(404).json({ message: "Movimiento no encontrado" });

    const movimiento = mov[0];

    // Revertir inventario
    if (movimiento.tipo === "entrada") {
      await dbPromise.query(
        "UPDATE inventario SET cantidad_actual = cantidad_actual - ? WHERE producto_id = ? AND bodega_id = ?",
        [movimiento.cantidad, movimiento.producto_id, movimiento.bodega_id]
      );
    } else if (movimiento.tipo === "salida") {
      await dbPromise.query(
        "UPDATE inventario SET cantidad_actual = cantidad_actual + ? WHERE producto_id = ? AND bodega_id = ?",
        [movimiento.cantidad, movimiento.producto_id, movimiento.bodega_id]
      );
    }

    // Eliminar movimiento
    await dbPromise.query("DELETE FROM movimientos WHERE id_movimiento = ?", [id]);

    res.json({ message: "Movimiento eliminado correctamente" });
  } catch (error) {
    console.error("❌ Error al eliminar movimiento:", error);
    res.status(500).json({ message: "Error al eliminar movimiento", error });
  }
};

module.exports = {
  getMovimientos,
  addMovimiento,
  updateMovimiento,
  deleteMovimiento,
};
