import { useEffect, useState } from 'react';

const LOGO_PATH = '/assets/aistudio/IMG_bcc72768-647f-4d84-a530-3e9e3ca28bcf_ceb21927.webp';

let cachedCleanDataUrl: string | null = null;
let processingPromise: Promise<string> | null = null;

function processLogoTransparency(): Promise<string> {
  if (cachedCleanDataUrl) return Promise.resolve(cachedCleanDataUrl);
  if (processingPromise) return processingPromise;

  processingPromise = new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(LOGO_PATH);
          return;
        }
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, w, h);
        const data = imageData.data;

        const isNeutralBg = (idx: number) => {
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          const max = Math.max(r, g, b);
          const min = Math.min(r, g, b);
          // Checkerboard light-gray / white pixels have low saturation & high brightness
          return max - min < 22 && min > 175;
        };

        const visited = new Uint8Array(w * h);
        const queue = new Int32Array(w * h);
        let head = 0;
        let tail = 0;

        const enqueue = (x: number, y: number) => {
          if (x < 0 || y < 0 || x >= w || y >= h) return;
          const p = y * w + x;
          if (visited[p]) return;
          if (!isNeutralBg(p * 4)) return;
          visited[p] = 1;
          queue[tail++] = p;
        };

        // Seed flood fill from all 4 outer edges so inner white shield elements stay intact
        for (let x = 0; x < w; x++) {
          enqueue(x, 0);
          enqueue(x, h - 1);
        }
        for (let y = 0; y < h; y++) {
          enqueue(0, y);
          enqueue(w - 1, y);
        }

        while (head < tail) {
          const p = queue[head++];
          const px = p % w;
          const py = (p - px) / w;
          data[p * 4 + 3] = 0;

          enqueue(px + 1, py);
          enqueue(px - 1, py);
          enqueue(px, py + 1);
          enqueue(px, py - 1);
        }

        // Soft anti-alias pass on direct neighbors of cleared pixels
        for (let p = 0; p < w * h; p++) {
          if (visited[p]) continue;
          const x = p % w;
          const y = (p - x) / w;
          const hasClearedNeighbor =
            (x > 0 && visited[p - 1]) ||
            (x < w - 1 && visited[p + 1]) ||
            (y > 0 && visited[p - w]) ||
            (y < h - 1 && visited[p + w]);
          if (hasClearedNeighbor && isNeutralBg(p * 4)) {
            data[p * 4 + 3] = 0;
          }
        }

        ctx.putImageData(imageData, 0, 0);
        cachedCleanDataUrl = canvas.toDataURL('image/png');
        resolve(cachedCleanDataUrl);
      } catch {
        resolve(LOGO_PATH);
      }
    };
    img.onerror = () => resolve(LOGO_PATH);
    img.src = LOGO_PATH;
  });

  return processingPromise;
}

interface SidoarjoEmblemProps {
  className?: string;
  alt?: string;
}

export function SidoarjoEmblem({
  className = 'w-8 h-8',
  alt = 'Lambang Kabupaten Sidoarjo',
}: SidoarjoEmblemProps) {
  const [src, setSrc] = useState<string>(cachedCleanDataUrl || LOGO_PATH);

  useEffect(() => {
    let active = true;
    processLogoTransparency().then((cleanUrl) => {
      if (active) setSrc(cleanUrl);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      className={`object-contain select-none ${className}`}
    />
  );
}
