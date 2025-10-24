const express = require("express");
const cors = require("cors");
require("dotenv").config();
const multer = require("multer");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(express.json());

// Como server.js está dentro de /src y la carpeta uploads está en la raíz del backend,
// usamos "../uploads" para acceder correctamente.
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

const { generarAlertasAutomatica } = require("./controllers/alertasController");

// Cada 30 segundos revisa inventario y genera alertas nuevas automáticamente
setInterval(() => {
  generarAlertasAutomatica();
}, 30000);


// Configuración de Multer (guardar imágenes en la carpeta uploads de la raíz)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "../uploads"));
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

// Ruta para subir imágenes
app.post("/api/upload", upload.single("imagen"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "No se subió ninguna imagen" });
  }

  const imageUrl = `/uploads/${req.file.filename}`;
  res.json({ message: "Imagen subida correctamente", imageUrl });
});

// Rutas principales
const usuariosRoutes = require("./routes/usuariosRoutes");
const categoriasRoutes = require("./routes/categoriasRoutes");
const productosRoutes = require("./routes/productosRoutes");
const proveedoresRoutes = require("./routes/proveedoresRoutes");
const bodegasRoutes = require("./routes/bodegasRoutes");
const movimientosRoutes = require("./routes/movimientosRoutes");
const inventarioRoutes = require("./routes/inventarioRoutes");
const alertasRoutes = require("./routes/alertasRoutes");
const homeRoutes = require("./routes/homeRoutes");

app.use("/api/usuarios", usuariosRoutes);
app.use("/api/categorias", categoriasRoutes);
app.use("/api/productos", productosRoutes);
app.use("/api/proveedores", proveedoresRoutes);
app.use("/api/bodegas", bodegasRoutes);
app.use("/api/inventario", inventarioRoutes);
app.use("/api/movimientos", movimientosRoutes);
app.use("/api/alertas", alertasRoutes);
app.use("/api/home", homeRoutes);
app.use("/api/auth", require("./routes/authRoutes"));

app.listen(PORT, () => {
  console.log(` Servidor corriendo en el puerto ${PORT}`);
});
