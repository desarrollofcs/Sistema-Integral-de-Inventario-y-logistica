/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

const ACTIVE_KEYS = new Set([
  'siil_envios_ordenes_v1',
  'siil_envios_despachos_v2_bascula',
  'siil_envios_incidencias_v1',
  'siil_inventario_fase1_existencias_v050_bascula',
  'siil_inventario_fase1_movimientos',
  'siil_inventario_fase1_solicitudes_baja',
  'siil_inventario_fase1_almacenes',
  'siil_inventario_fase1_proveedores',
  'siil_entregas_recepciones_v2_bascula',
  'siil_catalogo_productos_v048_dell_hp',
  'siil_catalogo_solicitudes_v047_idcvp_idprod',
  'siil_catalogo_bitacora_v047_idcvp_idprod',
  'siil_catalogo_ultimo_resumen_v047_idcvp_idprod',
  'siil_catalogo_demo_role_v047_idcvp_idprod',
  'siil_auth_state_v011_enrique_juarez',
  'siil_app_theme',
  'siil_notificaciones_oficiales_admin_v2',
  'siil_auth_token',
  'siil_auth_email',
  'siil_auth_user_id',
  'siil_auth_user_name',
  'siil_auth_user_photo',
  'siil_auth_user_role',
]);

/**
 * Elimina claves antiguas o residuales de siil_ en localStorage para liberar espacio de cuota.
 */
export function pruneLegacyLocalStorage(): void {
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('siil_') && !ACTIVE_KEYS.has(key)) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach((k) => {
      try {
        localStorage.removeItem(k);
      } catch {
        // ignore
      }
    });
  } catch {
    // ignore
  }
}

/**
 * Guarda un valor en localStorage de forma segura ante QuotaExceededError.
 */
export function safeSetItem(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch (e: any) {
    if (
      e?.name === 'QuotaExceededError' ||
      e?.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
      e?.code === 22 ||
      e?.code === 1014
    ) {
      console.warn(`[SafeStorage] QuotaExceededError detectado al guardar '${key}'. Limpiando memoria antigua...`);
      pruneLegacyLocalStorage();
      try {
        localStorage.setItem(key, value);
      } catch (retryError) {
        console.warn(`[SafeStorage] No se pudo persistir en localStorage para '${key}':`, retryError);
      }
    } else {
      console.warn(`[SafeStorage] Excepción al guardar '${key}':`, e);
    }
  }
}
