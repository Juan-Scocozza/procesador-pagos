const path = require("path");
require("dotenv").config();

const { conectar, crearTabla, guardarPago } = require("./db");
const { leerCSV } = require("./parser");
const { generarResumen, imprimirResumen } = require("./summary");
const { enviarEmail } = require("./mailer");

async function main() {
  console.log("Iniciando procesamiento de pagos...\n");

  let conexion;
  try {
    conexion = await conectar();
    await crearTabla(conexion);
    console.log("Conexion a la base de datos exitosa.");
  } catch (error) {
    console.error("Error al conectar con la base de datos:", error.message);
    process.exit(1);
  }

  let pagos;
  try {
    const rutaCSV = path.join(__dirname, "..", "Datos_de_prueba_de_pagos.csv");
    pagos = await leerCSV(rutaCSV);
    console.log(`CSV leido: ${pagos.length} registros encontrados.\n`);
  } catch (error) {
    console.error("Error al leer el CSV:", error.message);
    await conexion.end();
    process.exit(1);
  }

  console.log("Guardando registros en la base de datos...");
  for (const pago of pagos) {
    try {
      await guardarPago(conexion, pago);
      const esExitoso = pago.estado === "ok";
      if (esExitoso) {
        console.log(`  Documento: ${pago.documento_cliente} - guardado correctamente`);
      } else {
        console.log(`  Documento: ${pago.documento_cliente || "sin documento"} - guardado con error: ${pago.error_detalle}`);
      }
    } catch (error) {
      console.error("  Error inesperado al guardar pago:", error.message);
    }
  }

  const resumen = generarResumen(pagos);
  imprimirResumen(resumen);

  try {
    await enviarEmail(resumen);
  } catch (error) {
    console.error("Error al enviar el email:", error.message);
  }

  await conexion.end();
  console.log("Procesamiento finalizado.");
}

main();