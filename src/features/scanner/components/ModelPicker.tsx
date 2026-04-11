import { Card, Badge } from '@/ui';
import { SCAN_MODELS } from '../models/scanModels';

interface ModelPickerProps {
  onSelect: (modelKey: string) => void;
  onCancel: () => void;
}

export function ModelPicker({ onSelect, onCancel }: ModelPickerProps) {
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 100,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 'var(--sp-lg)',
    }}>
      <div
        onClick={onCancel}
        style={{
          position: 'absolute', inset: 0,
          background: 'rgba(0,0,0,0.6)',
          backdropFilter: 'blur(4px)',
        }}
      />
      <div style={{
        position: 'relative', zIndex: 1,
        width: '100%', maxWidth: 360,
        display: 'flex', flexDirection: 'column', gap: 'var(--sp-md)',
      }}>
        <div style={{
          textAlign: 'center',
          color: 'var(--text-1)',
          fontWeight: 700,
          fontSize: '17px',
          marginBottom: 'var(--sp-xs)',
        }}>
          Was wird erstellt?
        </div>
        {Object.values(SCAN_MODELS).map(model => (
          <Card
            key={model.key}
            variant="elevated"
            onClick={() => onSelect(model.key)}
            style={{ cursor: 'pointer' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-md)' }}>
              <span style={{ fontSize: 32 }}>{model.icon}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: '16px', color: 'var(--text-1)' }}>
                  {model.label}
                </div>
                <div style={{
                  display: 'flex', flexWrap: 'wrap', gap: '4px',
                  marginTop: 'var(--sp-xs)',
                }}>
                  {model.fields.map(f => (
                    <Badge key={f.key} color="neutral">{f.label}</Badge>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
