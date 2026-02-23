// AUTOMATICALLY GENERATED SERVICE
import { APP_IDS } from '@/types/app';
import type { Zutat, Analyse } from '@/types/app';

// Base Configuration
const API_BASE_URL = 'https://my.living-apps.de/rest';

// --- HELPER FUNCTIONS ---
export function extractRecordId(url: string | null | undefined): string | null {
  if (!url) return null;
  // Extrahiere die letzten 24 Hex-Zeichen mit Regex
  const match = url.match(/([a-f0-9]{24})$/i);
  return match ? match[1] : null;
}

export function createRecordUrl(appId: string, recordId: string): string {
  return `https://my.living-apps.de/rest/apps/${appId}/records/${recordId}`;
}

async function callApi(method: string, endpoint: string, data?: any) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',  // Nutze Session Cookies für Auth
    body: data ? JSON.stringify(data) : undefined
  });
  if (!response.ok) throw new Error(await response.text());
  // DELETE returns often empty body or simple status
  if (method === 'DELETE') return true;
  return response.json();
}

export class LivingAppsService {
  // --- ZUTAT ---
  static async getZutat(): Promise<Zutat[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.ZUTAT}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getZutatEntry(id: string): Promise<Zutat | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.ZUTAT}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createZutatEntry(fields: Zutat['fields']) {
    return callApi('POST', `/apps/${APP_IDS.ZUTAT}/records`, { fields });
  }
  static async updateZutatEntry(id: string, fields: Partial<Zutat['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.ZUTAT}/records/${id}`, { fields });
  }
  static async deleteZutatEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.ZUTAT}/records/${id}`);
  }

  // --- ANALYSE ---
  static async getAnalyse(): Promise<Analyse[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.ANALYSE}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getAnalyseEntry(id: string): Promise<Analyse | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.ANALYSE}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createAnalyseEntry(fields: Analyse['fields']) {
    return callApi('POST', `/apps/${APP_IDS.ANALYSE}/records`, { fields });
  }
  static async updateAnalyseEntry(id: string, fields: Partial<Analyse['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.ANALYSE}/records/${id}`, { fields });
  }
  static async deleteAnalyseEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.ANALYSE}/records/${id}`);
  }

}