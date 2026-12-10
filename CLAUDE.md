# SIIL — Sistema Integral de Inventario e Insumos Logística

Sistema de gestión logística de Fundación Carlos Slim.

## Stack

- **Frontend**: React 19 + TypeScript + Tailwind CSS 4 + Vite 8
- **Backend**: Express (server.ts) con Vite en modo middleware
- **Auth**: JWT (jose) con aprobación de cuentas por administrador
- **Integraciones**: Zoho Desk (tickets de fallas de equipo)
- **Runtime**: Node.js (npm)

## Comandos

- `npm run dev` — servidor de desarrollo en http://localhost:3000
- `npm run build` — build de producción
- `npm run lint` — verificación de tipos
- `npm test` — ejecutar todos los tests

## Estructura

```
server.ts              — Express + Vite middleware, puerto 3000
src/
  App.tsx              — Router principal (público/privado)
  modules/             — Registro de secciones y config
  pages/               — Páginas por módulo (dashboard, catálogo, inventario, etc.)
  components/          — Componentes compartidos y de layout
  context/             — Providers de React (Auth, Navigation, Theme, etc.)
  services/            — Lógica de negocio y APIs
  types/               — Tipos TypeScript
  data/                — Datos iniciales y mocks
  server/              — Auth routes, middleware, cuentas store
```

## Módulos del sistema

- **Dashboard** — Vista general
- **Catálogo Maestro** — Gestión de productos
- **Inventario** — Control de existencias, ingresos, bajas, movimientos
- **Solicitudes** — Pedidos internos
- **Validación** — Dictámenes técnicos
- **Envíos** — Preparación, despacho, seguimiento logístico
- **Entregas** — Recepción y acuses
- **CLUES** — Catálogo de unidades de salud
- **Bodegas** — Gestión de almacenes
- **Proveedores** — Directorio de proveedores
- **Tickets** — Mesa de servicio (Zoho Desk)

## Convenciones

- Idioma del código y UI: español
- Comunicación con el desarrollador: español
- Archivos `.env` y `.env.local` contienen `SIIL_JWT_SECRET`
- El sistema usa `localStorage` para persistencia de datos demo
