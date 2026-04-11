import { useState } from 'react';
import { DatenerfassungView } from '../features/scanner/components/DatenerfassungView';

export function DatenerfassungScreen() {
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-lg)' }}>
      <div>
        <h1 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-1)', margin: 0 }}>
          Datenerfassung
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--text-3)', margin: 0, marginTop: 'var(--sp-xs)' }}>
          Bild wählen → Modell wählen → Felder zuordnen
        </p>
      </div>

      <DatenerfassungView
        refreshKey={refreshKey}
        onResultSaved={() => setRefreshKey(k => k + 1)}
      />
    </div>
  );
}
