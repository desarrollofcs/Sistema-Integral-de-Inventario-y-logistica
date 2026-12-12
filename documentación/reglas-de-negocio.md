# SIIL — Reglas de negocio

**Fecha:** 2026-12-12

72 reglas de negocio extraídas del código fuente, organizadas por módulo.

---

## 1. Autenticación y Cuentas

1. **Aprobación obligatoria**: Toda cuenta nueva queda en estado "Pendiente" hasta que un Administrador la apruebe y le asigne rol.
2. **Roles del sistema**: Administrador, Colaborador, Lector (backend). Frontend añade: Administrador del Sistema SIIL, Operador Institucional SIIL.
3. **Principio de menor privilegio**: Usuarios no catalogados reciben rol "Lector" por defecto.
4. **Cuentas institucionales**: Las cuentas del `BACKEND_ROLE_REGISTRY` nacen pre-aprobadas para garantizar al menos un Administrador.
5. **JWT criptográfico**: Firmado con HS256, emisor `siil.fundacioncarlosslim.org`, audiencia `siil-app`, expiración 8 horas, tolerancia de reloj 5 segundos.
6. **Rol autoritativo del backend**: Nunca se confía en roles declarados por el cliente/localStorage; el backend es fuente de verdad.
7. **Auto-rechazo prohibido**: Un administrador no puede rechazar su propia cuenta.
8. **Cuentas demo**: Solo se activan con `SIIL_ENABLE_DEMO_LOGIN=true`, contraseñas mínimo 8 caracteres, comparación con `timingSafeEqual`.
9. **Autenticación externa**: Primero intenta contra API de Salud Inteligente FCS; si falla, prueba cuentas demo locales.

---

## 2. Solicitudes

10. **Máquina de estados**: Borrador → Pendiente de validación / En revisión → Autorizada / Autorizada parcialmente / Rechazada / Requiere ajuste / Cancelada / Sin autorización para surtir.
11. **Formato de folio**: `SOL-{abrevEstado}-{abrevInstituto}-{DD/MM/YYYY}`.
12. **Validación contra catálogo**: Los productos deben existir en el Catálogo Maestro Y estar en estado "Activo".
13. **Tipos de solicitud**: Primera entrega, Resurtimiento, Reposición, Otro.
14. **Prioridades**: Normal, Alta, Urgente.
15. **Tipos de entrega logística**: Directa a Unidad de Salud, Concentrada en Entidad.
16. **Notificación automática**: Al enviar solicitud → notificar al administrador de inventario. Al emitir dictamen → notificar al solicitante.

---

## 3. Validación (Dictamen Técnico)

17. **Visto bueno de Dirección (3 autoridades)**: HGR (Director de Soluciones Operativas), RMR (Director Ejecutivo), RTC (Director General).
18. **Regla de aprobación por defecto ("CUALQUIERA")**: Basta con que UN solo director otorgue "Validada" para aprobar. Soporta también: TODOS, MAYORÍA, RTC_O_MAYORÍA.
19. **Bloqueo de surtido (Critical Gate)**: No se puede evaluar inventario sin visto bueno favorable Y sin rechazo explícito de Dirección.
20. **Evidencia inmutable (append-only)**: Las evidencias de Dirección se acumulan sin sobrescribir ni eliminar registros anteriores.
21. **Evidencia obligatoria**: Debe incluir autoridad, resultado, tipo de evidencia y referencia documental. Si es "No validada", observaciones obligatorias (mínimo 5 caracteres).
22. **Cantidad autorizada ≤ solicitada**: No se puede autorizar más de lo pedido.
23. **Justificación obligatoria por diferencia**: Si cantidad autorizada < solicitada, debe registrarse justificación.
24. **Conciliación estricta por bodega**: La suma de asignaciones por bodega debe ser EXACTAMENTE IGUAL a la cantidad autorizada del producto.
25. **Conciliación estricta por destino**: La suma de cantidades por destino debe ser EXACTAMENTE IGUAL a la cantidad autorizada.
26. **Asignación no puede exceder stock**: La asignación propuesta por bodega no puede superar la existencia disponible consultada.
27. **Determinación automática de estado**: Total autorizado = solicitado → "Autorizada"; parcial → "Autorizada parcialmente"; cero → "Rechazada".
28. **Rechazo y devolución**: Requieren justificación mínima de 5 caracteres.
29. **No revisión en estados finales**: No se puede iniciar revisión si la solicitud está Autorizada, Rechazada o Cancelada.
30. **Permisos de validación**: Solo Administradores, administradores oficiales y Colaboradores de Logística/Operaciones/Inventario.

---

## 4. Envíos (Preparación y Despacho)

31. **Elegibilidad para preparación**: La solicitud debe estar "Autorizada" o "Autorizada parcialmente", tener dictamen logístico, visto bueno de Dirección, y al menos un producto con cantidad autorizada > 0.
32. **Cantidad preparada inicia en cero**: Regla obligatoria al crear orden de preparación.
33. **Reservas simuladas**: Se descuentan reservas de órdenes activas (no despachadas ni canceladas) para evitar comprometer las mismas unidades dos veces.
34. **Existencia efectiva disponible**: existencia real − reservas activas de otras órdenes.
35. **Cuadre de empaquetado**: La suma empaquetada por producto debe coincidir EXACTAMENTE con la cantidad preparada.
36. **Verificación logística (6 puntos de control)**: Productos correspondientes, cantidades correctas, paquetes completos, series/lotes coinciden, contenido físico coincide, datos destino correctos. TODOS deben ser conformes.
37. **4 etapas de envío**: (1) Listo para despacho, (2) Revisado por Logística, (3) En movimiento, (4) Entregado (exclusiva del módulo Entregas).
38. **Permisos de envío**: Solo Administradores pueden crear y operar. Colaboradores de Logística/Operaciones/Almacén pueden crear; otros Colaboradores solo operar. Lectores solo consultan.
39. **Folio de envío**: `ENV-FCS-{año}-{4 dígitos aleatorios}`.
40. **Transportistas oficiales**: DHL Express, Estafeta, FedEx, Transportes Logísticos FCS.

---

## 5. Entregas (Recepción)

41. **Cantidad recibida ≤ despachada**: No se permite cantidad recibida superior a la despachada sin folio formal de discrepancia.
42. **Cantidad recibida ≥ 0**: No puede ser negativa.
43. **Determinación automática de resultado por partida**: Recibida = 0 → "No recibida"; pendiente > 0 → "Recibida parcialmente"; dañada > 0 → "Dañada"; todo bien → "Conforme".
44. **Detección de diferencias**: Se activa si hay cantidades pendientes, daños, paquetes faltantes, empaque dañado o sellos violentados.
45. **Firma digital obligatoria**: Para confirmar recepción se requiere: nombre completo, cargo, unidad/institución y firma digital autógrafa.
46. **Plena conformidad**: Solo si diferencia = 0, paquetes completos y sin incidencias abiertas.
47. **Incidencias**: Descripción mínima de 5 caracteres. Tipos: Faltante, Producto dañado, Entrega incompleta, Receptor incorrecto, etc.
48. **Cierre de expediente**: Requiere permisos directivos/coordinación, firma y acuse generados, y CERO incidencias pendientes.
49. **Redistribución (entregas concentradas)**: Requiere especificar unidad de salud destino final y responsable receptor.
50. **Acuse con hash de integridad**: Se genera hash único por acuse de recepción.
51. **Historial auditado inmutable**: Cada acción queda registrada con fecha, usuario y descripción.

---

## 6. Inventario

52. **Tipos de producto**: Activo, Consumible, Insumo, Equipo, Producto.
53. **Tipos de movimiento**: Ingreso, Baja, Transferencia, Reingreso, Corrección, Modificación.
54. **Autorización de bajas**: Exclusiva del rol Administrador (RBAC en servidor).
55. **Rechazo de bajas**: Exclusivo del rol Administrador.
56. **Modificación de existencias**: Administrador o Colaborador.
57. **Motivos de reingreso**: Inoperatividad, deterioro, falla recurrente, fin de vida útil, devolución, garantía, término de comodato, otro técnico.
58. **Disposiciones de reingreso**: Baja definitiva, Bodega de mantenimiento/cuarentena técnica, Reintegrar a inventario disponible.
59. **Estatus de mantenimiento**: En diagnóstico → En reparación → En espera de refacciones → Pruebas técnicas → Reparado/Listo → Dictaminado para baja.
60. **Control por número de serie**: Los equipos se controlan individualmente por número de serie con estado individual.
61. **Control por lote**: Insumos/consumibles se controlan por lote con fecha de caducidad.

---

## 7. Notificaciones

62. **9 tipos de notificación**: Nueva solicitud enviada, Dictamen de solicitud, Modificación de existencia, Corrección de clasificación, Modificación de catálogo, Solicitud de baja, Reingreso, Alerta de inventario, Aviso institucional.
63. **Administrador de Inventario**: Víctor Belmont Morales (vbelmont@fundacioncarlosslim.org).
64. **Administrador SIIL**: Enrique Juárez Mora (ejmora@fundacioncarlosslim.org).
65. **Patrón pub/sub**: Sistema de listeners para notificaciones en tiempo real.

---

## 8. Zoho Desk (Tickets)

66. **Autenticación OAuth 2.0**: Token se renueva automáticamente con 5 minutos de margen antes de expiración.
67. **Credenciales por variables de entorno**: CLIENT_ID, CLIENT_SECRET, REFRESH_TOKEN; nunca en código.
68. **Búsqueda por filtros**: Estado, rango de fechas de creación, número de ticket, paginación.

---

## 9. Seguridad General

69. **Nunca registrar contraseñas ni tokens en logs**.
70. **SIIL_JWT_SECRET mínimo 32 bytes** para producción.
71. **Validación estricta de JWT**: 3 segmentos, firma HS256, issuer, audience, expiración, tolerancia.
72. **Comparación de contraseñas con `timingSafeEqual`** para prevenir ataques de timing.
