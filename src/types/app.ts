// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export interface Zutat {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    name?: string;
    kategorie?: 'konservierungsstoff' | 'farbstoff' | 'suesungsmittel' | 'geschmacksverstaerker' | 'antioxidationsmittel' | 'emulgator' | 'stabilisator' | 'verdickungsmittel' | 'saeuerungsmittel' | 'natuerlich' | 'sonstiges';
    gesundheitsbewertung?: string;
    allergene?: string;
    beschreibung?: string;
    regulierungsstatus?: 'eu_zugelassen' | 'national_zugelassen' | 'eingeschraenkt' | 'nicht_zugelassen' | 'unbekannt';
    zusaetzliche_hinweise?: string;
  };
}

export interface Analyse {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    produktname?: string;
    produktbild?: string;
    analysedatum?: string; // Format: YYYY-MM-DD oder ISO String
    erkannte_zutaten?: string;
    gesamtbewertung?: string;
    zusammenfassung?: string;
    empfehlungen?: string;
  };
}

export const APP_IDS = {
  ZUTAT: '699c3359fa7ba259ad6e28fd',
  ANALYSE: '699c335e4aeb2e909fc9c744',
} as const;

// Helper Types for creating new records
export type CreateZutat = Zutat['fields'];
export type CreateAnalyse = Analyse['fields'];