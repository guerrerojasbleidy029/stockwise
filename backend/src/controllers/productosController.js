// backend/controllers/productosController.js
const { dbPromise } = require("../config/db");

// 🔹 Obtener todos los productos
exports.getProductos = async (req, res) => {
  try {
    const [rows] = await dbPromise.query(`
      SELECT p.*, c.nombre AS categoria_nombre
      FROM productos p
      LEFT JOIN categorias c ON p.categoria_id = c.id_categoria
      ORDER BY p.id_producto DESC
    `);
    res.json(rows);
  } catch (error) {
    console.error("❌ Error al obtener productos:", error);
    res.status(500).json({ message: "Error al obtener productos" });
  }
};

// 🔹 Crear producto
exports.createProducto = async (req, res) => {
  try {
    const {
      codigo,
      nombre,
      descripcion,
      categoria_id,
      unidad_medida,
      stock_minimo,
      estado,
      precio_venta,
      fecha_vencimiento,
      stock_max,
      marca,
      imagen
    } = req.body;

    const [result] = await dbPromise.query(
      `INSERT INTO productos 
       (codigo, nombre, descripcion, categoria_id, unidad_medida, stock_minimo, estado, precio_venta, fecha_vencimiento, stock_max, marca, imagen)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        codigo,
        nombre,
        descripcion,
        categoria_id,
        unidad_medida,
        stock_minimo,
        estado,
        precio_venta,
        fecha_vencimiento,
        stock_max,
        marca,
        imagen
      ]
    );

    res.json({ id: result.insertId, message: "✅ Producto creado correctamente" });
  } catch (error) {
    console.error("❌ Error al crear producto:", error);
    res.status(500).json({ message: "Error al crear producto" });
  }
};

// 🔹 Actualizar producto
exports.updateProducto = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      codigo,
      nombre,
      descripcion,
      categoria_id,
      unidad_medida,
      stock_minimo,
      estado,
      precio_venta,
      fecha_vencimiento,
      stock_max,
      marca,
      imagen
    } = req.body;

    await dbPromise.query(
      `UPDATE productos SET 
        codigo=?, nombre=?, descripcion=?, categoria_id=?, unidad_medida=?, stock_minimo=?, estado=?, 
        precio_venta=?, fecha_vencimiento=?, stock_max=?, marca=?, imagen=?
       WHERE id_producto=?`,
      [
        codigo,
        nombre,
        descripcion,
        categoria_id,
        unidad_medida,
        stock_minimo,
        estado,
        precio_venta,
        fecha_vencimiento,
        stock_max,
        marca,
        imagen,
        id
      ]
    );

    res.json({ message: "✅ Producto actualizado correctamente" });
  } catch (error) {
    console.error("❌ Error al actualizar producto:", error);
    res.status(500).json({ message: "Error al actualizar producto" });
  }
};

// 🔹 Eliminar producto
exports.deleteProducto = async (req, res) => {
  try {
    const { id } = req.params;
    await dbPromise.query("DELETE FROM productos WHERE id_producto = ?", [id]);
    res.json({ message: "✅ Producto eliminado correctamente" });
  } catch (error) {
    console.error("❌ Error al eliminar producto:", error);
    res.status(500).json({ message: "Error al eliminar producto" });
  }
};
