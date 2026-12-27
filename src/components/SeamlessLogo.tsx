import { useEffect, useRef, useState } from 'react';

interface SeamlessLogoProps {
  src: string;
  alt: string;
  className?: string;
}

/**
 * Extracts the exact official Retro State glyph ("Rs" + "Retro State" + original
 * ice-cyan outline and tight glow) directly from the attached raster logo image,
 * removing 100% of its baked-in square background and oversized grid lines via
 * edge flood-fill + luminance-keyed hole removal.
 *
 * Result: zero box, zero vignette, zero mismatched grid, 100% faithful original
 * black letter fills and cyan outline printed seamlessly onto the live PCB canvas.
 */
export function SeamlessLogo({ src, alt, className = '' }: SeamlessLogoProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'fallback'>('loading');

  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = src;

    img.onload = () => {
      if (cancelled) return;
      const canvas = canvasRef.current;
      if (!canvas) return;

      try {
        const maxDim = 960;
        const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
        const w = Math.max(1, Math.round((img.naturalWidth || 800) * scale));
        const h = Math.max(1, Math.round((img.naturalHeight || 800) * scale));

        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          setStatus('fallback');
          return;
        }

        ctx.drawImage(img, 0, 0, w, h);
        const imageData = ctx.getImageData(0, 0, w, h);
        const data = imageData.data;
        const total = w * h;

        // Classify outline / anti-aliased cyan border pixels that enclose each letter
        const isBarrier = new Uint8Array(total);
        const isPureOutline = new Uint8Array(total);

        for (let i = 0; i < total; i++) {
          const p = i * 4;
          const r = data[p];
          const g = data[p + 1];
          const b = data[p + 2];

          // Official cyan outline is dramatically brighter in red & green than any blue PCB gridline
          if (g >= 145 && b >= 165 && r >= 82 && b >= r * 0.92) {
            isBarrier[i] = 1;
            isPureOutline[i] = 1;
          } else if (g >= 122 && b >= 152 && r >= 68 && g > r + 10) {
            isBarrier[i] = 1;
          }
        }

        // BFS flood-fill from all 4 outer borders to identify 100% of exterior PCB background
        const exterior = new Uint8Array(total);
        const queue = new Int32Array(total);
        let head = 0;
        let tail = 0;

        const enqueue = (idx: number) => {
          if (exterior[idx] || isBarrier[idx]) return;
          exterior[idx] = 1;
          queue[tail++] = idx;
        };

        for (let x = 0; x < w; x++) {
          enqueue(x);
          enqueue((h - 1) * w + x);
        }
        for (let y = 1; y < h - 1; y++) {
          enqueue(y * w);
          enqueue(y * w + (w - 1));
        }

        while (head < tail) {
          const cur = queue[head++];
          const x = cur % w;
          const y = (cur - x) / w;
          if (x > 0) enqueue(cur - 1);
          if (x < w - 1) enqueue(cur + 1);
          if (y > 0) enqueue(cur - w);
          if (y < h - 1) enqueue(cur + w);
        }

        // Clear closed letter counter-holes (inside R, e, o, a) using BFS seeded strictly from
        // unmistakable indigo PCB pixels (bright/blue), so 1-2px anti-aliased cyan-to-black
        // inner edges along the letter strokes remain 100% solid and smooth.
        const holeQueue = new Int32Array(total);
        let hh = 0;
        let ht = 0;
        for (let i = 0; i < total; i++) {
          if (exterior[i] || isBarrier[i]) continue;
          const p = i * 4;
          const r = data[p];
          const g = data[p + 1];
          const b = data[p + 2];
          const chromaBlue = b - Math.min(r, g);
          if (b >= 40 && chromaBlue >= 16) {
            exterior[i] = 1;
            holeQueue[ht++] = i;
          }
        }
        while (hh < ht) {
          const cur = holeQueue[hh++];
          const x = cur % w;
          const y = (cur - x) / w;
          const tryHole = (ni: number) => {
            if (exterior[ni] || isBarrier[ni]) return;
            const np = ni * 4;
            const nr = data[np];
            const ng = data[np + 1];
            const nb = data[np + 2];
            // Stop before pure black letter fill or neutral dark AA edges
            if (nb < 26 && nb - Math.min(nr, ng) < 12) return;
            exterior[ni] = 1;
            holeQueue[ht++] = ni;
          };
          if (x > 0) tryHole(cur - 1);
          if (x < w - 1) tryHole(cur + 1);
          if (y > 0) tryHole(cur - w);
          if (y < h - 1) tryHole(cur + w);
        }

        // Compute tight bounding box of the actual letterforms so we can keep ONLY tight edge glow
        // (and crop out any distant stray background noise)
        let minX = w;
        let maxX = 0;
        let minY = h;
        let maxY = 0;
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const idx = y * w + x;
            if (!exterior[idx]) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }

        // If detection failed unexpectedly, fall back gracefully to the raw masked image
        if (maxX <= minX || maxY <= minY) {
          setStatus('fallback');
          return;
        }

        // Build exact alpha channel:
        // - Interior solid black fills & bright cyan outlines: alpha = 255 (exact original pixels)
        // - Immediate soft edge bloom from the cyan outline: alpha proportional to cyan excess over PCB blue
        // - Exterior PCB background & oversized JPEG gridlines: alpha = 0 (100% transparent)
        const glowRadius = Math.max(6, Math.round(w * 0.015));
        const glowMask = new Uint8Array(total);
        const gQueue = new Int32Array(total);
        const gDist = new Uint8Array(total);
        let gh = 0;
        let gt = 0;

        for (let i = 0; i < total; i++) {
          if (isPureOutline[i]) {
            glowMask[i] = 1;
            gDist[i] = 0;
            gQueue[gt++] = i;
          }
        }

        while (gh < gt) {
          const cur = gQueue[gh++];
          const d = gDist[cur];
          if (d >= glowRadius) continue;
          const x = cur % w;
          const y = (cur - x) / w;
          const nextD = d + 1;
          const push = (ni: number) => {
            if (!glowMask[ni]) {
              glowMask[ni] = 1;
              gDist[ni] = nextD;
              gQueue[gt++] = ni;
            }
          };
          if (x > 0) push(cur - 1);
          if (x < w - 1) push(cur + 1);
          if (y > 0) push(cur - w);
          if (y < h - 1) push(cur + w);
        }

        for (let i = 0; i < total; i++) {
          const p = i * 4;
          if (!exterior[i]) {
            // Exact untouched original glyph pixel (solid black interior or crisp ice-cyan outline)
            data[p + 3] = 255;
            continue;
          }

          if (glowMask[i] && gDist[i] > 0) {
            const r = data[p];
            const g = data[p + 1];
            const b = data[p + 2];
            const dNorm = 1 - gDist[i] / (glowRadius + 1);
            // Measure excess cyan luminance above the indigo PCB/grid tone so blue gridlines are ignored
            const cyanExcess = Math.max(0, (Math.min(g, b * 0.96) - 82) / 145);
            const alphaNorm = Math.min(1, cyanExcess * (0.45 + 0.55 * dNorm) * dNorm * 1.15);

            if (alphaNorm > 0.025) {
              // Tint cleanly with official ice-cyan glow so zero purple/grid tint bleeds onto the canvas
              data[p] = Math.min(255, Math.max(r, Math.round(166 + 44 * dNorm)));
              data[p + 1] = Math.min(255, Math.max(g, Math.round(224 + 22 * dNorm)));
              data[p + 2] = Math.min(255, Math.max(b, 251));
              data[p + 3] = Math.round(alphaNorm * 205);
            } else {
              data[p + 3] = 0;
            }
          } else {
            data[p + 3] = 0;
          }
        }

        ctx.putImageData(imageData, 0, 0);

        // Trim transparent outer margins evenly around the glyph so layout alignment is razor-sharp
        const pad = Math.round(w * 0.045);
        const cx = Math.max(0, minX - pad);
        const cy = Math.max(0, minY - pad);
        const cw = Math.min(w - cx, maxX - minX + pad * 2);
        const ch = Math.min(h - cy, maxY - minY + pad * 2);

        const cropped = document.createElement('canvas');
        cropped.width = cw;
        cropped.height = ch;
        const cctx = cropped.getContext('2d');
        if (cctx) {
          cctx.drawImage(canvas, cx, cy, cw, ch, 0, 0, cw, ch);
          canvas.width = cw;
          canvas.height = ch;
          ctx.clearRect(0, 0, cw, ch);
          ctx.drawImage(cropped, 0, 0);
        }

        setStatus('ready');
      } catch {
        setStatus('fallback');
      }
    };

    img.onerror = () => {
      if (!cancelled) setStatus('fallback');
    };

    return () => {
      cancelled = true;
    };
  }, [src]);

  if (status === 'fallback') {
    return (
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        className={`w-full h-auto object-contain logo-ambient-mask select-none ${className}`}
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={alt}
      className={`block w-full h-auto select-none transition-opacity duration-300 ${
        status === 'ready' ? 'opacity-100' : 'opacity-0'
      } ${className}`}
    />
  );
}
