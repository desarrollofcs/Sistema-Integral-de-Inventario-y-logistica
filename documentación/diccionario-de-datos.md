# SIIL — Diccionario de datos

**Fecha:** 2026-12-12

Referencia completa de las ~50 tablas del esquema relacional de SIIL, organizadas por módulo. Cada sección describe el propósito de las tablas, sus columnas principales y las relaciones con otros módulos.

---

## Módulo 0 — Base y seguridad

Tablas fundacionales que el resto del sistema referencia.

| Tabla | Propósito | Columnas clave | Relaciones |
| --- | --- | --- | --- |
| **programas** | Programas institucionales (ej. SIIL, otros programas FCS) | clave, nombre, activo | Referenciada por solicitudes |
| **entidades_federativas** | Catálogo de los 32 estados de México | id (SMALLINT), clave, nombre | Referenciada por CLUES, solicitudes, despachos |
| **instituciones** | Organizaciones participantes (SSA, IMSS, etc.) | clave, nombre, activo | Referenciada por usuarios, solicitudes |
| **usuarios** | Cuentas de usuario con autenticación JWT | email, password_hash, rol, aprobado, aprobado_por | FK a instituciones; self-ref para aprobado_por |

**Roles disponibles:** Administrador del Sistema SIIL, Operador Institucional SIIL, Administrador, Colaborador, Lector.

El campo `aprobado` implementa el flujo de aprobación de cuentas por administrador — un usuario nuevo no puede acceder hasta que un administrador lo apruebe.

---

## Módulo 1 — Catálogo Maestro de Productos

Gestión centralizada de todos los productos que maneja SIIL: insumos médicos, equipos, consumibles y activos.

| Tabla | Propósito | Columnas clave | Relaciones |
| --- | --- | --- | --- |
| **categorias_producto** | Clasificación de primer nivel | nombre (unique) | Padre de subcategorías |
| **subcategorias_producto** | Segundo nivel de clasificación | categoria_id, nombre | FK a categorías; padre de familias |
| **familias_producto** | Tercer nivel de clasificación | subcategoria_id, nombre | FK a subcategorías |
| **productos** | Catálogo maestro de productos | id_cvp, id_producto, nombre_estandarizado, tipo_producto, tipo_control, unidad_medida | FK a categoría, subcategoría, familia |
| **variantes_producto** | Variaciones de un producto (presentaciones, SKUs) | producto_id, codigo_variante, codigo_barras, sku | FK a productos (CASCADE) |
| **variante_caracteristicas** | Atributos clave-valor de cada variante | variante_id, clave, valor | FK a variantes (CASCADE) |
| **solicitudes_catalogo** | Solicitudes de alta o baja de productos | folio, tipo_solicitud, justificacion, estado | FK a productos |
| **solicitudes_catalogo_documentos** | Documentos adjuntos a solicitudes de catálogo | solicitud_id, nombre, url | FK a solicitudes_catalogo (CASCADE) |
| **bitacora_catalogo** | Registro histórico de cambios en el catálogo | folio_operacion, tipo_movimiento, informacion_anterior (JSONB), informacion_nueva (JSONB) | FK a productos, usuarios |

**Tipos de producto:** Activo, Insumo, Consumible, Equipo.

**Tipos de control:** Control unitario (números de serie), Lote y Caducidad, Sin control especial.

La jerarquía categoría → subcategoría → familia permite clasificación granular. Cada producto tiene dos claves: CVP (agrupación, ej. SIIL-P0001) e id_producto (específico, ej. SIIL-P0001-0001).

---

## Módulo 2 — CLUES (Unidades de Salud)

Catálogo oficial de unidades médicas del sector salud mexicano, con datos geográficos, de clasificación y contacto.

| Tabla | Propósito | Columnas clave | Relaciones |
| --- | --- | --- | --- |
| **clues** | Catálogo de unidades de salud | clues (clave única), nombre_unidad, entidad, municipio, localidad, jurisdicción, tipo_establecimiento, tipología, latitud/longitud, estatus_operacion, contacto | FK a entidades_federativas, usuarios |
| **clues_historial_contactos** | Historial de responsables de contacto por unidad | clues_id, nombre, cargo, teléfono, email, fecha_inicio, fecha_fin | FK a clues (CASCADE), usuarios |

Cada unidad tiene georreferenciación (latitud/longitud), clasificación por tipo de establecimiento, tipología y nivel de atención, y un contacto vigente con historial de cambios.

---

## Módulo 3 — Bodegas

Gestión de almacenes físicos donde se resguardan los insumos y equipos.

| Tabla | Propósito | Columnas clave | Relaciones |
| --- | --- | --- | --- |
| **bodegas** | Registro de almacenes | id (VARCHAR, ej. BOD-01), clave, denominación, estatus, domicilio completo, responsable, superficie_m2, capacidad_posiciones, andenes, tipos_almacenamiento, horario | FK a usuarios (updated_by) |
| **bodegas_evidencias** | Fotografías, contratos, planos y permisos de cada bodega | bodega_id, nombre, categoría, url | FK a bodegas (CASCADE), usuarios |
| **bodegas_bitacora** | Historial de cambios en datos de bodegas | bodega_id, cambios (JSONB: [{campo, antes, despues}]) | FK a bodegas, usuarios |

**Estatus posibles:** Activa, Inactiva, En mantenimiento.

**Categorías de evidencia:** Fotografía, Contrato/Comodato, Plano/Croquis, Licencia/Permiso, Otro.

Las bodegas son punto de origen para envíos y almacenan existencias del inventario. Registran características físicas (superficie, posiciones, andenes) y operativas (días y horarios de operación).

---

## Módulo 4 — Proveedores

Directorio de proveedores que surten productos al sistema.

| Tabla | Propósito | Columnas clave | Relaciones |
| --- | --- | --- | --- |
| **proveedores** | Registro de proveedores | razon_social, nombre_comercial, rfc (unique), categoria, contacto_nombre, email, telefono, estado | Referenciada por existencias, movimientos_inventario, unidades_activo, lotes |

**Categorías:** Insumos Médicos, Equipamiento Tecnológico, Logística y Transporte, Consumibles Generales.

**Estados:** Activo, En Evaluación, Suspendido.

---

## Módulo 5 — Inventario

Control de existencias, movimientos, equipos en mantenimiento y solicitudes de baja.

| Tabla | Propósito | Columnas clave | Relaciones |
| --- | --- | --- | --- |
| **existencias** | Stock disponible por producto y bodega | producto_id, bodega_id, existencia_disponible, stock_minimo, estado, ubicacion, proveedor_id, fecha_compra, numero_factura | FK a productos, bodegas, proveedores |
| **existencias_unidades_activo** | Control unitario de activos con número de serie | existencia_id, numero_serie, responsable_asignado, marca, modelo, estado, fecha_baja, motivo_baja | FK a existencias (CASCADE), proveedores |
| **existencias_lotes** | Control por lote y caducidad para insumos/consumibles | existencia_id, lote, fecha_caducidad, cantidad, tipo_presentacion, estado_etiquetado | FK a existencias (CASCADE), proveedores |
| **movimientos_inventario** | Registro de cada ingreso, salida, transferencia o ajuste | folio, tipo_movimiento, existencia_id, cantidad, existencia_anterior, existencia_posterior, bodega_origen_id, bodega_destino_id, justificacion | FK a existencias, productos, bodegas, proveedores, usuarios |
| **equipos_mantenimiento** | Equipos reingresados para reparación o diagnóstico | numero_serie, motivo_reingreso, condicion_equipo, diagnostico, estatus_mantenimiento, tecnico_asignado | FK a existencias, productos, bodegas |
| **notas_mantenimiento** | Notas del progreso de mantenimiento | equipo_id, nota, estatus_previo, estatus_nuevo | FK a equipos_mantenimiento (CASCADE), usuarios |
| **solicitudes_baja_inventario** | Solicitudes formales de baja de existencias | folio, existencia_id, cantidad, motivo, justificacion, estado, series_afectadas | FK a existencias, productos, bodegas, usuarios |

**Estatus de mantenimiento:** En diagnóstico, En reparación, En espera de refacciones, Pruebas técnicas, Reparado/Listo para entrega, Dictaminado para baja.

Cada movimiento registra la existencia anterior y posterior, creando una traza de auditoría completa. Los activos con control unitario se rastrean individualmente por número de serie; los insumos por lote y fecha de caducidad.

---

## Módulo 6 — Solicitudes de Insumos

Flujo de solicitudes internas de insumos, equipos y consumibles desde las unidades de salud.

| Tabla | Propósito | Columnas clave | Relaciones |
| --- | --- | --- | --- |
| **solicitudes** | Solicitud principal con datos del solicitante, destino y logística de entrega | folio (SOL-FCS-2026-XXXX), tipo_solicitud, prioridad, programa_id, institucion, entidad, unidad_salud, tipo_entrega_logistica, punto_entrega, estado | FK a programas, instituciones, entidades, proveedores, bodegas, usuarios |
| **solicitudes_items** | Ítems (productos) incluidos en cada solicitud | solicitud_id, producto_id, cantidad_solicitada, tipo, categoria, observaciones | FK a solicitudes (CASCADE), productos |
| **solicitudes_distribuciones** | Distribución de cada ítem a unidades de salud destino | solicitud_id, item_id, producto_id, cantidad_asignada, unidad_salud_destino, clues_id | FK a solicitudes (CASCADE), items, productos, CLUES |
| **solicitudes_historial** | Bitácora de cambios de estado | solicitud_id, estado_anterior, estado_nuevo, usuario_nombre, motivo_cambio, accion | FK a solicitudes (CASCADE), usuarios |

**Tipos de solicitud:** Primera entrega, Resurtimiento, Reposición, Otro.

**Prioridades:** Normal, Alta, Urgente.

**Estados:** Borrador → Pendiente de validación → En revisión → Autorizada / Autorizada parcialmente / Rechazada / Sin autorización para surtir / Cancelada.

Cada solicitud puede tener múltiples ítems, y cada ítem puede distribuirse a varias unidades de salud. El historial registra cada transición de estado con el usuario responsable y motivo.

---

## Módulo 7 — Validación y Dictamen Logístico

Revisión técnica y de disponibilidad de las solicitudes antes de autorizar el surtido.

| Tabla | Propósito | Columnas clave | Relaciones |
| --- | --- | --- | --- |
| **dictamenes_validacion** | Dictamen general por solicitud | solicitud_id, resultado_direccion_general, resultado_general_disponibilidad (Total/Parcial/Nula/Pendiente), observaciones_logistica, estado_revision | FK a solicitudes, usuarios |
| **dictamen_items** | Validación por ítem: disponibilidad y cantidades autorizadas | dictamen_id, item_id, producto_id, cantidad_solicitada, cantidad_disponible_total, cantidad_autorizada, cantidad_no_autorizada, bodega_origen_propuesta | FK a dictamenes (CASCADE), items, productos |
| **dictamen_items_bodegas** | Desglose de asignación por bodega para cada ítem del dictamen | dictamen_item_id, bodega_id, cantidad_asignada_propuesta | FK a dictamen_items (CASCADE), bodegas |
| **evidencias_direccion** | VoBo de direcciones (HGR, RMR, RTC) con evidencia documental | dictamen_id, autoridad (HGR/RMR/RTC), resultado (Validada/No validada/Pendiente), tipo_evidencia, referencia_documento, evidencia_url | FK a dictamenes (CASCADE), usuarios; self-ref para ajustes correctivos |

El flujo de validación verifica disponibilidad de cada ítem en las bodegas, propone bodega de origen y proveedor, y requiere Visto Bueno de las direcciones (Hospital General de Referencia, Responsable Médico Regional, Responsable Técnico de Componente).

---

## Módulo 8 — Envíos y Despacho

Preparación, empaque, verificación y despacho de solicitudes autorizadas.

| Tabla | Propósito | Columnas clave | Relaciones |
| --- | --- | --- | --- |
| **ordenes_preparacion** | Orden de surtido derivada de una solicitud autorizada | folio (ORD-PREP-2026-XXXX), solicitud_id, estado, responsable_preparacion | FK a solicitudes, usuarios |
| **ordenes_preparacion_items** | Ítems a preparar por orden | orden_id, producto_id, cantidad_autorizada, cantidad_preparada, bodega_origen_id, numeros_serie, lote | FK a ordenes (CASCADE), productos, bodegas |
| **paquetes_envio** | Paquetes físicos armados para envío | folio (PKG-FCS-2026-XXXX), orden_id, peso_kg, dimensiones_cm, responsable_empaque | FK a ordenes, solicitudes |
| **paquetes_items** | Contenido de cada paquete | paquete_id, producto_id, cantidad, numeros_serie, lote | FK a paquetes (CASCADE), productos |
| **verificaciones_logistica** | Checklist de verificación antes del despacho | orden_id, productos_correspondientes, cantidades_correctas, paquetes_completos, resultado (Conforme/Inconforme) | FK a ordenes, solicitudes |
| **despachos_envio** | Registro del envío físico con transportista y guía | folio (ENV-FCS-2026-XXXX), solicitud_id, orden_id, transportista, numero_guia, etapa_actual, fecha_despacho, domicilio_entrega | FK a solicitudes, ordenes, bodegas, instituciones, entidades |
| **despachos_envio_evidencias** | Evidencias fotográficas del despacho | despacho_id, nombre, tipo, data_url | FK a despachos (CASCADE) |
| **despachos_historial_eventos** | Timeline de eventos del envío | despacho_id, etapa, descripcion | FK a despachos (CASCADE), usuarios |
| **incidencias_envio** | Problemas detectados durante envío | folio (INC-ENV-2026-XXXX), tipo, descripcion, estado (Pendiente/En revision/Resuelta), resolucion | FK a solicitudes, ordenes, despachos, paquetes, usuarios |

**Etapas del envío:** Listo para despacho → Revisado por Logística → En movimiento → Entregado.

**Estados de preparación:** Pendiente → En preparación → Preparada → Empaquetada → Revisada → Despachada.

---

## Módulo 9 — Entregas y Recepción

Recepción física, inspección, firma de acuse y redistribución a destino final.

| Tabla | Propósito | Columnas clave | Relaciones |
| --- | --- | --- | --- |
| **recepciones** | Registro de recepción física de un envío | folio (REC-2026-XXX), envio_id, fecha_hora_efectiva, punto_fisico_recepcion, tipo_punto, receptor (nombre/cargo/firma), paquetes enviados vs recibidos, condiciones_empaque, es_conforme, cierre_definitivo | FK a despachos_envio, solicitudes, usuarios |
| **recepciones_items** | Detalle por producto recibido vs despachado | recepcion_id, producto_id, cantidad_despachada, cantidad_recibida, cantidad_danada, numeros_serie esperados vs recibidos, resultado | FK a recepciones (CASCADE), productos |
| **acuses_recepcion** | Acuse formal firmado digitalmente | folio (ACU-REC-YYYYMMDD-XXX), recepcion_id, conforme, total_enviado, total_recibido, hash_integridad, firma (nombre/cargo/data_url) | FK a recepciones |
| **documentos_acuse** | Archivos adjuntos al acuse (fotos, PDFs) | recepcion_id, nombre_archivo, tipo_archivo, url_or_base64 | FK a recepciones (CASCADE), usuarios |
| **redistribuciones_destino_final** | Redistribución desde punto concentrador a unidades de salud destino | recepcion_id, punto_concentracion, unidad_salud_destino_final, clues_id, responsable, confirmado | FK a recepciones (CASCADE), CLUES |
| **redistribucion_items** | Ítems redistribuidos a cada destino final | redistribucion_id, producto_codigo, cantidad | FK a redistribuciones (CASCADE) |
| **incidencias_recepcion** | Problemas en la recepción (faltantes, daños) | recepcion_id, tipo, descripcion, estado (Abierta/En conciliación/Resuelta/Cerrada), resolucion | FK a recepciones (CASCADE) |
| **auditoria_recepcion** | Log de eventos de auditoría por recepción | recepcion_id, evento, detalles | FK a recepciones (CASCADE), usuarios |

**Tipos de punto de recepción:** Directo a Unidad de Salud, Punto Concentrador Estatal.

**Condiciones de empaque:** Excelente, Buen estado, Empaque dañado, Sellos violentados.

El flujo soporta dos esquemas: entrega directa a la unidad de salud, o entrega a un punto concentrador estatal con redistribución posterior a las unidades destino.

---

## Módulo 10 — Notificaciones

Sistema de notificaciones internas (en app) con soporte futuro para envío por correo electrónico.

| Tabla | Propósito | Columnas clave | Relaciones |
| --- | --- | --- | --- |
| **notificaciones** | Notificaciones enviadas a usuarios del sistema | tipo, titulo, mensaje, destinatario_id, destinatario_email, remitente_nombre, leida, enlace, referencia_id, referencia_tipo | FK a usuarios |

**Tipos de notificación:** Nueva solicitud, dictamen emitido, envío despachado, recepción confirmada, entre otros.

Los campos `referencia_id` y `referencia_tipo` permiten vincular cada notificación al registro específico que la originó (solicitud, envío, etc.). El campo `destinatario_email` está listo para cuando se configure el envío por correo (pendiente de definir método SMTP con TI).

---

## Módulo 11 — Tickets (Zoho Desk)

Caché local de tickets gestionados en Zoho Desk vía API.

| Tabla | Propósito | Columnas clave | Relaciones |
| --- | --- | --- | --- |
| **tickets_cache** | Espejo local de tickets de Zoho Desk para reportes | zoho_ticket_id (unique), subject, status, priority, department, contact_name, contact_email, created_time, modified_time, synced_at | Ninguna (tabla independiente) |

Los tickets se crean y gestionan en Zoho Desk. Esta tabla almacena una copia sincronizada para generar reportes locales sin depender de llamadas API en tiempo real. El campo `synced_at` indica cuándo se actualizó por última vez cada registro.
