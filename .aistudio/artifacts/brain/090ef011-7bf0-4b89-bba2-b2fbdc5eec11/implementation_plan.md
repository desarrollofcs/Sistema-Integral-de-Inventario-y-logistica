# Plan de Implementación: Carga Masiva de Ingresos desde Excel (Módulo Inventario)

## Objetivo
Implementar la función exclusiva **"Carga masiva de ingresos"** dentro del módulo de Inventario, permitiendo registrar múltiples piezas, insumos o activos desde un archivo Excel (`.xlsx`) mediante un asistente guiado de 3 pasos con pantalla de corroboración previa, validaciones estrictas y sin modificar otros módulos del sistema.

## Componentes y Arquitectura

### 1. Tipos y DTOs (`src/types/cargaMasivaInventario.ts`)
- Definió `FilaCargaMasivaInventario` con estados: `Lista para registrar`, `Con error` y `Requiere revisión`.
- Definió `ResumenCargaMasivaResultado` para métricas post-confirmación.

### 2. Servicio de Plantilla y Lectura Excel (`src/services/inventarioCargaMasivaService.ts`)
- **`generarYDescargarPlantillaCargaMasiva`**: Genera la plantilla `SIIL_Plantilla_Carga_Masiva_Inventario.xlsx` con:
  - Hoja **"Instrucciones"**: Guía de campos obligatorios, reglas para Activos e Insumos y bodegas autorizadas.
  - Hoja **"Carga de inventario"**: Inicialmente vacía (encabezados limpios, sin existencias ficticias).
  - Hoja **"Bodegas Autorizadas"**: Las 4 ubicaciones maestras (Logística Principal, Logística Local, Proveedor, FCS).
  - Hoja **"Catálogo Maestro Referencia"**: Consulta de productos activos con sus IDs institucionales y Claves CVP.
- **`leerYValidarExcelCargaMasiva`**: Parsea y valida cada fila contra las reglas de `registrarIngreso`:
  - El producto debe existir y estar **Activo** en el Catálogo Maestro.
  - Ubicación maestra debe ser una de las 4 autorizadas (`normalizarNombreBodega`).
  - Cantidad > 0.
  - En tipo **Activo**, la cantidad debe coincidir exactamente con los números de serie proporcionados y no deben existir duplicados ni en la misma carga ni en el inventario actual.
- **`generarReporteErroresExcel`**: Exporta un reporte Excel con las filas que presentaron inconvenientes y el detalle del diagnóstico.

### 3. Asistente Guiado (`src/pages/inventario/components/CargaMasivaInventarioModal.tsx`)
- **Paso 1: Descargar plantilla Excel**: Botón directo para obtener `SIIL_Plantilla_Carga_Masiva_Inventario.xlsx`.
- **Paso 2: Subir archivo `.xlsx`**: Dropzone con validación de tipo de archivo.
- **Paso 3: Validar y confirmar registros**:
  - Tabla de corroboración previa con fila Excel, producto, cantidad, ubicación, tipo, badges de estado y detalle de errores.
  - Filtros por estado ("Todas", "Válidas", "Con error", "Seleccionadas").
  - Métricas en vivo (Total detectadas, Válidas, Con error, Seleccionadas).
  - Acciones: "Aceptar todas las válidas", "Descartar filas seleccionadas", "Descargar reporte de errores", "Cancelar carga".
  - Botón principal: *"Confirmar e ingresar X registros seleccionados"*, llamando una por una a la función `registrarIngreso`.
- **Resumen Final (Paso 4)**: Muestra registros creados, rechazados, omitidos y botón para *"Consultar bitácora"*.

### 4. Integración en el Módulo Inventario (`InventarioPage.tsx`)
- Se conservó el botón principal *"Registrar ingreso o alta"* sin alterar el flujo manual individual.
- Se agregó el botón secundario **"Carga masiva"** con icono de hoja de cálculo junto a la acción individual.

## Verificación
- `compile_applet`: Compilación exitosa.
- `lint_applet`: Verificación de tipos TypeScript limpia (0 errores).
- `test:security`: Suite de 10 pruebas criptográficas y de roles RBAC 100% aprobadas.
- Servidor local en puerto 3000 respondiendo HTTP 200 OK.
