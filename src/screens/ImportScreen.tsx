import { useState } from 'react';
import { Badge } from '@/ui';
import { ImportView } from '../features/scanner/components/ImportView';

export function ImportScreen() {
  const [count, setCount] = useState(0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-lg)' }}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-sm)', marginBottom: 'var(--sp-xs)' }}>
          <h1 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-1)', margin: 0 }}>
            Import
          </h1>
          {count > 0 && (
            <Badge>+{count} diese Session</Badge>
          )}
        </div>
        <p style={{ fontSize: '14px', color: 'var(--text-3)', margin: 0 }}>
          Bilder aufnehmen oder auswählen
        </p>
      </div>

      <ImportView onImageSaved={() => setCount(c => c + 1)} />
    </div>
  );
}
