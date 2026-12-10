import { config, fields, collection, singleton } from '@keystatic/core';

export default config({
  storage: { kind: 'local' },

  singletons: {
    configuracion: singleton({
      label: 'Configuración del Sistema',
      path: 'content/configuracion',
      schema: {
        nombreSistema: fields.text({ label: 'Nombre del sistema', defaultValue: 'SIIL' }),
        descripcion: fields.text({ label: 'Descripción', multiline: true }),
        version: fields.text({ label: 'Versión', defaultValue: '1.0.0' }),
        mantenimiento: fields.checkbox({ label: 'Modo mantenimiento', defaultValue: false }),
      },
    }),
  },

  collections: {
    modulos: collection({
      label: 'Módulos',
      slugField: 'nombre',
      path: 'content/modulos/*',
      format: { contentField: 'descripcion' },
      schema: {
        nombre: fields.slug({ name: { label: 'Nombre del módulo' } }),
        icono: fields.text({ label: 'Ícono (Lucide)' }),
        activo: fields.checkbox({ label: 'Activo', defaultValue: true }),
        orden: fields.integer({ label: 'Orden en menú', defaultValue: 0 }),
        descripcion: fields.markdoc({ label: 'Descripción' }),
      },
    }),

    notas: collection({
      label: 'Notas de cambio',
      slugField: 'titulo',
      path: 'content/notas/*',
      format: { contentField: 'contenido' },
      schema: {
        titulo: fields.slug({ name: { label: 'Título' } }),
        fecha: fields.date({ label: 'Fecha' }),
        autor: fields.text({ label: 'Autor' }),
        tipo: fields.select({
          label: 'Tipo',
          options: [
            { label: 'Nueva funcionalidad', value: 'feature' },
            { label: 'Corrección', value: 'fix' },
            { label: 'Mejora', value: 'improvement' },
            { label: 'Cambio importante', value: 'breaking' },
          ],
          defaultValue: 'feature',
        }),
        contenido: fields.markdoc({ label: 'Contenido' }),
      },
    }),

    procedimientos: collection({
      label: 'Procedimientos',
      slugField: 'titulo',
      path: 'content/procedimientos/*',
      format: { contentField: 'contenido' },
      schema: {
        titulo: fields.slug({ name: { label: 'Título' } }),
        modulo: fields.text({ label: 'Módulo relacionado' }),
        contenido: fields.markdoc({ label: 'Contenido' }),
      },
    }),
  },
});
