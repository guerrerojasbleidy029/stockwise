const mysql = require("mysql2");
require("dotenv").config();

// 🔹 Conexión normal (para login y controladores antiguos)
const db = mysql.createConnection({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "stockwise",
});

db.connect(err => {
  if (err) {
    console.error("❌ Error de conexión a MySQL:", err);
    return;
  }
  console.log("✅ Conectado a MySQL");
});

// 🔹 Crear una conexión de promesas separada
const mysqlPromise = require("mysql2/promise");
const dbPromise = mysqlPromise.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "stockwise",
});

module.exports = db;             
module.exports.dbPromise = dbPromise;  
