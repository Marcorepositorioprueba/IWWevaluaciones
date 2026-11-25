// diagnostico_p34.gs — SOLO DIAGNÓSTICO (lectura, no modifica nada).
//
// Propósito: confirmar la causa del bug "No hay alumnos en este grupo" en el
// portal admin para preescolar (hipótesis: alumnos con la celda Grupo vacía,
// que la tabla agrupa como 'Unico' pero el drill-down filtra con exacta).
//
// USO:
//   1. Editor de Apps Script: pega este bloque en un archivo nuevo
//      (Archivo + > Script) o al final de un archivo existente.
//   2. En la barra superior, elige la función "diagnosticoP34_grupos" en el
//      desplegable y presiona ▶ Ejecutar.
//   3. Revisa la salida en: Ver > Registros (o Ctrl+Enter / "Registro de ejecución").
//   4. Al terminar, borra este bloque (no afecta la web, pero es temporal).
//
// No requiere "Nueva Versión" ni despliegue: los portales no llaman esta función.

function diagnosticoP34_grupos() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName('ALUMNOS');
  if (!sh) { Logger.log('ERROR: no existe la hoja ALUMNOS'); return; }

  const data = sh.getDataRange().getValues();
  const headers = data[0].map(function (h) { return String(h).trim(); });
  const idx = {};
  headers.forEach(function (h, i) { idx[h] = i; });

  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    const nombre = String(row[idx['NombreCompleto']] || '').trim();
    if (nombre === 'Por definir') continue;

    const gradoCrudo = String(row[idx['Grado']] || '');
    const grupoCrudo = String(row[idx['Grupo']] || '');
    const grado = gradoCrudo.trim();
    const grupo = grupoCrudo.trim();

    // Solo filas de preescolar (por nombre de grado) y/o con celdas vacías:
    const esPre = grado.toLowerCase().indexOf('preescolar') === 0;
    const hayVacio = grado === '' || grupo === '';
    if (!esPre && !hayVacio) continue;

    Logger.log(
      'ALUMNOS fila ' + (i + 1) +
      ' | AlumnoID=' + String(row[idx['AlumnoID']] || '').trim() +
      ' | Nombre=' + nombre +
      ' | Grado="' + gradoCrudo + '" (limpio: "' + (grado || '_SIN_GRADO') + '")' +
      ' | Grupo="' + grupoCrudo + '" (limpio: "' + (grupo || 'Unico') + '")' +
      ' | MaestroID=' + String(row[idx['MaestroID']] || '').trim()
    );
  }

  // Resumen: en la tabla del admin cada combinación de la izquierda aparece
  // tal cual; el drill-down busca por la forma "limpia" de la derecha.
  Logger.log('--- FIN DIAGNÓSTICO P34 (solo lectura) ---');
}
