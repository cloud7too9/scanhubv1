import { useState, useCallback } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import { Button, Badge } from '@/ui';
import { ImageGrid } from './ImageGrid';
import { ModelPicker } from './ModelPicker';
import { ImageOrient, rotateImageBlob } from './ImageOrient';
import { OcrOverlay } from './OcrOverlay';
import { AssignmentSheet } from './AssignmentSheet';
import { useOcr } from '../hooks/useOcr';
import { saveResult } from '../db/scanDB';
import { SCAN_MODELS } from '../models/scanModels';
import type { ScanImage, ScanResult } from '../models/scanModels';

interface DatenerfassungViewProps {
  refreshKey: number;
  onResultSaved: () => void;
}

type Phase = 'grid' | 'pickModel' | 'orient' | 'processing' | 'overlay';

export function DatenerfassungView({ refreshKey, onResultSaved }: DatenerfassungViewProps) {
  const [phase, setPhase] = useState<Phase>('grid');
  const [selectedImage, setSelectedImage] = useState<ScanImage | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [rotatedUrl, setRotatedUrl] = useState<string | null>(null);
  const [modelKey, setModelKey] = useState<string | null>(null);
  const [assignments, setAssignments] = useState<Record<number, string>>({});
  const [activeDetection, setActiveDetection] = useState<number | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  const { loading: ocrLoading, progress, detections, runOcr, reset: resetOcr } = useOcr();

  const handleImageSelect = (image: ScanImage) => {
    setSelectedImage(image);
    const url = URL.createObjectURL(image.blob);
    setImageUrl(url);
    setPhase('pickModel');
  };

  const handleModelSelect = (key: string) => {
    setModelKey(key);
    setPhase('orient');
  };

  const handleOrientConfirm = async (rotationDeg: number) => {
    if (!selectedImage) return;
    setPhase('processing');

    // Rotate image if needed
    const rotatedBlob = await rotateImageBlob(selectedImage.blob, rotationDeg);
    const rUrl = URL.createObjectURL(rotatedBlob);
    setRotatedUrl(rUrl);

    // Run OCR on rotated image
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
    if (!selectedImage || !modelKey) return;
    const result: ScanResult = {
      id: crypto.randomUUID(),
      imageId: selectedImage.id,
      modelKey,
      detections,
      assignments,
      createdAt: Date.now(),
    };
    await saveResult(result);
    onResultSaved();
    resetToGrid();
  };

  const resetToGrid = useCallback(() => {
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    if (rotatedUrl) URL.revokeObjectURL(rotatedUrl);
    setPhase('grid');
    setSelectedImage(null);
    setImageUrl(null);
    setRotatedUrl(null);
    setModelKey(null);
    setAssignments({});
    setActiveDetection(null);
    setSheetOpen(false);
    resetOcr();
  }, [imageUrl, rotatedUrl, resetOcr]);

  // ─── Grid ───
  if (phase === 'grid') {
    return <ImageGrid refreshKey={refreshKey} onSelect={handleImageSelect} />;
  }

  // ─── Model Picker ───
  if (phase === 'pickModel') {
    return (
      <>
        <ImageGrid refreshKey={refreshKey} onSelect={handleImageSelect} />
        <ModelPicker onSelect={handleModelSelect} onCancel={resetToGrid} />
      </>
    );
  }

  // ─── Orient ───
  if (phase === 'orient' && imageUrl) {
    return (
      <ImageOrient
        imageUrl={imageUrl}
        onConfirm={handleOrientConfirm}
        onBack={() => setPhase('grid')}
      />
    );
  }

  // ─── Processing ───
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

  // ─── Overlay ───
  const model = modelKey ? SCAN_MODELS[modelKey] : null;
  const filledCount = Object.values(assignments).filter(Boolean).length;
  const displayUrl = rotatedUrl || imageUrl;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-md)' }}>
      {/* Top bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <button
          onClick={resetToGrid}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            background: 'none', border: 'none',
            color: 'var(--accent)', fontFamily: 'var(--font-sans)',
            fontSize: '14px', cursor: 'pointer', padding: 0, minHeight: 44,
          }}
        >
          <ArrowLeft size={16} /> Zurück
        </button>
        {model && (
          <Badge>
            {model.icon} {model.label} · {filledCount}/{model.fields.length}
          </Badge>
        )}
      </div>

      {/* OCR Overlay */}
      {displayUrl && (
        <OcrOverlay
          imageUrl={displayUrl}
          detections={detections}
          assignments={assignments}
          activeIndex={activeDetection}
          onDetectionClick={handleDetectionClick}
        />
      )}

      {/* Info */}
      <div style={{
        fontSize: '13px', color: 'var(--text-3)',
      }}>
        {detections.length} Erkennungen · {filledCount} zugeordnet
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 'var(--sp-md)' }}>
        <Button variant="secondary" fullWidth onClick={resetToGrid}>
          Neues Bild
        </Button>
        <Button variant="primary" fullWidth onClick={handleFinish} icon={<Check size={16} />}>
          Fertig
        </Button>
      </div>

      {/* Assignment Sheet */}
      {model && (
        <AssignmentSheet
          open={sheetOpen}
          onClose={() => { setSheetOpen(false); setActiveDetection(null); }}
          detection={activeDetection !== null ? detections[activeDetection] ?? null : null}
          fields={model.fields}
          assignments={assignments}
          onAssign={handleAssign}
        />
      )}
    </div>
  );
}
