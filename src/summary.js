function generarResumen(pagos) {
  const exitosos = pagos.filter((p) => p.estado === "ok");
  const conError = pagos.filter((p) => p.estado === "error");

  const resumen = {
    total: pagos.length,
    exitosos: exitosos.length,
    conError: conError.length,
    errores: conError.map((p) => ({
      documento: p.documento_cliente || "sin documento",
      motivo: p.error_detalle,
    })),
  };

  return resumen;
}

function imprimirResumen(resumen) {
  console.log("\n===== RESUMEN DEL PROCESAMIENTO =====");
  console.log(`Total de registros:    ${resumen.total}`);
  console.log(`Procesados con exito:  ${resumen.exitosos}`);
  console.log(`Procesados con error:  ${resumen.conError}`);

  if (resumen.errores.length > 0) {
    console.log("\nDetalle de errores:");
    resumen.errores.forEach((e) => {
      console.log(`  - Documento: ${e.documento} -> ${e.motivo}`);
    });
  }

  console.log("=====================================\n");
}

module.exports = { generarResumen, imprimirResumen };