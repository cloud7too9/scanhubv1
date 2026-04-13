export interface ScanField {
  key: string;
  label: string;
}

export interface ScanModel {
  key: string;
  label: string;
  icon: string;
  fields: ScanField[];
}

export const AUFTRAG_MODEL: ScanModel = {
  key: 'auftrag',
  label: 'Auftrag',
  icon: '📋',
  fields: [
    { key: 'auftragsnummer', label: 'Auftragsnummer' },
    { key: 'kunde', label: 'Kunde' },
    { key: 'liefertermin', label: 'Liefertermin' },
    { key: 'material', label: 'Material' },
    { key: 'stueckzahl', label: 'Stückzahl' },
  ],
};

// Lookup-Map für Rückwärtskompatibilität mit bestehenden IndexedDB-Ergebnissen
export const SCAN_MODELS: Record<string, ScanModel> = {
  auftrag: AUFTRAG_MODEL,
  werkstueck: {
    key: 'werkstueck',
    label: 'Werkstück',
    icon: '⚙️',
    fields: [
      { key: 'artikelnummer', label: 'Artikelnummer' },
      { key: 'bezeichnung', label: 'Bezeichnung' },
      { key: 'material', label: 'Material' },
      { key: 'abmessungen', label: 'Abmessungen' },
      { key: 'zeichnungsnummer', label: 'Zeichnungsnummer' },
    ],
  },
};

export interface OcrDetection {
  text: string;
  box: { x: number; y: number; w: number; h: number };
}

export interface ScanImage {
  id: string;
  blob: Blob;
  createdAt: number;
  thumbnailUrl?: string;
}

export interface ScanResult {
  id: string;
  imageId: string;
  modelKey: string;
  detections: OcrDetection[];
  assignments: Record<number, string>;
  createdAt: number;
}
