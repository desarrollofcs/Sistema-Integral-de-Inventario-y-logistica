/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

interface ZohoConfig {
  clientId: string;
  clientSecret: string;
  refreshToken: string;
  orgId: string;
  accountsUrl: string;
  deskUrl: string;
}

export class ZohoDeskAPIConnection {
  private static cachedToken: string | null = null;
  private static tokenExpiresAt: number = 0;

  // 1. Obtener la configuración desde variables de entorno
  private static getConfig(): ZohoConfig {
    return {
      clientId: (process.env._ZOHO_CLIENT_ID || process.env.ZOHO_CLIENT_ID || "").trim(),
      clientSecret: (process.env._ZOHO_CLIENT_SECRET || process.env.ZOHO_CLIENT_SECRET || "").trim(),
      refreshToken: (process.env._ZOHO_REFRESH_TOKEN || process.env.ZOHO_REFRESH_TOKEN || "").trim(),
      orgId: (process.env._ZOHO_ORG_ID || process.env.ZOHO_ORG_ID || "869013297").trim(),
      accountsUrl: (process.env.ZOHO_ACCOUNTS_URL || "https://accounts.zoho.com").trim(),
      deskUrl: (process.env.ZOHO_DESK_URL || "https://desk.zoho.com").trim()
    };
  }

  // 2. Obtener / Renovar el Access Token OAuth 2.0 (con caché en memoria)
  public static async getValidToken(): Promise<string> {
    const now = Date.now();
    if (this.cachedToken && now < this.tokenExpiresAt - 300000) {
      return this.cachedToken; // Retorna el token en caché si aún es válido (con 5 min de margen)
    }

    const config = this.getConfig();
    if (!config.clientId || !config.clientSecret || !config.refreshToken) {
      throw new Error("Credenciales de Zoho incompletas. Verifica CLIENT_ID, CLIENT_SECRET y REFRESH_TOKEN.");
    }

    const tokenUrl = `${config.accountsUrl}/oauth/v2/token?refresh_token=${config.refreshToken}&client_id=${config.clientId}&client_secret=${config.clientSecret}&grant_type=refresh_token`;

    const response = await fetch(tokenUrl, { method: "POST" });
    const data: any = await response.json();

    if (!data.access_token) {
      throw new Error("Error al autenticar con Zoho OAuth: " + JSON.stringify(data));
    }

    this.cachedToken = String(data.access_token);
    // Los tokens de Zoho expiran típicamente en 3600 segundos (1 hora)
    const expiresInMs = (Number(data.expires_in) || 3600) * 1000;
    this.tokenExpiresAt = now + expiresInMs;

    return this.cachedToken;
  }

  // 3. Cabeceras estándar requeridas por Zoho Desk API
  private static async getHeaders(): Promise<{ [key: string]: string }> {
    const token = await this.getValidToken();
    const config = this.getConfig();
    return {
      "Authorization": `Zoho-oauthtoken ${token}`,
      "orgId": config.orgId,
      "Content-Type": "application/json"
    };
  }

  /**
   * 4. Extraer / Consultar tickets utilizando el buscador de Zoho Desk
   * @param queryParams Parámetros opcionales de búsqueda (ej. { status: 'Abierto', limit: 100, from: 0 })
   */
  public static async fetchTickets(queryParams: {
    status?: string;
    createdTimeRange?: string; // Formato: "YYYY-MM-DDTHH:mm:ss.sssZ,YYYY-MM-DDTHH:mm:ss.sssZ"
    ticketNumber?: string;
    limit?: number;
    from?: number;
  } = {}) {
    const config = this.getConfig();
    const headers = await this.getHeaders();

    // Construir query string dinámico
    const params = new URLSearchParams();
    params.append("limit", (queryParams.limit || 100).toString());
    params.append("from", (queryParams.from || 0).toString());

    if (queryParams.status) params.append("status", queryParams.status);
    if (queryParams.createdTimeRange) params.append("createdTimeRange", queryParams.createdTimeRange);
    if (queryParams.ticketNumber) params.append("ticketNumber", queryParams.ticketNumber);

    const searchUrl = `${config.deskUrl}/api/v1/tickets/search?${params.toString()}`;

    const response = await fetch(searchUrl, {
      method: "GET",
      headers
    });

    if (response.status === 204) {
      return []; // Sin contenido
    }

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Zoho Desk API Error [HTTP ${response.status}]: ${errText}`);
    }

    const result: any = await response.json();
    return result.data || [];
  }
}

// Compatibilidad con ZohoDeskService existente
export class ZohoDeskService {
  public static async getNewTickets(startDate: Date | string, endDate: Date | string, limit = 100) {
    const startIso = typeof startDate === "string" ? startDate : startDate.toISOString();
    const endIso = typeof endDate === "string" ? endDate : endDate.toISOString();
    return ZohoDeskAPIConnection.fetchTickets({
      createdTimeRange: `${startIso},${endIso}`,
      limit
    });
  }
}
