import { useState } from 'react';
import { ResultsList } from '../features/scanner/components/ResultsList';

export function UebersichtScreen() {
  const [refreshKey] = useState(0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-lg)' }}>
      <div>
        <h1 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-1)', margin: 0 }}>
          Übersicht
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--text-3)', margin: 0, marginTop: 'var(--sp-xs)' }}>
          Erstellte Aufträge & Werkstücke
        </p>
      </div>

      <ResultsList refreshKey={refreshKey} />
    </div>
  );
}
