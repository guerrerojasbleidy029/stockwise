const { dbPromise } = require("../config/db");

// Obtener datos del dashboard (productos, proveedores, bodegas, alertas)
const getDashboardData = async (req, res) => {
  try {
    const [rowsProductos] = await dbPromise.query("SELECT COUNT(*) AS productos FROM productos");
    const [rowsProveedores] = await dbPromise.query("SELECT COUNT(*) AS proveedores FROM proveedores");
    const [rowsBodegas] = await dbPromise.query("SELECT COUNT(*) AS bodegas FROM bodegas");
    const [rowsAlertas] = await dbPromise.query(
      "SELECT COUNT(*) AS alertas FROM alertas WHERE estado = 'pendiente'"
    );

    res.json({
      productos: rowsProductos[0]?.productos || 0,
      proveedores: rowsProveedores[0]?.proveedores || 0,
      bodegas: rowsBodegas[0]?.bodegas || 0,
      alertas: rowsAlertas[0]?.alertas || 0,
    });
  } catch (error) {
    console.error("Error obteniendo datos del dashboard:", error);
    res.status(500).json({ message: "Error en el servidor" });
  }
};

// Últimos movimientos (para la tabla del dashboard) — devuelve alias `id`
const getUltimosMovimientos = async (req, res) => {
  try {
    const [rows] = await dbPromise.query(`
      SELECT 
        m.id_movimiento AS id,
        p.nombre AS producto,
        b.nombre AS bodega,
        m.tipo,
        m.cantidad,
        m.fecha
      FROM movimientos m
      LEFT JOIN productos p ON m.producto_id = p.id_producto
      LEFT JOIN bodegas b ON m.bodega_id = b.id_bodega
      ORDER BY m.fecha DESC
      LIMIT 5
    `);

    res.json(rows);
  } catch (error) {
    console.error("Error obteniendo movimientos:", error);
    res.status(500).json({ message: "Error en el servidor" });
  }
};

module.exports = { getDashboardData, getUltimosMovimientos };
