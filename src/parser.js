const fs = require("fs");
const { parse } = require("csv-parse");

function validarPago(fila) {
  const errores = [];

  const documento = fila.documento_cliente;
  const documentoEstaVacio = !documento || documento.trim() === "";
  if (documentoEstaVacio) {
    errores.push("documento_cliente vacio");
  }

  const fechaTexto = fila.fecha_pago;
  const fechaConvertida = new Date(fechaTexto);
  const fechaEsInvalida = isNaN(fechaConvertida.getTime());
  if (fechaEsInvalida) {
    errores.push(`fecha_pago invalida: "${fechaTexto}"`);
  }

  const montoTexto = fila.monto;
  const montoConvertido = parseFloat(montoTexto);
  const montoNoEsNumero = isNaN(montoConvertido);
  const montoEsNegativoOCero = montoConvertido <= 0;

  if (montoNoEsNumero) {
    errores.push(`monto no numerico: "${montoTexto}"`);
  } else if (montoEsNegativoOCero) {
    errores.push(`monto debe ser mayor a cero: "${montoTexto}"`);
  }

  const medioPago = fila.medio_pago;
  const medioPagoEstaVacio = !medioPago || medioPago.trim() === "";
  if (medioPagoEstaVacio) {
    errores.push("medio_pago vacio");
  }

  const hayErrores = errores.length > 0;
  if (hayErrores) {
    const detalleErrores = errores.join(" | ");
    return {
      documento_cliente: documento || null,
      fecha_pago:        fechaEsInvalida ? null : fechaConvertida.toISOString().split("T")[0],
      monto:             montoNoEsNumero || montoEsNegativoOCero ? null : montoConvertido,
      medio_pago:        medioPago || null,
      observaciones:     fila.observaciones || null,
      estado:            "error",
      error_detalle:     detalleErrores,
    };
  }

  return {
    documento_cliente: documento.trim(),
    fecha_pago:        fechaConvertida.toISOString().split("T")[0],
    monto:             montoConvertido,
    medio_pago:        medioPago.trim(),
    observaciones:     fila.observaciones || null,
    estado:            "ok",
    error_detalle:     null,
  };
}

function leerCSV(rutaArchivo) {
  return new Promise((resolve, reject) => {
    const pagos = [];

    fs.createReadStream(rutaArchivo)
      .pipe(parse({ columns: true, trim: true, skip_empty_lines: true }))
      .on("data", (fila) => {
        const pago = validarPago(fila);
        pagos.push(pago);
      })
      .on("end", () => resolve(pagos))
      .on("error", (err) => reject(err));
  });
}

module.exports = { leerCSV };