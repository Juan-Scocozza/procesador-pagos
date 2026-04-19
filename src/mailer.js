const nodemailer = require("nodemailer");
require("dotenv").config();

async function crearTransportador() {
  if (process.env.MAIL_USER && process.env.MAIL_PASS) {
    return nodemailer.createTransport({
      host: process.env.MAIL_HOST,
      port: process.env.MAIL_PORT,
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
      },
    });
  }

  const cuentaPrueba = await nodemailer.createTestAccount();
  console.log("Cuenta Ethereal creada para pruebas:");
  console.log("   Usuario:", cuentaPrueba.user);
  console.log("   Contrasena:", cuentaPrueba.pass);

  return nodemailer.createTransport({
    host: "smtp.ethereal.email",
    port: 587,
    auth: {
      user: cuentaPrueba.user,
      pass: cuentaPrueba.pass,
    },
  });
}

async function enviarEmail(resumen) {
  const transportador = await crearTransportador();

  const detalleErrores =
    resumen.errores.length > 0
      ? resumen.errores
          .map((e) => `- Documento: ${e.documento} -> ${e.motivo}`)
          .join("\n")
      : "Sin errores.";

  const cuerpo = `
Procesamiento de pagos finalizado.

RESUMEN
-------
Total de registros:    ${resumen.total}
Procesados con exito:  ${resumen.exitosos}
Procesados con error:  ${resumen.conError}

DETALLE DE ERRORES
------------------
${detalleErrores}
  `.trim();

  const info = await transportador.sendMail({
    from: '"Procesador de Pagos" <pagos@sistema.com>',
    to: process.env.MAIL_TO || "destinatario@ejemplo.com",
    subject: `Resumen de procesamiento - ${resumen.exitosos}/${resumen.total} registros exitosos`,
    text: cuerpo,
  });

  console.log("Email enviado.");

  const urlPreview = nodemailer.getTestMessageUrl(info);
  if (urlPreview) {
    console.log("Ver email en:", urlPreview);
  }
}

module.exports = { enviarEmail };