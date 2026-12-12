-- ============================================================
-- SIIL — Esquema de Base de Datos Relacional
-- Sistema Integral de Inventario e Insumos Logística
-- Fundación Carlos Slim
-- Fecha: 2026-12-12
-- Motor recomendado: PostgreSQL 16+
-- ============================================================

-- ============================================================
-- MÓDULO 0: CATÁLOGOS BASE Y SEGURIDAD
-- ============================================================

CREATE TABLE programas (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clave         VARCHAR(20) UNIQUE NOT NULL,
  nombre        VARCHAR(200) NOT NULL,
  descripcion   TEXT,
  activo        BOOLEAN DEFAULT TRUE,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE entidades_federativas (
  id            SMALLINT PRIMARY KEY,
  clave         VARCHAR(3) UNIQUE NOT NULL,
  nombre        VARCHAR(100) NOT NULL
);

CREATE TABLE instituciones (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clave         VARCHAR(20) UNIQUE NOT NULL,
  nombre        VARCHAR(200) NOT NULL,
  activo        BOOLEAN DEFAULT TRUE
);

CREATE TABLE usuarios (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email         VARCHAR(255) UNIQUE NOT NULL,
  nombre        VARCHAR(200) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  rol           VARCHAR(50) NOT NULL CHECK (rol IN (
    'Administrador del Sistema SIIL',
    'Operador Institucional SIIL',
    'Administrador',
    'Colaborador',
    'Lector'
  )),
  departamento  VARCHAR(200),
  institucion_id UUID REFERENCES instituciones(id),
  photo_url     TEXT,
  aprobado      BOOLEAN DEFAULT FALSE,
  aprobado_por  UUID REFERENCES usuarios(id),
  activo        BOOLEAN DEFAULT TRUE,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- MÓDULO 1: CATÁLOGO MAESTRO DE PRODUCTOS
-- ============================================================

CREATE TABLE categorias_producto (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre        VARCHAR(200) UNIQUE NOT NULL,
  activo        BOOLEAN DEFAULT TRUE
);

CREATE TABLE subcategorias_producto (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  categoria_id  UUID NOT NULL REFERENCES categorias_producto(id),
  nombre        VARCHAR(200) NOT NULL,
  activo        BOOLEAN DEFAULT TRUE,
  UNIQUE (categoria_id, nombre)
);

CREATE TABLE familias_producto (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subcategoria_id UUID NOT NULL REFERENCES subcategorias_producto(id),
  nombre        VARCHAR(200) NOT NULL,
  activo        BOOLEAN DEFAULT TRUE,
  UNIQUE (subcategoria_id, nombre)
);

CREATE TABLE productos (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  id_cvp          VARCHAR(30) UNIQUE NOT NULL,     -- Clave CVP de agrupación (SIIL-P0001)
  id_producto     VARCHAR(30) UNIQUE NOT NULL,     -- Clave específica (SIIL-P0001-0001)
  codigo_original VARCHAR(50),
  nombre_estandarizado VARCHAR(300) NOT NULL,
  categoria_id    UUID NOT NULL REFERENCES categorias_producto(id),
  subcategoria_id UUID NOT NULL REFERENCES subcategorias_producto(id),
  familia_id      UUID REFERENCES familias_producto(id),
  tipo_producto   VARCHAR(50) NOT NULL CHECK (tipo_producto IN ('Activo', 'Insumo', 'Consumible', 'Equipo')),
  tipo_control    VARCHAR(50) NOT NULL CHECK (tipo_control IN ('Control unitario', 'Lote y Caducidad', 'Sin control especial')),
  marca           VARCHAR(200),
  modelo          VARCHAR(200),
  unidad_medida   VARCHAR(50) NOT NULL,
  presentacion    VARCHAR(200),
  registro_sanitario VARCHAR(100),
  descripcion     TEXT,
  observaciones   TEXT,
  estado          VARCHAR(30) DEFAULT 'Activo' CHECK (estado IN ('Activo', 'Inactivo', 'Pendiente de Definición')),
  evidencia_imagen TEXT,
  documento_factura TEXT,
  origen_archivo  VARCHAR(200),
  hoja_origen     VARCHAR(100),
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE variantes_producto (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  producto_id       UUID NOT NULL REFERENCES productos(id) ON DELETE CASCADE,
  codigo_variante   VARCHAR(30) NOT NULL,  -- Clave CVP oficial
  nombre_variante   VARCHAR(300) NOT NULL,
  codigo_barras     VARCHAR(100),
  sku               VARCHAR(100),
  unidad            VARCHAR(50),
  presentacion      VARCHAR(200),
  registro_sanitario VARCHAR(100),
  observaciones     TEXT,
  estado            VARCHAR(20) DEFAULT 'Activa' CHECK (estado IN ('Activa', 'Inactiva')),
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE variante_caracteristicas (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  variante_id     UUID NOT NULL REFERENCES variantes_producto(id) ON DELETE CASCADE,
  clave           VARCHAR(100) NOT NULL,
  valor           VARCHAR(500) NOT NULL
);

-- Solicitudes de alta/baja de productos en catálogo
CREATE TABLE solicitudes_catalogo (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  folio             VARCHAR(20) UNIQUE NOT NULL,  -- CAT-000001
  tipo_solicitud    VARCHAR(30) NOT NULL CHECK (tipo_solicitud IN ('Alta de producto', 'Baja de producto')),
  producto_id       UUID REFERENCES productos(id),
  producto_nombre   VARCHAR(300) NOT NULL,
  codigo_original   VARCHAR(50),
  categoria         VARCHAR(200),
  subcategoria      VARCHAR(200),
  familia           VARCHAR(200),
  tipo_producto     VARCHAR(50),
  tipo_control      VARCHAR(50),
  unidad_medida     VARCHAR(50),
  presentacion      VARCHAR(200),
  marca             VARCHAR(200),
  modelo            VARCHAR(200),
  registro_sanitario VARCHAR(100),
  especificaciones  TEXT,
  descripcion       TEXT,
  observaciones     TEXT,
  justificacion     TEXT NOT NULL,
  justificacion_diferenciacion TEXT,
  motivo_alta       TEXT,
  necesidad_operativa TEXT,
  programa_area     VARCHAR(200),
  motivo_baja       TEXT,
  evidencia_imagen  TEXT,
  -- Solicitante
  solicitante_nombre VARCHAR(200) NOT NULL,
  solicitante_email  VARCHAR(255) NOT NULL,
  solicitante_rol    VARCHAR(100),
  -- Estado
  estado            VARCHAR(30) DEFAULT 'Pendiente' CHECK (estado IN ('Pendiente', 'En revisión', 'Autorizada', 'Rechazada', 'Ejecutada')),
  administrador_responsable VARCHAR(200),
  fecha_resolucion  TIMESTAMPTZ,
  observaciones_resolucion TEXT,
  -- Notificación
  notificacion_estado    VARCHAR(40),
  notificacion_destinatario VARCHAR(255),
  notificacion_fecha_envio TIMESTAMPTZ,
  notificacion_asunto    VARCHAR(300),
  notificacion_cuerpo    TEXT,
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE solicitudes_catalogo_documentos (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  solicitud_id      UUID NOT NULL REFERENCES solicitudes_catalogo(id) ON DELETE CASCADE,
  nombre            VARCHAR(255) NOT NULL,
  tamano            VARCHAR(50),
  url               TEXT
);

-- Bitácora de cambios en catálogo
CREATE TABLE bitacora_catalogo (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  folio_operacion   VARCHAR(30) NOT NULL,
  tipo_movimiento   VARCHAR(50) NOT NULL,
  producto_id       UUID NOT NULL REFERENCES productos(id),
  producto_nombre   VARCHAR(300),
  usuario_id        UUID REFERENCES usuarios(id),
  usuario_nombre    VARCHAR(200),
  informacion_anterior JSONB,
  informacion_nueva    JSONB NOT NULL,
  justificacion     TEXT NOT NULL,
  estado_autorizacion VARCHAR(50),
  administrador     VARCHAR(200),
  resultado_ejecucion VARCHAR(50) CHECK (resultado_ejecucion IN ('Éxito', 'Bloqueado por dependencias', 'Rechazado')),
  estado_notificacion VARCHAR(40),
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- MÓDULO 2: CLUES (Catálogo de Unidades de Salud)
-- ============================================================

CREATE TABLE clues (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clues             VARCHAR(20) UNIQUE NOT NULL,
  -- Institución
  clave_institucion VARCHAR(20),
  nombre_institucion VARCHAR(200),
  -- Ubicación geográfica
  entidad_id        SMALLINT REFERENCES entidades_federativas(id),
  clave_entidad     VARCHAR(3),
  entidad           VARCHAR(100),
  clave_municipio   VARCHAR(10),
  municipio         VARCHAR(200),
  clave_localidad   VARCHAR(10),
  localidad         VARCHAR(200),
  clave_jurisdiccion VARCHAR(10),
  jurisdiccion      VARCHAR(200),
  -- Clasificación
  clave_tipo_establecimiento VARCHAR(10),
  nombre_tipo_establecimiento VARCHAR(200),
  clave_tipologia   VARCHAR(10),
  nombre_tipologia  VARCHAR(200),
  clave_subtipologia VARCHAR(10),
  nombre_subtipologia VARCHAR(200),
  -- Identificación
  nombre_unidad     VARCHAR(300) NOT NULL,
  nombre_comercial  VARCHAR(300),
  -- Domicilio
  tipo_vialidad     VARCHAR(50),
  vialidad          VARCHAR(300),
  numero_exterior   VARCHAR(20),
  numero_interior   VARCHAR(20),
  tipo_asentamiento VARCHAR(50),
  asentamiento      VARCHAR(200),
  codigo_postal     VARCHAR(10),
  referencias_domicilio TEXT,
  -- Operación
  clave_estatus_operacion VARCHAR(10),
  estatus_operacion VARCHAR(50),
  clave_nivel_atencion VARCHAR(10),
  nivel_atencion    VARCHAR(50),
  clave_estrato_unidad VARCHAR(10),
  estrato_unidad    VARCHAR(50),
  -- Georreferenciación
  latitud           DECIMAL(10, 7),
  longitud          DECIMAL(10, 7),
  -- Control SIIL
  activo            BOOLEAN DEFAULT TRUE,
  -- Contacto
  contacto_nombre   VARCHAR(200),
  contacto_cargo    VARCHAR(200),
  contacto_telefono VARCHAR(50),
  contacto_celular  VARCHAR(50),
  contacto_email    VARCHAR(255),
  contacto_fecha_inicio DATE,
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_by        UUID REFERENCES usuarios(id)
);

CREATE TABLE clues_historial_contactos (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clues_id        UUID NOT NULL REFERENCES clues(id) ON DELETE CASCADE,
  nombre          VARCHAR(200) NOT NULL,
  cargo           VARCHAR(200),
  telefono        VARCHAR(50),
  celular         VARCHAR(50),
  email           VARCHAR(255),
  fecha_inicio    DATE NOT NULL,
  fecha_fin       DATE,
  registrado_por  UUID REFERENCES usuarios(id),
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- MÓDULO 3: BODEGAS
-- ============================================================

CREATE TABLE bodegas (
  id                VARCHAR(10) PRIMARY KEY,  -- BOD-01, BOD-02, BOD-03, BOD-04
  clave             VARCHAR(100) UNIQUE NOT NULL,
  denominacion      VARCHAR(300) NOT NULL,
  nombre            VARCHAR(300),
  descripcion       TEXT,
  estatus           VARCHAR(30) DEFAULT 'Activa' CHECK (estatus IN ('Activa', 'Inactiva', 'En mantenimiento')),
  fecha_inicio_operacion DATE,
  -- Domicilio
  entidad_federativa VARCHAR(100),
  municipio         VARCHAR(200),
  codigo_postal     VARCHAR(10),
  calle             VARCHAR(300),
  numero_exterior   VARCHAR(20),
  numero_interior   VARCHAR(20),
  colonia           VARCHAR(200),
  referencias       TEXT,
  latitud           VARCHAR(30),
  longitud          VARCHAR(30),
  -- Responsable
  responsable       VARCHAR(200),
  cargo_responsable VARCHAR(200),
  correo            VARCHAR(255),
  telefono          VARCHAR(50),
  extension         VARCHAR(20),
  contacto_alterno  VARCHAR(200),
  telefono_alterno  VARCHAR(50),
  -- Características
  superficie_m2     DECIMAL(10, 2),
  capacidad_posiciones INTEGER,
  andenes           INTEGER,
  tipos_almacenamiento TEXT[],
  dias_operacion    TEXT[],
  horario_apertura  TIME,
  horario_cierre    TIME,
  observaciones_operacion TEXT,
  -- Auditoría
  updated_at        TIMESTAMPTZ,
  updated_by        UUID REFERENCES usuarios(id)
);

CREATE TABLE bodegas_evidencias (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bodega_id       VARCHAR(10) NOT NULL REFERENCES bodegas(id) ON DELETE CASCADE,
  nombre          VARCHAR(255) NOT NULL,
  tipo            VARCHAR(50),
  tamano          INTEGER,
  categoria       VARCHAR(50) CHECK (categoria IN ('Fotografía', 'Contrato / Comodato', 'Plano / Croquis', 'Licencia / Permiso', 'Otro')),
  url             TEXT,
  fecha           TIMESTAMPTZ DEFAULT NOW(),
  usuario_id      UUID REFERENCES usuarios(id)
);

CREATE TABLE bodegas_bitacora (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bodega_id       VARCHAR(10) NOT NULL REFERENCES bodegas(id),
  clave           VARCHAR(100),
  usuario_id      UUID REFERENCES usuarios(id),
  usuario_nombre  VARCHAR(200),
  cambios         JSONB NOT NULL,  -- [{campo, antes, despues}]
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- MÓDULO 4: PROVEEDORES
-- ============================================================

CREATE TABLE proveedores (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  razon_social    VARCHAR(300) NOT NULL,
  nombre_comercial VARCHAR(300),
  rfc             VARCHAR(13) UNIQUE,
  categoria       VARCHAR(100) CHECK (categoria IN (
    'Insumos Médicos',
    'Equipamiento Tecnológico',
    'Logística y Transporte',
    'Consumibles Generales'
  )),
  contacto_nombre VARCHAR(200),
  email           VARCHAR(255),
  telefono        VARCHAR(50),
  estado          VARCHAR(30) DEFAULT 'Activo' CHECK (estado IN ('Activo', 'En Evaluación', 'Suspendido')),
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- MÓDULO 5: INVENTARIO
-- ============================================================

CREATE TABLE existencias (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  producto_id         UUID NOT NULL REFERENCES productos(id),
  producto_codigo     VARCHAR(30) NOT NULL,
  id_cvp              VARCHAR(30),
  producto_nombre     VARCHAR(300) NOT NULL,
  categoria           VARCHAR(200),
  subcategoria        VARCHAR(200),
  marca               VARCHAR(200),
  modelo              VARCHAR(200),
  tipo_producto       VARCHAR(50) NOT NULL,
  tipo_control        VARCHAR(50) NOT NULL,
  unidad_medida       VARCHAR(50),
  presentacion        VARCHAR(200),
  bodega_id           VARCHAR(10) NOT NULL REFERENCES bodegas(id),
  ubicacion           VARCHAR(200),
  tipo_bodega         VARCHAR(100),
  existencia_disponible INTEGER NOT NULL DEFAULT 0,
  stock_minimo        INTEGER DEFAULT 0,
  estado              VARCHAR(50) DEFAULT 'Disponible',
  proveedor_id        UUID REFERENCES proveedores(id),
  tipo_procedencia    VARCHAR(100),
  detalle_procedencia TEXT,
  fecha_compra        DATE,
  numero_factura      VARCHAR(100),
  tipo_garantia       VARCHAR(100),
  responsable_general VARCHAR(200),
  observaciones       TEXT,
  evidencia_imagen    TEXT,
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE existencias_unidades_activo (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  existencia_id       UUID NOT NULL REFERENCES existencias(id) ON DELETE CASCADE,
  numero_serie        VARCHAR(100) NOT NULL,
  responsable_asignado VARCHAR(200),
  marca               VARCHAR(200),
  modelo              VARCHAR(200),
  ubicacion           VARCHAR(200),
  fecha_compra        DATE,
  numero_factura      VARCHAR(100),
  tiene_garantia      BOOLEAN DEFAULT FALSE,
  tipo_garantia       VARCHAR(100),
  meses_garantia      INTEGER,
  fecha_vencimiento_garantia DATE,
  tipo_procedencia    VARCHAR(100),
  detalle_procedencia TEXT,
  tipo_bodega         VARCHAR(100),
  proveedor_id        UUID REFERENCES proveedores(id),
  estado              VARCHAR(50) DEFAULT 'Disponible',
  fecha_ingreso       DATE,
  observaciones       TEXT,
  fecha_baja          DATE,
  motivo_baja         TEXT,
  created_at          TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE existencias_lotes (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  existencia_id       UUID NOT NULL REFERENCES existencias(id) ON DELETE CASCADE,
  lote                VARCHAR(100) NOT NULL,
  fecha_compra        DATE,
  fecha_caducidad     DATE,
  cantidad            INTEGER NOT NULL,
  tipo_presentacion   VARCHAR(100),
  estado_etiquetado   VARCHAR(50),
  cantidad_cajas      INTEGER,
  unidades_por_caja   INTEGER,
  unidades_sueltas    INTEGER,
  tipo_procedencia    VARCHAR(100),
  detalle_procedencia TEXT,
  tipo_bodega         VARCHAR(100),
  proveedor_id        UUID REFERENCES proveedores(id),
  fecha_ingreso       DATE,
  estado              VARCHAR(50) DEFAULT 'Disponible',
  created_at          TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE movimientos_inventario (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  folio               VARCHAR(30),
  folio_registro      VARCHAR(30),
  folio_referencia    VARCHAR(30),
  tipo_movimiento     VARCHAR(50) NOT NULL,
  existencia_id       UUID REFERENCES existencias(id),
  producto_id         UUID REFERENCES productos(id),
  producto_nombre     VARCHAR(300),
  producto_codigo     VARCHAR(30),
  bodega_origen_id    VARCHAR(10) REFERENCES bodegas(id),
  bodega_destino_id   VARCHAR(10) REFERENCES bodegas(id),
  ubicacion           VARCHAR(200),
  proveedor_id        UUID REFERENCES proveedores(id),
  cantidad            INTEGER NOT NULL,
  existencia_anterior INTEGER,
  existencia_posterior INTEGER,
  justificacion       TEXT,
  responsable         VARCHAR(200),
  usuario_id          UUID REFERENCES usuarios(id),
  tipo_procedencia    VARCHAR(100),
  detalle_procedencia TEXT,
  lote                VARCHAR(100),
  fecha_caducidad     DATE,
  numeros_serie       TEXT[],
  identificadores_siil TEXT[],
  observaciones       TEXT,
  evidencia_imagen    TEXT,
  referencia_documental TEXT,
  created_at          TIMESTAMPTZ DEFAULT NOW()
);

-- Equipos en mantenimiento (reingresos)
CREATE TABLE equipos_mantenimiento (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  existencia_id         UUID REFERENCES existencias(id),
  producto_id           UUID NOT NULL REFERENCES productos(id),
  producto_codigo       VARCHAR(30),
  producto_nombre       VARCHAR(300),
  tipo_producto         VARCHAR(50),
  numero_serie          VARCHAR(100) NOT NULL,
  id_siil               VARCHAR(50),
  marca                 VARCHAR(200),
  modelo                VARCHAR(200),
  origen_retorno        VARCHAR(300),
  folio_envio_original  VARCHAR(30),
  motivo_reingreso      VARCHAR(200) NOT NULL,
  condicion_equipo      VARCHAR(200) NOT NULL,
  diagnostico_inicial   TEXT NOT NULL,
  diagnostico_actualizado TEXT,
  bodega_id             VARCHAR(10) REFERENCES bodegas(id),
  ubicacion_fisica      VARCHAR(200),
  tecnico_asignado      VARCHAR(200),
  responsable_ingreso   VARCHAR(200),
  estatus_mantenimiento VARCHAR(50) NOT NULL CHECK (estatus_mantenimiento IN (
    'En diagnóstico', 'En reparación', 'En espera de refacciones',
    'Pruebas técnicas', 'Reparado / Listo para entrega', 'Dictaminado para baja'
  )),
  evidencia_imagen      TEXT,
  created_at            TIMESTAMPTZ DEFAULT NOW(),
  updated_at            TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE notas_mantenimiento (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  equipo_id         UUID NOT NULL REFERENCES equipos_mantenimiento(id) ON DELETE CASCADE,
  usuario_id        UUID REFERENCES usuarios(id),
  usuario_nombre    VARCHAR(200),
  nota              TEXT NOT NULL,
  estatus_previo    VARCHAR(50),
  estatus_nuevo     VARCHAR(50),
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

-- Solicitudes de baja de inventario
CREATE TABLE solicitudes_baja_inventario (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  folio             VARCHAR(30) UNIQUE NOT NULL,
  folio_baja        VARCHAR(30),
  existencia_id     UUID NOT NULL REFERENCES existencias(id),
  producto_id       UUID NOT NULL REFERENCES productos(id),
  producto_nombre   VARCHAR(300),
  producto_codigo   VARCHAR(30),
  marca             VARCHAR(200),
  modelo            VARCHAR(200),
  bodega_id         VARCHAR(10) REFERENCES bodegas(id),
  ubicacion         VARCHAR(200),
  cantidad          INTEGER NOT NULL,
  motivo            VARCHAR(200) NOT NULL,
  justificacion     TEXT NOT NULL,
  solicitante_id    UUID REFERENCES usuarios(id),
  solicitante_nombre VARCHAR(200),
  estado            VARCHAR(50) DEFAULT 'Pendiente',
  series_afectadas  TEXT[],
  id_siil_afectados TEXT[],
  observaciones_resolucion TEXT,
  fecha_resolucion  TIMESTAMPTZ,
  resolutor_id      UUID REFERENCES usuarios(id),
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- MÓDULO 6: SOLICITUDES DE INSUMOS
-- ============================================================

CREATE TABLE solicitudes (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  folio             VARCHAR(30) UNIQUE NOT NULL,  -- SOL-FCS-2026-0001
  consecutivo_interno VARCHAR(30),
  fecha_solicitud   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  tipo_solicitud    VARCHAR(30) NOT NULL CHECK (tipo_solicitud IN ('Primera entrega', 'Resurtimiento', 'Reposición', 'Otro')),
  prioridad         VARCHAR(20) DEFAULT 'Normal' CHECK (prioridad IN ('Normal', 'Alta', 'Urgente')),
  programa_id       UUID REFERENCES programas(id),
  alianza           VARCHAR(200),
  institucion_id    UUID REFERENCES instituciones(id),
  institucion       VARCHAR(200),
  entidad_id        SMALLINT REFERENCES entidades_federativas(id),
  entidad_federativa VARCHAR(100),
  unidad_salud      VARCHAR(300),
  motivo_justificacion TEXT,
  -- Proveedor y bodega vinculados
  proveedor_id      UUID REFERENCES proveedores(id),
  bodega_origen_id  VARCHAR(10) REFERENCES bodegas(id),
  -- Entrega logística
  tipo_entrega_logistica VARCHAR(50) CHECK (tipo_entrega_logistica IN ('Directa a Unidad de Salud', 'Concentrada en Entidad')),
  punto_entrega     VARCHAR(300),
  responsable_operativo_general VARCHAR(200),
  entidad_recepcion VARCHAR(100),
  responsable_destinatario VARCHAR(200),
  cargo_destinatario VARCHAR(200),
  telefono_destinatario VARCHAR(50),
  email_destinatario VARCHAR(255),
  domicilio_entrega TEXT,
  municipio_alcaldia VARCHAR(200),
  codigo_postal     VARCHAR(10),
  entidad_federativa_entrega VARCHAR(100),
  referencias_indicaciones TEXT,
  -- Solicitante
  solicitante_nombre VARCHAR(200) NOT NULL,
  solicitante_cargo  VARCHAR(200),
  solicitante_email  VARCHAR(255),
  solicitante_ciudad VARCHAR(100),
  solicitante_telefono VARCHAR(50),
  solicitante_fecha  DATE,
  usuario_captura_id UUID REFERENCES usuarios(id),
  -- Evidencia
  evidencia_descripcion TEXT,
  evidencia_imagen  TEXT,
  evidencia_nombre_archivo VARCHAR(255),
  -- Estado
  estado            VARCHAR(50) DEFAULT 'Borrador' CHECK (estado IN (
    'Borrador', 'Pendiente de validación', 'En revisión', 'Requiere ajuste',
    'Autorizada', 'Autorizada parcialmente', 'Sin autorización para surtir',
    'Rechazada', 'Cancelada'
  )),
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE solicitudes_items (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  solicitud_id      UUID NOT NULL REFERENCES solicitudes(id) ON DELETE CASCADE,
  producto_id       UUID NOT NULL REFERENCES productos(id),
  id_cvp            VARCHAR(30),
  producto_codigo   VARCHAR(30),
  producto_nombre   VARCHAR(300),
  tipo              VARCHAR(30) CHECK (tipo IN ('Equipo', 'Insumo', 'Producto')),
  categoria         VARCHAR(200),
  subcategoria      VARCHAR(200),
  presentacion      VARCHAR(200),
  cantidad_solicitada INTEGER NOT NULL,
  variante_modelo   VARCHAR(200),
  marca             VARCHAR(200),
  modelo_version    VARCHAR(200),
  observaciones     TEXT,
  especificacion_adicional TEXT
);

CREATE TABLE solicitudes_distribuciones (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  solicitud_id      UUID NOT NULL REFERENCES solicitudes(id) ON DELETE CASCADE,
  item_id           UUID REFERENCES solicitudes_items(id),
  producto_id       UUID NOT NULL REFERENCES productos(id),
  producto_codigo   VARCHAR(30),
  producto_nombre   VARCHAR(300),
  cantidad_asignada INTEGER NOT NULL,
  cantidad_solicitada INTEGER,
  entidad_federativa_destino VARCHAR(100),
  unidad_salud_destino VARCHAR(300),
  clues_id          UUID REFERENCES clues(id),
  responsable_operativo VARCHAR(200),
  observaciones     TEXT
);

CREATE TABLE solicitudes_historial (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  solicitud_id      UUID NOT NULL REFERENCES solicitudes(id) ON DELETE CASCADE,
  estado_anterior   VARCHAR(50),
  estado_nuevo      VARCHAR(50) NOT NULL,
  usuario_id        UUID REFERENCES usuarios(id),
  usuario_nombre    VARCHAR(200),
  cargo_usuario     VARCHAR(200),
  motivo_cambio     TEXT,
  detalles_adicionales TEXT,
  accion            VARCHAR(100),
  observaciones     TEXT,
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- MÓDULO 7: VALIDACIÓN / DICTAMEN LOGÍSTICO
-- ============================================================

CREATE TABLE dictamenes_validacion (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  solicitud_id      UUID NOT NULL REFERENCES solicitudes(id),
  folio             VARCHAR(30),
  -- Resultado dirección
  resultado_direccion_general VARCHAR(30),
  tiene_aprobacion_direccion BOOLEAN,
  -- Resultado disponibilidad
  resultado_general_disponibilidad VARCHAR(20) CHECK (resultado_general_disponibilidad IN ('Total', 'Parcial', 'Nula', 'Pendiente')),
  -- Revisión logística
  fecha_revision_logistica TIMESTAMPTZ,
  usuario_revision_id UUID REFERENCES usuarios(id),
  usuario_revision_nombre VARCHAR(200),
  observaciones_logistica TEXT,
  bodega_origen_propuesta_general VARCHAR(200),
  proveedor_seleccionado_general VARCHAR(200),
  motivo_devolucion_o_rechazo TEXT,
  estado_revision   VARCHAR(50),
  rol_revisor       VARCHAR(100),
  email_revisor     VARCHAR(255),
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE dictamen_items (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dictamen_id       UUID NOT NULL REFERENCES dictamenes_validacion(id) ON DELETE CASCADE,
  item_id           UUID REFERENCES solicitudes_items(id),
  producto_id       UUID NOT NULL REFERENCES productos(id),
  producto_codigo   VARCHAR(30),
  id_cvp            VARCHAR(30),
  producto_nombre   VARCHAR(300),
  cantidad_solicitada INTEGER,
  cantidad_disponible_total INTEGER,
  cantidad_autorizada INTEGER,
  cantidad_no_autorizada INTEGER,
  bodega_origen_propuesta VARCHAR(200),
  proveedor_seleccionado VARCHAR(200),
  justificacion_diferencia TEXT,
  observaciones_validacion TEXT,
  estado_disponibilidad VARCHAR(50),
  cantidad_faltante INTEGER
);

CREATE TABLE dictamen_items_bodegas (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dictamen_item_id  UUID NOT NULL REFERENCES dictamen_items(id) ON DELETE CASCADE,
  bodega_id         VARCHAR(10) REFERENCES bodegas(id),
  bodega_nombre     VARCHAR(200),
  proveedor         VARCHAR(200),
  cantidad_asignada_propuesta INTEGER NOT NULL
);

CREATE TABLE evidencias_direccion (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dictamen_id       UUID NOT NULL REFERENCES dictamenes_validacion(id) ON DELETE CASCADE,
  autoridad         VARCHAR(10) NOT NULL CHECK (autoridad IN ('HGR', 'RMR', 'RTC')),
  usuario_registra_id UUID REFERENCES usuarios(id),
  usuario_registra_nombre VARCHAR(200),
  usuario_decision_id UUID REFERENCES usuarios(id),
  resultado         VARCHAR(30) NOT NULL CHECK (resultado IN ('Validada', 'No validada', 'Pendiente', 'Pendiente de validación')),
  tipo_evidencia    VARCHAR(100),
  referencia_documento VARCHAR(300),
  observaciones     TEXT,
  evidencia_url     TEXT,
  imagen_evidencia_url TEXT,
  evidencia_padre_id UUID REFERENCES evidencias_direccion(id),
  es_ajuste_correctivo BOOLEAN DEFAULT FALSE,
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- MÓDULO 8: ENVÍOS Y DESPACHO
-- ============================================================

CREATE TABLE ordenes_preparacion (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  folio             VARCHAR(30) UNIQUE NOT NULL,  -- ORD-PREP-2026-0001
  solicitud_id      UUID NOT NULL REFERENCES solicitudes(id),
  folio_solicitud   VARCHAR(30),
  unidad_salud      VARCHAR(300),
  responsable_preparacion VARCHAR(200),
  creado_por_id     UUID REFERENCES usuarios(id),
  estado            VARCHAR(50) DEFAULT 'Pendiente' CHECK (estado IN (
    'Pendiente', 'En preparación', 'Preparada', 'Preparado',
    'Preparación con diferencias', 'Empaquetada', 'Revisada', 'Despachada', 'Cancelada'
  )),
  observaciones_generales TEXT,
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE ordenes_preparacion_items (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  orden_id            UUID NOT NULL REFERENCES ordenes_preparacion(id) ON DELETE CASCADE,
  producto_id         UUID NOT NULL REFERENCES productos(id),
  producto_codigo     VARCHAR(30),
  id_cvp              VARCHAR(30),
  producto_nombre     VARCHAR(300),
  tipo_producto       VARCHAR(50),
  cantidad_autorizada INTEGER NOT NULL,
  bodega_origen_id    VARCHAR(10) REFERENCES bodegas(id),
  proveedor_nombre    VARCHAR(200),
  cantidad_preparada  INTEGER DEFAULT 0,
  cantidad_pendiente  INTEGER,
  numeros_serie       TEXT[],
  lote                VARCHAR(100),
  fecha_caducidad     DATE,
  responsable_surtido VARCHAR(200),
  observaciones       TEXT
);

CREATE TABLE paquetes_envio (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  folio             VARCHAR(30),  -- PKG-FCS-2026-0001
  codigo_etiqueta   VARCHAR(100),
  orden_id          UUID REFERENCES ordenes_preparacion(id),
  solicitud_id      UUID REFERENCES solicitudes(id),
  folio_solicitud   VARCHAR(30),
  peso_kg           DECIMAL(8, 2),
  dimensiones_cm    VARCHAR(50),
  descripcion_contenido TEXT,
  responsable_empaque VARCHAR(200),
  fecha_empaque     TIMESTAMPTZ,
  observaciones     TEXT,
  evidencia_data_url TEXT,
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE paquetes_items (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  paquete_id      UUID NOT NULL REFERENCES paquetes_envio(id) ON DELETE CASCADE,
  producto_id     UUID REFERENCES productos(id),
  producto_codigo VARCHAR(30),
  producto_nombre VARCHAR(300),
  cantidad        INTEGER NOT NULL,
  numeros_serie   TEXT[],
  lote            VARCHAR(100),
  fecha_caducidad DATE
);

CREATE TABLE verificaciones_logistica (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  folio             VARCHAR(30),  -- VER-LOG-2026-0001
  orden_id          UUID NOT NULL REFERENCES ordenes_preparacion(id),
  solicitud_id      UUID REFERENCES solicitudes(id),
  folio_solicitud   VARCHAR(30),
  productos_correspondientes BOOLEAN,
  cantidades_correctas       BOOLEAN,
  paquetes_completos         BOOLEAN,
  series_y_lotes_coinciden   BOOLEAN,
  contenido_fisico_coincide  BOOLEAN,
  incidencias_resueltas      BOOLEAN,
  datos_destino_correctos    BOOLEAN,
  resultado         VARCHAR(20) CHECK (resultado IN ('Conforme', 'Inconforme')),
  responsable_verificacion VARCHAR(200),
  fecha_verificacion TIMESTAMPTZ,
  observaciones     TEXT,
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE despachos_envio (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  folio             VARCHAR(30) UNIQUE,  -- ENV-FCS-2026-0001
  solicitud_id      UUID REFERENCES solicitudes(id),
  folio_solicitud   VARCHAR(30),
  orden_id          UUID REFERENCES ordenes_preparacion(id),
  -- Destino
  destinatario      VARCHAR(200),
  cargo_destinatario VARCHAR(200),
  institucion_id    UUID REFERENCES instituciones(id),
  institucion       VARCHAR(200),
  entidad_id        SMALLINT REFERENCES entidades_federativas(id),
  entidad_federativa VARCHAR(100),
  unidad_salud      VARCHAR(300),
  domicilio_entrega TEXT,
  telefono_destinatario VARCHAR(50),
  contacto_email    VARCHAR(255),
  responsable_recepcion VARCHAR(200),
  -- Origen y transporte
  bodega_origen_id  VARCHAR(10) REFERENCES bodegas(id),
  transportista     VARCHAR(200),
  numero_guia       VARCHAR(100),
  tipo_entrega      VARCHAR(50),
  fecha_despacho    TIMESTAMPTZ,
  responsable_despacho VARCHAR(200),
  -- Estado
  etapa_actual      VARCHAR(50) CHECK (etapa_actual IN (
    'Listo para despacho', 'Revisado por Logística', 'En movimiento', 'Entregado'
  )),
  estado            VARCHAR(50),
  observaciones     TEXT,
  ruta_agrupacion   VARCHAR(200),
  requiere_guia     BOOLEAN,
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE despachos_envio_evidencias (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  despacho_id     UUID NOT NULL REFERENCES despachos_envio(id) ON DELETE CASCADE,
  nombre          VARCHAR(255),
  tipo            VARCHAR(50),
  tamano          INTEGER,
  data_url        TEXT,
  fecha_subida    TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE despachos_historial_eventos (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  despacho_id     UUID NOT NULL REFERENCES despachos_envio(id) ON DELETE CASCADE,
  etapa           VARCHAR(50),
  descripcion     TEXT NOT NULL,
  usuario_id      UUID REFERENCES usuarios(id),
  usuario_nombre  VARCHAR(200),
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE incidencias_envio (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  folio           VARCHAR(30),  -- INC-ENV-2026-0001
  solicitud_id    UUID REFERENCES solicitudes(id),
  folio_solicitud VARCHAR(30),
  orden_id        UUID REFERENCES ordenes_preparacion(id),
  envio_id        UUID REFERENCES despachos_envio(id),
  tipo            VARCHAR(100) NOT NULL,
  descripcion     TEXT NOT NULL,
  producto_codigo VARCHAR(30),
  producto_nombre VARCHAR(300),
  paquete_id      UUID REFERENCES paquetes_envio(id),
  registrado_por_id UUID REFERENCES usuarios(id),
  registrado_por_nombre VARCHAR(200),
  estado          VARCHAR(30) DEFAULT 'Pendiente' CHECK (estado IN ('Pendiente', 'En revision', 'Resuelta')),
  resolucion      TEXT,
  atendido_por_id UUID REFERENCES usuarios(id),
  fecha_resolucion TIMESTAMPTZ,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- MÓDULO 9: ENTREGAS Y RECEPCIÓN
-- ============================================================

CREATE TABLE recepciones (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  folio             VARCHAR(30) UNIQUE,  -- REC-2026-001
  envio_id          UUID NOT NULL REFERENCES despachos_envio(id),
  solicitud_id      UUID REFERENCES solicitudes(id),
  folio_solicitud   VARCHAR(30),
  numero_envio      VARCHAR(30),
  -- Fechas
  fecha_hora_efectiva  TIMESTAMPTZ NOT NULL,
  fecha_hora_registro  TIMESTAMPTZ DEFAULT NOW(),
  -- Punto físico
  punto_fisico_recepcion VARCHAR(300),
  tipo_punto        VARCHAR(50) CHECK (tipo_punto IN ('Directo a Unidad de Salud', 'Punto Concentrador Estatal')),
  -- Receptor (firma)
  receptor_nombre   VARCHAR(200),
  receptor_cargo    VARCHAR(200),
  receptor_institucion VARCHAR(200),
  receptor_telefono_email VARCHAR(200),
  receptor_firma_data TEXT,
  receptor_fecha_captura TIMESTAMPTZ,
  -- Inspección
  paquetes_enviados_count INTEGER,
  paquetes_recibidos_count INTEGER,
  condiciones_empaque VARCHAR(50) CHECK (condiciones_empaque IN ('Excelente', 'Buen estado', 'Empaque dañado', 'Sellos violentados')),
  es_conforme       BOOLEAN,
  estado_recepcion  VARCHAR(50) DEFAULT 'Pendiente de recepción',
  -- Cierre
  cierre_definitivo BOOLEAN DEFAULT FALSE,
  cierre_fecha      TIMESTAMPTZ,
  cierre_usuario_id UUID REFERENCES usuarios(id),
  cierre_observaciones TEXT,
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE recepciones_items (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recepcion_id      UUID NOT NULL REFERENCES recepciones(id) ON DELETE CASCADE,
  producto_id       UUID REFERENCES productos(id),
  producto_codigo   VARCHAR(30),
  id_cvp            VARCHAR(30),
  producto_nombre   VARCHAR(300),
  tipo              VARCHAR(30),
  cantidad_despachada INTEGER NOT NULL,
  cantidad_recibida   INTEGER NOT NULL,
  cantidad_pendiente  INTEGER,
  cantidad_danada     INTEGER DEFAULT 0,
  numeros_serie_esperados TEXT[],
  numeros_serie_recibidos TEXT[],
  lote              VARCHAR(100),
  fecha_caducidad   DATE,
  resultado         VARCHAR(50) CHECK (resultado IN (
    'Conforme', 'Recibida parcialmente', 'Dañada', 'No recibida', 'Pendiente de revisión'
  )),
  observaciones     TEXT
);

CREATE TABLE acuses_recepcion (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  folio             VARCHAR(30),  -- ACU-REC-YYYYMMDD-001
  recepcion_id      UUID NOT NULL REFERENCES recepciones(id),
  folio_solicitud   VARCHAR(30),
  numero_envio      VARCHAR(30),
  conforme          BOOLEAN NOT NULL,
  total_enviado     INTEGER,
  total_recibido    INTEGER,
  total_con_diferencia INTEGER,
  hash_integridad   VARCHAR(128),
  -- Firma
  firma_nombre      VARCHAR(200),
  firma_cargo       VARCHAR(200),
  firma_institucion VARCHAR(200),
  firma_contacto    VARCHAR(200),
  firma_data_url    TEXT,
  firma_observaciones TEXT,
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE documentos_acuse (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recepcion_id      UUID NOT NULL REFERENCES recepciones(id) ON DELETE CASCADE,
  nombre_archivo    VARCHAR(255) NOT NULL,
  tipo_archivo      VARCHAR(10),
  tamano_bytes      INTEGER,
  fecha_subida      TIMESTAMPTZ DEFAULT NOW(),
  usuario_subida_id UUID REFERENCES usuarios(id),
  url_or_base64     TEXT NOT NULL,
  observaciones     TEXT
);

CREATE TABLE redistribuciones_destino_final (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recepcion_id      UUID NOT NULL REFERENCES recepciones(id) ON DELETE CASCADE,
  punto_concentracion VARCHAR(300),
  unidad_salud_destino_final VARCHAR(300),
  clues_id          UUID REFERENCES clues(id),
  responsable_destino_final VARCHAR(200),
  cargo_responsable VARCHAR(200),
  telefono_contacto VARCHAR(50),
  fecha_hora_entrega TIMESTAMPTZ,
  confirmado        BOOLEAN DEFAULT FALSE,
  acuse_destino_url TEXT,
  observaciones     TEXT
);

CREATE TABLE redistribucion_items (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  redistribucion_id UUID NOT NULL REFERENCES redistribuciones_destino_final(id) ON DELETE CASCADE,
  producto_codigo   VARCHAR(30),
  producto_nombre   VARCHAR(300),
  cantidad          INTEGER NOT NULL
);

CREATE TABLE incidencias_recepcion (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recepcion_id      UUID NOT NULL REFERENCES recepciones(id) ON DELETE CASCADE,
  folio_solicitud   VARCHAR(30),
  numero_envio      VARCHAR(30),
  tipo              VARCHAR(50) NOT NULL,
  descripcion       TEXT NOT NULL,
  responsable_seguimiento VARCHAR(200),
  evidencia_url     TEXT,
  estado            VARCHAR(30) DEFAULT 'Abierta' CHECK (estado IN ('Abierta', 'En conciliación', 'Resuelta', 'Cerrada')),
  resolucion        TEXT,
  fecha_resolucion  TIMESTAMPTZ,
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE auditoria_recepcion (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recepcion_id    UUID NOT NULL REFERENCES recepciones(id) ON DELETE CASCADE,
  evento          VARCHAR(200) NOT NULL,
  detalles        TEXT,
  usuario_id      UUID REFERENCES usuarios(id),
  usuario_nombre  VARCHAR(200),
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- MÓDULO 10: NOTIFICACIONES
-- ============================================================

CREATE TABLE notificaciones (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tipo            VARCHAR(50) NOT NULL,
  titulo          VARCHAR(300) NOT NULL,
  mensaje         TEXT NOT NULL,
  destinatario_id UUID REFERENCES usuarios(id),
  destinatario_email VARCHAR(255),
  remitente_nombre VARCHAR(200),
  leida           BOOLEAN DEFAULT FALSE,
  enlace          VARCHAR(500),
  referencia_id   VARCHAR(100),
  referencia_tipo VARCHAR(50),
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- MÓDULO 11: TICKETS (Zoho Desk - solo referencia)
-- ============================================================
-- Los tickets se gestionan en Zoho Desk via API.
-- Esta tabla es un caché/espejo local para reportes.

CREATE TABLE tickets_cache (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  zoho_ticket_id  VARCHAR(50) UNIQUE NOT NULL,
  subject         VARCHAR(500),
  status          VARCHAR(50),
  priority        VARCHAR(20),
  department      VARCHAR(200),
  contact_name    VARCHAR(200),
  contact_email   VARCHAR(255),
  created_time    TIMESTAMPTZ,
  modified_time   TIMESTAMPTZ,
  synced_at       TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- ÍNDICES
-- ============================================================

CREATE INDEX idx_productos_categoria ON productos(categoria_id);
CREATE INDEX idx_productos_tipo ON productos(tipo_producto);
CREATE INDEX idx_productos_estado ON productos(estado);
CREATE INDEX idx_existencias_producto ON existencias(producto_id);
CREATE INDEX idx_existencias_bodega ON existencias(bodega_id);
CREATE INDEX idx_existencias_estado ON existencias(estado);
CREATE INDEX idx_movimientos_producto ON movimientos_inventario(producto_id);
CREATE INDEX idx_movimientos_tipo ON movimientos_inventario(tipo_movimiento);
CREATE INDEX idx_movimientos_fecha ON movimientos_inventario(created_at);
CREATE INDEX idx_solicitudes_estado ON solicitudes(estado);
CREATE INDEX idx_solicitudes_entidad ON solicitudes(entidad_id);
CREATE INDEX idx_solicitudes_fecha ON solicitudes(fecha_solicitud);
CREATE INDEX idx_ordenes_solicitud ON ordenes_preparacion(solicitud_id);
CREATE INDEX idx_ordenes_estado ON ordenes_preparacion(estado);
CREATE INDEX idx_despachos_solicitud ON despachos_envio(solicitud_id);
CREATE INDEX idx_despachos_etapa ON despachos_envio(etapa_actual);
CREATE INDEX idx_recepciones_envio ON recepciones(envio_id);
CREATE INDEX idx_recepciones_estado ON recepciones(estado_recepcion);
CREATE INDEX idx_clues_entidad ON clues(clave_entidad);
CREATE INDEX idx_clues_estatus ON clues(estatus_operacion);
CREATE INDEX idx_notificaciones_destinatario ON notificaciones(destinatario_id);
CREATE INDEX idx_notificaciones_leida ON notificaciones(leida);
