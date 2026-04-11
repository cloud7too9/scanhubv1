import { useRef, useState, useEffect } from 'react';
import type { OcrDetection } from '../models/scanModels';

interface OcrOverlayProps {
  imageUrl: string;
  detections: OcrDetection[];
  assignments: Record<number, string>;
  activeIndex: number | null;
  onDetectionClick: (index: number) => void;
}

export function OcrOverlay({ imageUrl, detections, assignments, activeIndex, onDetectionClick }: OcrOverlayProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const img = new window.Image();
    img.onload = () => {
      if (containerRef.current) {
        const cw = containerRef.current.clientWidth;
        const scale = cw / img.naturalWidth;
        setSize({ w: cw, h: img.naturalHeight * scale });
      }
    };
    img.src = imageUrl;
  }, [imageUrl]);

  return (
    <div ref={containerRef} style={{ position: 'relative', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
      <img
        src={imageUrl}
        alt="Scan"
        style={{ width: '100%', display: 'block', filter: 'brightness(0.85)' }}
      />
      {size.w > 0 && detections.map((d, i) => {
        const assigned = assignments[i];
        const isActive = activeIndex === i;
        const color = assigned ? 'var(--success)' : 'var(--accent)';

        return (
          <div
            key={i}
            onClick={() => onDetectionClick(i)}
            style={{
              position: 'absolute',
              left: d.box.x * size.w,
              top: d.box.y * size.h,
              width: d.box.w * size.w,
              height: d.box.h * size.h,
              border: `2px solid ${color}`,
              borderRadius: '4px',
              background: isActive
                ? 'rgba(0,229,255,0.2)'
                : assigned
                  ? 'rgba(11,232,129,0.08)'
                  : 'rgba(0,229,255,0.06)',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: isActive ? `0 0 12px rgba(0,229,255,0.3)` : 'none',
            }}
          >
            <span style={{
              position: 'absolute',
              top: -18,
              left: -2,
              fontSize: '9px',
              fontFamily: 'var(--font-mono)',
              fontWeight: 700,
              background: color,
              color: 'var(--bg)',
              padding: '1px 6px',
              borderRadius: '3px',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              maxWidth: d.box.w * size.w,
            }}>
              {assigned || d.text}
            </span>
          </div>
        );
      })}
    </div>
  );
}
