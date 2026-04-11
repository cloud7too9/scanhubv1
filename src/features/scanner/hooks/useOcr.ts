import { useState, useCallback } from 'react';
import Tesseract from 'tesseract.js';
import type { OcrDetection } from '../models/scanModels';

export function useOcr() {
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [detections, setDetections] = useState<OcrDetection[]>([]);

  const runOcr = useCallback(async (imageBlob: Blob): Promise<OcrDetection[]> => {
    setLoading(true);
    setProgress(0);

    try {
      const imageUrl = URL.createObjectURL(imageBlob);

      // Get image dimensions for relative bounding boxes
      const imgDims = await new Promise<{ w: number; h: number }>((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight });
        img.onerror = reject;
        img.src = imageUrl;
      });

      // Create worker with logger for progress
      const worker = await Tesseract.createWorker('deu+eng', undefined, {
        logger: (m) => {
          if (m.status === 'recognizing text') {
            setProgress(Math.round(m.progress * 100));
          }
        },
      });

      // Recognize with blocks output enabled
      const result = await worker.recognize(imageUrl, {}, { blocks: true, text: true });

      await worker.terminate();
      URL.revokeObjectURL(imageUrl);

      // Extract lines from blocks → paragraphs → lines
      const results: OcrDetection[] = [];
      const blocks = result.data.blocks;

      if (blocks && blocks.length > 0) {
        for (const block of blocks) {
          if (!block.paragraphs) continue;
          for (const paragraph of block.paragraphs) {
            if (!paragraph.lines) continue;
            for (const line of paragraph.lines) {
              const text = line.text.trim();
              if (!text || text.length < 2) continue;

              const { x0, y0, x1, y1 } = line.bbox;
              results.push({
                text,
                box: {
                  x: x0 / imgDims.w,
                  y: y0 / imgDims.h,
                  w: (x1 - x0) / imgDims.w,
                  h: (y1 - y0) / imgDims.h,
                },
              });
            }
          }
        }
      }

      // Fallback: if blocks parsing yielded nothing but text exists, use full text
      if (results.length === 0 && result.data.text && result.data.text.trim().length > 0) {
        const lines = result.data.text.trim().split('\n').filter(l => l.trim().length >= 2);
        // Without bounding boxes, place them stacked
        lines.forEach((line, i) => {
          results.push({
            text: line.trim(),
            box: {
              x: 0.05,
              y: 0.05 + i * 0.06,
              w: 0.9,
              h: 0.045,
            },
          });
        });
      }

      setDetections(results);
      setLoading(false);
      setProgress(0);
      return results;
    } catch (err) {
      console.error('OCR failed:', err);
      setLoading(false);
      setProgress(0);
      return [];
    }
  }, []);

  const reset = useCallback(() => {
    setDetections([]);
    setLoading(false);
    setProgress(0);
  }, []);

  return { loading, progress, detections, runOcr, reset };
}
