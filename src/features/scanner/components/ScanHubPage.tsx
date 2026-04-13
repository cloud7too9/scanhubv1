import { useState, useCallback, useRef } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import { Button, Badge, Divider } from '@/ui';
import { ImportView } from './ImportView';
import { ImageGrid } from './ImageGrid';
import { ImageOrient, rotateImageBlob } from './ImageOrient';
import { OcrOverlay } from './OcrOverlay';
import { AssignmentSheet } from './AssignmentSheet';
import { ResultsList } from './ResultsList';
import { useOcr } from '../hooks/useOcr';
import { saveResult } from '../db/scanDB';
import { AUFTRAG_MODEL } from '../models/scanModels';
import type { ScanImage, ScanResult } from '../models/scanModels';

type Phase = 'idle' | 'orient' | 'processing' | 'overlay';

export function ScanHubPage() {
  const [refreshKey, setRefreshKey] = useState(0);
  const [phase, setPhase] = useState<Phase>('idle');
  const [selectedImage, setSelectedImage] = useState<ScanImage | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [rotatedUrl, setRotatedUrl] = useState<string | null>(null);
  const [assignments, setAssignments] = useState<Record<number, string>>({});
  const [activeDetection, setActiveDetection] = useState<number | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  const sectionRef = useRef<HTMLDivElement>(null);
  const { loading: ocrLoading, progress, detections, runOcr, reset: resetOcr } = useOcr();

  const refresh = () => setRefreshKey(k => k + 1);

  const handleImageSelect = (image: ScanImage) => {
    setSelectedImage(image);
    const url = URL.createObjectURL(image.blob);
    setImageUrl(url);
    setPhase('orient');
    sectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleOrientConfirm = async (rotationDeg: number) => {
    if (!selectedImage) return;
    setPhase('processing');
    const rotatedBlob = await rotateImageBlob(selectedImage.blob, rotationDeg);
    const rUrl = URL.createObjectURL(rotatedBlob);
    setRotatedUrl(rUrl);
    await runOcr(rotatedBlob);
    setPhase('overlay');
  };

  const handleDetectionClick = (index: number) => {
    setActiveDetection(index);
    setSheetOpen(true);
  };

  const handleAssign = (fieldKey: string | null) => {
    setAssignments(prev => {
      const next = { ...prev };
      if (fieldKey === null) {
        if (activeDetection !== null) delete next[activeDetection];
      } else {
        Object.keys(next).forEach(k => {
          if (next[parseInt(k)] === fieldKey) delete next[parseInt(k)];
        });
        if (activeDetection !== null) next[activeDetection] = fieldKey;
      }
      return next;
    });
    setSheetOpen(false);
    setActiveDetection(null);
  };

  const handleFinish = async () => {
    if (!selectedImage) return;
    const result: ScanResult = {
      id: crypto.randomUUID(),
      imageId: selectedImage.id,
      modelKey: 'auftrag',
      detections,
      assignments,
      createdAt: Date.now(),
    };
    await saveResult(result);
    refresh();
    resetToIdle();
  };

  const resetToIdle = useCallback(() => {
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    if (rotatedUrl) URL.revokeObjectURL(rotatedUrl);
    setPhase('idle');
    setSelectedImage(null);
    setImageUrl(null);
    setRotatedUrl(null);
    setAssignments({});
    setActiveDetection(null);
    setSheetOpen(false);
    resetOcr();
  }, [imageUrl, rotatedUrl, resetOcr]);

  // ─── Render: Datenerfassung section content ───
  const renderWorkflow = () => {
    if (phase === 'orient' && imageUrl) {
      return (
        <ImageOrient
          imageUrl={imageUrl}
          onConfirm={handleOrientConfirm}
          onBack={resetToIdle}
        />
      );
    }

    if (phase === 'processing' || ocrLoading) {
      return (
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          justifyContent: 'center', padding: '48px 24px', gap: '16px',
        }}>
          <div style={{
            width: 32, height: 32,
            border: '3px solid var(--border)',
            borderTopColor: 'var(--accent)',
            borderRadius: '50%',
            animation: 'spin 0.8s linear infinite',
          }} />
          <span style={{ fontSize: '14px', color: 'var(--text-3)' }}>
            OCR läuft… {progress > 0 ? `${progress}%` : ''}
          </span>
          {progress > 0 && (
            <div style={{
              width: '200px', height: '4px',
              background: 'var(--surface-alt)',
              borderRadius: '2px', overflow: 'hidden',
            }}>
              <div style={{
                width: `${progress}%`, height: '100%',
                background: 'var(--accent)',
                transition: 'width 0.3s ease',
              }} />
            </div>
          )}
        </div>
      );
    }

    if (phase === 'overlay') {
      const filledCount = Object.values(assignments).filter(Boolean).length;
      const displayUrl = rotatedUrl || imageUrl;

      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-md)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <button
              onClick={resetToIdle}
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                background: 'none', border: 'none',
                color: 'var(--accent)', fontFamily: 'var(--font-sans)',
                fontSize: '14px', cursor: 'pointer', padding: 0, minHeight: 44,
              }}
            >
              <ArrowLeft size={16} /> Zurück
            </button>
            <Badge>
              {AUFTRAG_MODEL.icon} {AUFTRAG_MODEL.label} · {filledCount}/{AUFTRAG_MODEL.fields.length}
            </Badge>
          </div>

          {displayUrl && (
            <OcrOverlay
              imageUrl={displayUrl}
              detections={detections}
              assignments={assignments}
              activeIndex={activeDetection}
              onDetectionClick={handleDetectionClick}
            />
          )}

          <div style={{ fontSize: '13px', color: 'var(--text-3)' }}>
            {detections.length} Erkennungen · {filledCount} zugeordnet
          </div>

          <div style={{ display: 'flex', gap: 'var(--sp-md)' }}>
            <Button variant="secondary" fullWidth onClick={resetToIdle}>
              Neues Bild
            </Button>
            <Button variant="primary" fullWidth onClick={handleFinish} icon={<Check size={16} />}>
              Fertig
            </Button>
          </div>

          <AssignmentSheet
            open={sheetOpen}
            onClose={() => { setSheetOpen(false); setActiveDetection(null); }}
            detection={activeDetection !== null ? detections[activeDetection] ?? null : null}
            fields={AUFTRAG_MODEL.fields}
            assignments={assignments}
            onAssign={handleAssign}
          />
        </div>
      );
    }

    // Phase: idle
    return <ImageGrid refreshKey={refreshKey} onSelect={handleImageSelect} />;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-2xl)' }}>
      {/* Sektion 1: Bild aufnehmen */}
      <section>
        <h2 style={{
          fontSize: '15px', fontWeight: 600, color: 'var(--text-2)',
          marginBottom: 'var(--sp-md)', textTransform: 'uppercase',
          letterSpacing: '0.05em',
        }}>
          Bild aufnehmen
        </h2>
        <ImportView onImageSaved={() => refresh()} />
      </section>

      <Divider />

      {/* Sektion 2: Datenerfassung */}
      <section ref={sectionRef}>
        <h2 style={{
          fontSize: '15px', fontWeight: 600, color: 'var(--text-2)',
          marginBottom: 'var(--sp-md)', textTransform: 'uppercase',
          letterSpacing: '0.05em',
        }}>
          Datenerfassung
        </h2>
        {renderWorkflow()}
      </section>

      <Divider />

      {/* Sektion 3: Ergebnisse */}
      <section>
        <h2 style={{
          fontSize: '15px', fontWeight: 600, color: 'var(--text-2)',
          marginBottom: 'var(--sp-md)', textTransform: 'uppercase',
          letterSpacing: '0.05em',
        }}>
          Ergebnisse
        </h2>
        <ResultsList refreshKey={refreshKey} />
      </section>
    </div>
  );
}
