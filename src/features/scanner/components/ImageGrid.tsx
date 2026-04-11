import { useState, useEffect } from 'react';
import { ImageOff, Trash2 } from 'lucide-react';
import { EmptyState } from '@/ui';
import { getAllImages, deleteImage } from '../db/scanDB';
import type { ScanImage } from '../models/scanModels';

interface ImageGridProps {
  refreshKey: number;
  onSelect: (image: ScanImage) => void;
}

export function ImageGrid({ refreshKey, onSelect }: ImageGridProps) {
  const [images, setImages] = useState<ScanImage[]>([]);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      const all = await getAllImages();
      if (cancelled) return;
      // Sort newest first
      all.sort((a, b) => b.createdAt - a.createdAt);
      setImages(all);
      // Create object URLs
      const newUrls: Record<string, string> = {};
      for (const img of all) {
        newUrls[img.id] = URL.createObjectURL(img.blob);
      }
      // Revoke old
      Object.values(urls).forEach(u => URL.revokeObjectURL(u));
      setUrls(newUrls);
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [refreshKey]);

  // Cleanup on unmount
  useEffect(() => () => {
    Object.values(urls).forEach(u => URL.revokeObjectURL(u));
  }, []);

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    await deleteImage(id);
    if (urls[id]) URL.revokeObjectURL(urls[id]);
    setImages(prev => prev.filter(i => i.id !== id));
    setUrls(prev => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  if (loading) {
    return (
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
        gap: 'var(--sp-sm)',
      }}>
        {[1, 2, 3].map(i => (
          <div key={i} style={{
            aspectRatio: '1', borderRadius: 'var(--radius-md)',
            background: 'var(--surface-alt)',
            animation: 'pulse 1.5s infinite',
          }} />
        ))}
      </div>
    );
  }

  if (images.length === 0) {
    return (
      <EmptyState
        icon={<ImageOff size={40} />}
        title="Keine Bilder"
        description="Importiere Bilder im Import-Tab"
      />
    );
  }

  return (
    <div style={{
      display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
      gap: 'var(--sp-sm)',
    }}>
      {images.map(img => (
        <div
          key={img.id}
          onClick={() => onSelect(img)}
          style={{
            position: 'relative',
            aspectRatio: '1',
            borderRadius: 'var(--radius-md)',
            overflow: 'hidden',
            cursor: 'pointer',
            border: '1px solid var(--border-subtle)',
            transition: 'all 0.15s ease',
          }}
        >
          <img
            src={urls[img.id]}
            alt="Scan"
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
          <button
            onClick={(e) => handleDelete(e, img.id)}
            style={{
              position: 'absolute', top: 6, right: 6,
              width: 28, height: 28,
              borderRadius: '50%',
              background: 'rgba(0,0,0,0.6)',
              border: 'none',
              color: 'var(--error)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer',
              backdropFilter: 'blur(4px)',
            }}
          >
            <Trash2 size={14} />
          </button>
          <div style={{
            position: 'absolute', bottom: 0, left: 0, right: 0,
            padding: '4px 8px',
            background: 'linear-gradient(transparent, rgba(0,0,0,0.7))',
            fontSize: '10px',
            fontFamily: 'var(--font-mono)',
            color: 'var(--text-3)',
          }}>
            {new Date(img.createdAt).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
          </div>
        </div>
      ))}
    </div>
  );
}
