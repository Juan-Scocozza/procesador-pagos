const mysql = require("mysql2/promise");
require("dotenv").config();

async function conectar() {
  const conexion = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });
  return conexion;
}

async function crearTabla(conexion) {
  await conexion.execute(`
    CREATE TABLE IF NOT EXISTS pagos (
      id                INT AUTO_INCREMENT PRIMARY KEY,
      documento_cliente VARCHAR(20),
      fecha_pago        DATE,
      monto             DECIMAL(10,2),
      medio_pago        VARCHAR(50),
      observaciones     TEXT,
      estado            VARCHAR(10),
      error_detalle     TEXT,
      creado_en         TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
}

async function guardarPago(conexion, pago) {
  await conexion.execute(
    `INSERT INTO pagos 
      (documento_cliente, fecha_pago, monto, medio_pago, observaciones, estado, error_detalle)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      pago.documento_cliente,
      pago.fecha_pago,
      pago.monto,
      pago.medio_pago,
      pago.observaciones,
      pago.estado,
      pago.error_detalle,
    ]
  );
}

module.exports = { conectar, crearTabla, guardarPago };