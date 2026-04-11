import { useRef, useState, useEffect, useCallback } from 'react';
import { Camera, Image, FolderOpen, X, Aperture } from 'lucide-react';
import { Button } from '@/ui';
import { saveImage } from '../db/scanDB';
import type { ScanImage } from '../models/scanModels';

interface ImportViewProps {
  onImageSaved: (image: ScanImage) => void;
}

export function ImportView({ onImageSaved }: ImportViewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [saving, setSaving] = useState(false);

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(t => t.stop());
      setStream(null);
    }
    setCameraActive(false);
  }, [stream]);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream, cameraActive]);

  useEffect(() => () => {
    if (stream) stream.getTracks().forEach(t => t.stop());
  }, [stream]);

  const startCamera = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } },
      });
      setStream(s);
      setCameraActive(true);
    } catch {
      alert('Kamera nicht verfügbar');
    }
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const v = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = v.videoWidth;
    canvas.height = v.videoHeight;
    canvas.getContext('2d')!.drawImage(v, 0, 0);
    canvas.toBlob(async (blob) => {
      if (!blob) return;
      stopCamera();
      await persistImage(blob);
    }, 'image/jpeg', 0.9);
  };

  const handleFileInput = (accept: string) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept;
    input.multiple = true;
    input.onchange = async (e) => {
      const files = (e.target as HTMLInputElement).files;
      if (!files) return;
      for (const file of Array.from(files)) {
        await persistImage(file);
      }
    };
    input.click();
  };

  const persistImage = async (blob: Blob) => {
    setSaving(true);
    const id = crypto.randomUUID();
    const image: ScanImage = { id, blob, createdAt: Date.now() };
    await saveImage(image);
    onImageSaved(image);
    setSaving(false);
  };

  if (cameraActive) {
    return (
      <div style={{ position: 'relative', background: '#000', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          style={{ width: '100%', display: 'block', maxHeight: '65vh', objectFit: 'cover' }}
        />
        <div style={{
          position: 'absolute', bottom: 0, left: 0, right: 0,
          padding: 'var(--sp-lg)',
          display: 'flex', gap: 'var(--sp-md)',
          background: 'linear-gradient(transparent, rgba(0,0,0,0.85))',
        }}>
          <Button variant="secondary" fullWidth onClick={stopCamera} icon={<X size={18} />}>
            Abbrechen
          </Button>
          <Button variant="primary" fullWidth onClick={capturePhoto} icon={<Aperture size={18} />} style={{ flex: 2 }}>
            Auslösen
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-md)' }}>
      <Button variant="primary" fullWidth onClick={startCamera} icon={<Camera size={18} />} loading={saving}>
        Kamera
      </Button>
      <Button variant="secondary" fullWidth onClick={() => handleFileInput('image/*')} icon={<Image size={18} />}>
        Galerie
      </Button>
      <Button variant="secondary" fullWidth onClick={() => handleFileInput('image/*,.pdf')} icon={<FolderOpen size={18} />}>
        Dateien
      </Button>
    </div>
  );
}
