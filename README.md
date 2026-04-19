# Procesador de Pagos

Script en Node.js que lee un archivo CSV con pagos, valida la información, la persiste en una base de datos MySQL y notifica el resultado por email.

---

## Cómo ejecutar

### Requisitos
- Node.js v18 o superior
- MySQL corriendo localmente

### Instalación

```bash
# 1. Clonar o descargar el proyecto
cd pagos

# 2. Instalar las dependencias
npm install

# 3. Configurar las variables de entorno
cp .env.example .env
# Editar .env con los datos de tu base de datos
```

### Configuración del `.env`

```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=tu_password
DB_NAME=pagos_db

MAIL_TO=destino@ejemplo.com
```

> Las variables `MAIL_HOST`, `MAIL_USER` y `MAIL_PASS` son opcionales.  
> Si no se configuran, el script genera automáticamente una cuenta de prueba en Ethereal  
> e imprime un link en consola para ver el email enviado.

### Crear la base de datos

```sql
CREATE DATABASE pagos_db;
```

> La tabla `pagos` se crea automáticamente al correr el script.

### Ejecutar

```bash
# Colocar el CSV en la raíz del proyecto y correr:
npm start
```

---

## Decisiones tomadas

**Node.js + MySQL**  
JavaScript porque es el lenguaje con el que trabajo más cómodamente. MySQL porque es una base de datos relacional ampliamente usada en entornos productivos, a diferencia de SQLite que es más apropiada para prototipos locales sin servidor.

**Separación en módulos**  
Cada archivo tiene una única responsabilidad: `parser.js` valida, `db.js` persiste, `mailer.js` notifica, `summary.js` resume. Esto hace que el código sea más fácil de mantener — si cambia la base de datos, solo se toca `db.js`.

**Guardar errores en vez de descartarlos**  
Los registros inválidos se guardan igual en la base de datos, marcados con `estado: "error"` y el detalle del problema. Esto garantiza trazabilidad completa — siempre se puede saber qué pasó con cada fila del CSV.

**Múltiples errores por registro**  
Una fila puede tener más de un problema al mismo tiempo. El script detecta y reporta todos los errores juntos en vez de detenerse en el primero, lo que facilita la corrección del archivo origen.

**Ethereal como SMTP de prueba**  
Permite demostrar el envío de emails sin configurar un proveedor real. Si no hay credenciales en el `.env`, el script genera una cuenta automáticamente e imprime un link para ver el email en el navegador.

---

## Supuestos realizados

- El archivo CSV siempre tiene encabezados en la primera fila.
- Un monto válido es un número mayor a cero.
- Los campos `documento_cliente`, `fecha_pago`, `monto` y `medio_pago` son obligatorios. `observaciones` es opcional.
- Se puede correr el script múltiples veces sobre el mismo CSV — cada ejecución inserta nuevos registros en la tabla.

---

## Qué mejoraría si esto fuera a producción

- **Idempotencia**: evitar duplicados si el mismo CSV se procesa dos veces, por ejemplo verificando el documento y la fecha antes de insertar.
- **Logs persistentes**: en vez de imprimir en consola, guardar los logs en un archivo o servicio centralizado.
- **Variables de entorno validadas**: verificar al inicio que todas las variables necesarias estén presentes y sean válidas, con mensajes de error claros.
- **Email en HTML**: el email actual es texto plano. En producción convendría un template HTML más legible.
- **Manejo de archivos grandes**: el script carga todos los registros en memoria. Para archivos de miles de filas convendría procesar por lotes.
- **Tests automatizados**: agregar tests unitarios para las validaciones de `parser.js` al menos.
