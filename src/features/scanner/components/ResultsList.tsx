import { useState, useEffect } from 'react';
import { ClipboardList } from 'lucide-react';
import { Card, Badge, EmptyState } from '@/ui';
import { getAllResults } from '../db/scanDB';
import { SCAN_MODELS } from '../models/scanModels';
import type { ScanResult } from '../models/scanModels';

interface ResultsListProps {
  refreshKey: number;
}

export function ResultsList({ refreshKey }: ResultsListProps) {
  const [results, setResults] = useState<ScanResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const all = await getAllResults();
      all.sort((a, b) => b.createdAt - a.createdAt);
      setResults(all);
      setLoading(false);
    })();
  }, [refreshKey]);

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-sm)' }}>
        {[1, 2, 3].map(i => (
          <div key={i} style={{
            height: 72, borderRadius: 'var(--radius-md)',
            background: 'var(--surface-alt)',
            animation: 'pulse 1.5s infinite',
          }} />
        ))}
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <EmptyState
        icon={<ClipboardList size={40} />}
        title="Keine Ergebnisse"
        description="Erfasse Daten im Datenerfassung-Tab"
      />
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-sm)' }}>
      {results.map(result => {
        const model = SCAN_MODELS[result.modelKey];
        if (!model) return null;
        const filledCount = Object.values(result.assignments).filter(Boolean).length;
        const isExpanded = expanded === result.id;

        return (
          <Card
            key={result.id}
            onClick={() => setExpanded(isExpanded ? null : result.id)}
            style={{ cursor: 'pointer' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-md)' }}>
              <span style={{ fontSize: 24 }}>{model.icon}</span>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-sm)' }}>
                  <span style={{ fontWeight: 600, fontSize: '15px', color: 'var(--text-1)' }}>
                    {model.label}
                  </span>
                  <Badge color="neutral">
                    {filledCount}/{model.fields.length}
                  </Badge>
                </div>
                <div style={{
                  fontSize: '11px',
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--text-3)',
                  marginTop: '2px',
                }}>
                  {new Date(result.createdAt).toLocaleString('de-DE')}
                </div>
              </div>
              <span style={{
                fontSize: '18px',
                color: 'var(--text-3)',
                transform: isExpanded ? 'rotate(180deg)' : 'rotate(0)',
                transition: 'transform 0.2s ease',
              }}>
                ▾
              </span>
            </div>

            {isExpanded && (
              <div style={{
                marginTop: 'var(--sp-md)',
                paddingTop: 'var(--sp-md)',
                borderTop: '1px solid var(--border-subtle)',
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--sp-xs)',
              }}>
                {model.fields.map(field => {
                  const assignedIdx = Object.entries(result.assignments).find(
                    ([, val]) => val === field.key
                  );
                  const value = assignedIdx ? result.detections[parseInt(assignedIdx[0])]?.text : null;

                  return (
                    <div key={field.key} style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '6px 0',
                    }}>
                      <span style={{ fontSize: '13px', color: 'var(--text-3)' }}>
                        {field.label}
                      </span>
                      <span style={{
                        fontSize: '13px',
                        fontFamily: 'var(--font-mono)',
                        color: value ? 'var(--text-1)' : 'var(--text-3)',
                      }}>
                        {value || '—'}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        );
      })}
    </div>
  );
}
