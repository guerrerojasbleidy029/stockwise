const { dbPromise } = require("../config/db");

// 🔹 Genera alertas automáticamente (sin endpoint manual)
const generarAlertasAutomatica = async () => {
  try {
    const [result] = await dbPromise.query(`
      SELECT i.id_inventario, i.producto_id, i.cantidad_actual, 
             p.nombre AS producto, p.stock_minimo, p.stock_max, p.fecha_vencimiento
      FROM inventario i
      INNER JOIN productos p ON i.producto_id = p.id_producto
    `);

    for (const item of result) {
      const ahora = new Date();
      const vencimiento = item.fecha_vencimiento
        ? new Date(item.fecha_vencimiento)
        : null;

      let tipo_alerta = null;
      let mensaje = "";

      if (item.cantidad_actual < item.stock_minimo) {
        tipo_alerta = "stock_bajo";
        mensaje = `⚠️ El producto ${item.producto} tiene bajo stock (${item.cantidad_actual} unidades).`;
      } else if (item.cantidad_actual > item.stock_max) {
        tipo_alerta = "exceso";
        mensaje = `📦 El producto ${item.producto} supera el stock máximo permitido.`;
      } else if (vencimiento && (vencimiento - ahora) / (1000 * 60 * 60 * 24) <= 10) {
        tipo_alerta = "vencimiento";
        mensaje = `🕒 El producto ${item.producto} está próximo a vencer (${item.fecha_vencimiento}).`;
      }

      if (tipo_alerta) {
        const [existe] = await dbPromise.query(
          `SELECT * FROM alertas WHERE producto_id = ? AND tipo_alerta = ? AND estado = 'pendiente'`,
          [item.producto_id, tipo_alerta]
        );

        if (existe.length === 0) {
          await dbPromise.query(
            `INSERT INTO alertas (producto_id, tipo_alerta, mensaje) VALUES (?, ?, ?)`,
            [item.producto_id, tipo_alerta, mensaje]
          );
          console.log(`✅ Nueva alerta generada: ${mensaje}`);
        }
      }
    }
  } catch (error) {
    console.error("❌ Error generando alertas automáticamente:", error);
  }
};

// 🔹 Obtener todas las alertas
const getAlertas = async (req, res) => {
  try {
    const [rows] = await dbPromise.query(`
      SELECT a.*, p.nombre AS producto
      FROM alertas a
      INNER JOIN productos p ON a.producto_id = p.id_producto
      ORDER BY a.fecha_generada DESC
    `);
    res.json(rows);
  } catch (error) {
    console.error("❌ Error al obtener alertas:", error);
    res.status(500).json({ error: "Error al obtener alertas" });
  }
};

// 🔹 Cambiar estado
const actualizarEstado = async (req, res) => {
  const { id } = req.params;
  const { estado } = req.body;
  try {
    await dbPromise.query(
      `UPDATE alertas SET estado = ? WHERE id_alerta = ?`,
      [estado, id]
    );
    res.json({ message: "Estado actualizado correctamente" });
  } catch (error) {
    console.error("❌ Error al actualizar estado:", error);
    res.status(500).json({ error: "Error al actualizar estado" });
  }
};

module.exports = {
  getAlertas,
  actualizarEstado,
  generarAlertasAutomatica,
};
