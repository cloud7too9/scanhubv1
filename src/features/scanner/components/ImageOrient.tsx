import { useState } from 'react';
import { RotateCcw, RotateCw, Check } from 'lucide-react';
import { Button, IconButton } from '@/ui';

interface ImageOrientProps {
  imageUrl: string;
  onConfirm: (rotationDeg: number) => void;
  onBack: () => void;
}

export function ImageOrient({ imageUrl, onConfirm, onBack }: ImageOrientProps) {
  const [rotation, setRotation] = useState(0);

  const rotateLeft = () => setRotation(r => r - 45);
  const rotateRight = () => setRotation(r => r + 45);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-md)' }}>
      {/* Image container */}
      <div style={{
        position: 'relative',
        borderRadius: 'var(--radius-lg)',
        overflow: 'hidden',
        background: '#000',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 280,
      }}>
        <img
          src={imageUrl}
          alt="Ausrichtung"
          style={{
            maxWidth: '100%',
            maxHeight: '55vh',
            display: 'block',
            transform: `rotate(${rotation}deg)`,
            transition: 'transform 0.3s cubic-bezier(0.32, 0.72, 0, 1)',
          }}
        />
      </div>

      {/* Rotation controls */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 'var(--sp-xl)',
      }}>
        <IconButton
          onClick={rotateLeft}
          size={48}
          variant="surface"
          aria-label="45° nach links"
        >
          <RotateCcw size={22} />
        </IconButton>
        <span style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '13px',
          color: 'var(--text-3)',
          minWidth: 48,
          textAlign: 'center',
        }}>
          {((rotation % 360) + 360) % 360}°
        </span>
        <IconButton
          onClick={rotateRight}
          size={48}
          variant="surface"
          aria-label="45° nach rechts"
        >
          <RotateCw size={22} />
        </IconButton>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 'var(--sp-md)' }}>
        <Button variant="secondary" fullWidth onClick={onBack}>
          Zurück
        </Button>
        <Button variant="primary" fullWidth onClick={() => onConfirm(rotation)} icon={<Check size={16} />}>
          Weiter
        </Button>
      </div>
    </div>
  );
}

/**
 * Rotates a blob image by the given degrees and returns a new Blob.
 */
export function rotateImageBlob(blob: Blob, degrees: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    if (degrees % 360 === 0) {
      resolve(blob);
      return;
    }
    const img = new Image();
    img.onload = () => {
      const rad = (degrees * Math.PI) / 180;
      const sin = Math.abs(Math.sin(rad));
      const cos = Math.abs(Math.cos(rad));
      const w = Math.round(img.width * cos + img.height * sin);
      const h = Math.round(img.width * sin + img.height * cos);

      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d')!;
      ctx.translate(w / 2, h / 2);
      ctx.rotate(rad);
      ctx.drawImage(img, -img.width / 2, -img.height / 2);

      canvas.toBlob(b => {
        if (b) resolve(b);
        else reject(new Error('Canvas toBlob failed'));
      }, 'image/jpeg', 0.9);
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(blob);
  });
}
