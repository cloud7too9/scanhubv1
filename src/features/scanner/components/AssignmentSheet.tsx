import { Sheet, ListItem, Badge } from '@/ui';
import type { OcrDetection, ScanField } from '../models/scanModels';

interface AssignmentSheetProps {
  open: boolean;
  onClose: () => void;
  detection: OcrDetection | null;
  fields: ScanField[];
  assignments: Record<number, string>;
  onAssign: (fieldKey: string | null) => void;
}

export function AssignmentSheet({ open, onClose, detection, fields, assignments, onAssign }: AssignmentSheetProps) {
  if (!detection) return null;

  const takenFields = new Set(Object.values(assignments));

  return (
    <Sheet open={open} onClose={onClose} title="Feld zuordnen" side="bottom">
      <div style={{ padding: 'var(--sp-md)' }}>
        {/* Detected text preview */}
        <div style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '14px',
          color: 'var(--accent)',
          background: 'var(--accent-muted)',
          padding: 'var(--sp-sm) var(--sp-md)',
          borderRadius: 'var(--radius-md)',
          marginBottom: 'var(--sp-lg)',
          wordBreak: 'break-all',
        }}>
          „{detection.text}"
        </div>

        <div style={{
          fontSize: '13px',
          color: 'var(--text-3)',
          marginBottom: 'var(--sp-sm)',
        }}>
          Welchem Feld zuordnen?
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-xs)' }}>
          {fields.map(f => {
            const taken = takenFields.has(f.key);
            return (
              <ListItem
                key={f.key}
                title={f.label}
                onClick={taken ? undefined : () => onAssign(f.key)}
                trailing={taken ? <Badge color="success">✓ vergeben</Badge> : undefined}
                showArrow={!taken}
              />
            );
          })}
        </div>

        <div style={{ marginTop: 'var(--sp-md)' }}>
          <button
            onClick={() => onAssign(null)}
            style={{
              width: '100%',
              minHeight: '44px',
              borderRadius: 'var(--radius-md)',
              border: 'none',
              background: 'color-mix(in srgb, var(--error) 12%, transparent)',
              color: 'var(--error)',
              fontFamily: 'var(--font-sans)',
              fontWeight: 600,
              fontSize: '14px',
              cursor: 'pointer',
            }}
          >
            Zuordnung entfernen
          </button>
        </div>
      </div>
    </Sheet>
  );
}
