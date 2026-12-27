import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { MEDIA_ASSETS } from '../config/site';

interface RegisteredElement {
  el: HTMLElement;
  radius: number;
  strength: number;
  maxPull: number;
  maxTilt: number;
  maxSink: number;
  maxSkew: number;
  curX: number;
  curY: number;
  curZ: number;
  curRotX: number;
  curRotY: number;
  curScale: number;
  curSkewX: number;
  curSkewY: number;
  curPower: number;
}

interface GravityContextValue {
  register: (
    el: HTMLElement,
    options: {
      radius: number;
      strength: number;
      maxPull: number;
      maxTilt: number;
      maxSink: number;
      maxSkew: number;
    }
  ) => () => void;
}

const GravityContext = createContext<GravityContextValue | null>(null);

interface Point {
  x: number;
  y: number;
}

interface SignalPulse {
  traceIndex: number;
  speed: number;
  offset: number;
  length: number;
  hue: 'cyan' | 'indigo' | 'mint';
}

interface CircuitScene {
  traces: Point[][];
  traceLengths: number[];
  vias: { x: number; y: number; r: number }[];
  chips: { x: number; y: number; w: number; h: number; pins: number; mark: boolean }[];
  dotArrays: { x: number; y: number; cols: number; rows: number; gap: number }[];
  rays: { x1: number; y1: number; x2: number; y2: number; alpha: number }[];
  pulses: SignalPulse[];
}

function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function computePolylineLength(pts: Point[]): number {
  let total = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    total += Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
  }
  return total;
}

function samplePointOnPolyline(pts: Point[], totalLen: number, dist: number): Point {
  const clamped = Math.max(0, Math.min(totalLen, dist));
  let acc = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const seg = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
    if (acc + seg >= clamped || i === pts.length - 2) {
      const t = seg > 0.001 ? (clamped - acc) / seg : 0;
      return {
        x: pts[i].x + (pts[i + 1].x - pts[i].x) * t,
        y: pts[i].y + (pts[i + 1].y - pts[i].y) * t,
      };
    }
    acc += seg;
  }
  return pts[pts.length - 1];
}

/**
 * Generates an invisible 128x128 organic grain canvas pattern to eliminate
 * 8-bit radial gradient banding on high-contrast OLED/IPS displays.
 */
function createSubtleNoisePattern(ctx: CanvasRenderingContext2D): CanvasPattern | null {
  try {
    const nCanvas = document.createElement('canvas');
    nCanvas.width = 128;
    nCanvas.height = 128;
    const nctx = nCanvas.getContext('2d');
    if (!nctx) return null;
    const imgData = nctx.createImageData(128, 128);
    const data = imgData.data;
    const rand = seededRandom(4242);
    for (let i = 0; i < data.length; i += 4) {
      const v = Math.floor(rand() * 255);
      data[i] = v;
      data[i + 1] = v;
      data[i + 2] = Math.min(255, v + 18);
      data[i + 3] = 7; // ultra-subtle ~2.7% grain
    }
    nctx.putImageData(imgData, 0, 0);
    return ctx.createPattern(nCanvas, 'repeat');
  } catch {
    return null;
  }
}

/**
 * Generates ONE continuous, unified procedural circuit blueprint matching the
 * aesthetic, density, and geometry of the official Retro State logo background.
 */
function buildCircuitScene(width: number, height: number): CircuitScene {
  const rand = seededRandom(871994);
  const traces: Point[][] = [];
  const vias: { x: number; y: number; r: number }[] = [];
  const chips: { x: number; y: number; w: number; h: number; pins: number; mark: boolean }[] = [];
  const dotArrays: { x: number; y: number; cols: number; rows: number; gap: number }[] = [];
  const rays: { x1: number; y1: number; x2: number; y2: number; alpha: number }[] = [];

  // 1. Subtle microchip packages distributed organically across the viewport
  const chipCount = Math.max(7, Math.floor((width * height) / 138000));
  for (let i = 0; i < chipCount; i++) {
    const cw = Math.round((56 + rand() * 78) / 8) * 8;
    const ch = Math.round((42 + rand() * 68) / 8) * 8;
    const cx = Math.round((rand() * (width - cw - 60) + 30) / 8) * 8;
    const cy = Math.round((rand() * (height - ch - 60) + 30) / 8) * 8;
    const pins = Math.max(5, Math.floor(Math.min(cw, ch) / 10));
    chips.push({ x: cx, y: cy, w: cw, h: ch, pins, mark: rand() > 0.35 });

    // Radiate clean 45-degree PCB traces out from chip sides
    for (let p = 0; p < 4; p++) {
      const side = Math.floor(rand() * 4);
      const offset = 10 + rand() * (side % 2 === 0 ? ch - 20 : cw - 20);
      let sx = cx;
      let sy = cy;
      let dx = 0;
      let dy = 0;
      if (side === 0) {
        sx = cx;
        sy = cy + offset;
        dx = -1;
      } else if (side === 1) {
        sx = cx + cw;
        sy = cy + offset;
        dx = 1;
      } else if (side === 2) {
        sx = cx + offset;
        sy = cy;
        dy = -1;
      } else {
        sx = cx + offset;
        sy = cy + ch;
        dy = 1;
      }
      const seg1 = 36 + rand() * 94;
      const diag = 22 + rand() * 52;
      const seg2 = 34 + rand() * 150;
      const sign = rand() > 0.5 ? 1 : -1;

      const pts: Point[] = [{ x: sx, y: sy }];
      const p1 = { x: sx + dx * seg1, y: sy + dy * seg1 };
      pts.push(p1);
      const p2 = {
        x: p1.x + (dx !== 0 ? dx * diag : sign * diag),
        y: p1.y + (dy !== 0 ? dy * diag : sign * diag),
      };
      pts.push(p2);
      const p3 = { x: p2.x + dx * seg2, y: p2.y + dy * seg2 };
      pts.push(p3);
      traces.push(pts);
      vias.push({ x: p3.x, y: p3.y, r: rand() > 0.4 ? 2.7 : 1.9 });
    }
  }

  // 2. Long horizontal & vertical bus bundles uniting the entire viewport
  const busCount = Math.max(9, Math.floor((width + height) / 195));
  for (let b = 0; b < busCount; b++) {
    const horizontal = rand() > 0.42;
    const laneCount = 2 + Math.floor(rand() * 3);
    const laneGap = 7;

    if (horizontal) {
      const yBase = rand() * height;
      const xStart = rand() * width * 0.25 - 30;
      const xEnd = xStart + width * (0.42 + rand() * 0.65);
      const jogX = xStart + (xEnd - xStart) * (0.28 + rand() * 0.44);
      const jogY = (rand() > 0.5 ? 1 : -1) * (24 + rand() * 44);
      for (let l = 0; l < laneCount; l++) {
        const ly = yBase + l * laneGap;
        traces.push([
          { x: xStart, y: ly },
          { x: jogX - Math.abs(jogY), y: ly },
          { x: jogX, y: ly + jogY },
          { x: xEnd, y: ly + jogY },
        ]);
        if (l === 0 || rand() > 0.45) {
          vias.push({ x: xEnd, y: ly + jogY, r: 2.4 });
        }
      }
    } else {
      const xBase = rand() * width;
      const yStart = rand() * height * 0.25 - 30;
      const yEnd = yStart + height * (0.42 + rand() * 0.65);
      const jogY = yStart + (yEnd - yStart) * (0.28 + rand() * 0.44);
      const jogX = (rand() > 0.5 ? 1 : -1) * (24 + rand() * 40);
      for (let l = 0; l < laneCount; l++) {
        const lx = xBase + l * laneGap;
        traces.push([
          { x: lx, y: yStart },
          { x: lx, y: jogY - Math.abs(jogX) },
          { x: lx + jogX, y: jogY },
          { x: lx + jogX, y: yEnd },
        ]);
        if (l === laneCount - 1 || rand() > 0.5) {
          vias.push({ x: lx + jogX, y: yEnd, r: 2.2 });
        }
      }
    }
  }

  // 3. Subtle solder pad dot arrays (matching the bottom section of the official logo)
  const arrayCount = Math.max(4, Math.floor((width * height) / 260000));
  for (let a = 0; a < arrayCount; a++) {
    dotArrays.push({
      x: Math.floor(rand() * (width - 140) + 30),
      y: Math.floor(rand() * (height - 120) + 30),
      cols: 6 + Math.floor(rand() * 8),
      rows: 4 + Math.floor(rand() * 5),
      gap: 11,
    });
  }

  // 4. Delicate perspective burst lines radiating from the mid-right horizon (echoing logo art)
  const burstX = width * 0.64;
  const burstY = height * 0.45;
  for (let r = 0; r < 18; r++) {
    const angle = -0.95 + (r / 17) * 1.9;
    const inner = 65 + rand() * 90;
    const outer = inner + 190 + rand() * 340;
    rays.push({
      x1: burstX + Math.cos(angle) * inner,
      y1: burstY + Math.sin(angle) * inner,
      x2: burstX + Math.cos(angle) * outer,
      y2: burstY + Math.sin(angle) * outer,
      alpha: 0.032 + rand() * 0.04,
    });
  }

  // 5. Compute trace lengths & assign sparse, whisper-soft electrical data pulses to long buses
  const traceLengths = traces.map(computePolylineLength);
  const pulses: SignalPulse[] = [];
  const longTraceIndices = traceLengths
    .map((len, idx) => ({ len, idx }))
    .filter((entry) => entry.len > Math.max(260, Math.min(width, height) * 0.4));

  const pulseCount = Math.min(14, Math.max(6, Math.floor(longTraceIndices.length * 0.28)));
  for (let i = 0; i < pulseCount && longTraceIndices.length > 0; i++) {
    const pick = longTraceIndices[Math.floor(rand() * longTraceIndices.length)];
    const hueRoll = rand();
    pulses.push({
      traceIndex: pick.idx,
      speed: 38 + rand() * 54,
      offset: rand() * (pick.len + 260),
      length: 52 + rand() * 68,
      hue: hueRoll > 0.22 ? 'cyan' : hueRoll > 0.09 ? 'indigo' : 'mint',
    });
  }

  return { traces, traceLengths, vias, chips, dotArrays, rays, pulses };
}

/**
 * Dynamically samples the deep outer indigo tone of the official logo image
 * so the single unified canvas background matches it to the exact pixel hue.
 */
function sampleLogoBaseColor(img: HTMLImageElement): { r: number; g: number; b: number } | null {
  try {
    const sampleCanvas = document.createElement('canvas');
    sampleCanvas.width = 64;
    sampleCanvas.height = 64;
    const sctx = sampleCanvas.getContext('2d');
    if (!sctx) return null;
    sctx.drawImage(img, 0, 0, 64, 64);

    // Sample only safe outer border strips (avoid center logo letters)
    const pixels: [number, number, number][] = [];
    const readRow = (y: number) => {
      const data = sctx.getImageData(0, y, 64, 1).data;
      for (let x = 0; x < 64; x += 2) {
        pixels.push([data[x * 4], data[x * 4 + 1], data[x * 4 + 2]]);
      }
    };
    for (let y = 1; y < 10; y += 2) readRow(y);
    for (let y = 54; y < 63; y += 2) readRow(y);
    if (!pixels.length) return null;

    // Sort by luminance and pick the 40th percentile so bright blue gridlines do not skew the base PCB hue
    pixels.sort((a, b) => (a[0] * 0.299 + a[1] * 0.587 + a[2] * 0.114) - (b[0] * 0.299 + b[1] * 0.587 + b[2] * 0.114));
    const idx = Math.min(pixels.length - 1, Math.floor(pixels.length * 0.4));
    const [r, g, b] = pixels[idx];
    return { r, g, b };
  } catch {
    return null;
  }
}

function canAnimateGravity(): boolean {
  if (typeof window === 'undefined') return false;
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function isFinePointerDevice(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

/**
 * Single unified full-viewport circuit & blueprint canvas matching the official
 * Retro State logo palette — zero tile seams, zero clipped circles.
 * Moving the mouse bends every gridline, trace, chip, via, and electrical pulse
 * smoothly into a continuous gravitational sinking depression with optical rim lighting.
 */
export function BlackHoleProvider({ children }: { children: ReactNode }) {
  const itemsRef = useRef<Set<RegisteredElement>>(new Set());
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({
    targetX: -9999,
    targetY: -9999,
    x: -9999,
    y: -9999,
    active: false,
    alpha: 0,
  });

  const register = useCallback(
    (
      el: HTMLElement,
      options: {
        radius: number;
        strength: number;
        maxPull: number;
        maxTilt: number;
        maxSink: number;
        maxSkew: number;
      }
    ) => {
      const entry: RegisteredElement = {
        el,
        ...options,
        curX: 0,
        curY: 0,
        curZ: 0,
        curRotX: 0,
        curRotY: 0,
        curScale: 1,
        curSkewX: 0,
        curSkewY: 0,
        curPower: 0,
      };
      itemsRef.current.add(entry);
      return () => {
        itemsRef.current.delete(entry);
      };
    },
    []
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const animate = canAnimateGravity();
    const finePointer = isFinePointerDevice();
    const noisePattern = createSubtleNoisePattern(ctx);

    // Base hue matches the official logo's violet-indigo backdrop and refines automatically once loaded
    let baseRGB = { r: 22, g: 20, b: 48 };
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let scene: CircuitScene = buildCircuitScene(width, height);
    let scrollOffsetY = window.scrollY || 0;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      scene = buildCircuitScene(width, height);
      drawScene(pointerRef.current.x, pointerRef.current.y, pointerRef.current.alpha, performance.now());
    };

    const onScroll = () => {
      scrollOffsetY = window.scrollY || 0;
    };

    const drawScene = (mx: number, my: number, alpha: number, timeMs: number) => {
      const hasWell = alpha > 0.01 && mx > -1000 && my > -1000;
      const sigma = Math.min(295, Math.max(205, Math.min(width, height) * 0.35));
      const sigmaSq2 = 2 * sigma * sigma;
      const maxPull = 58 * alpha;
      const parallaxY = animate ? (scrollOffsetY * 0.08) % Math.max(120, height * 0.5) : 0;
      const timeSec = timeMs * 0.001;

      // C-infinity smooth Gaussian gravity warp — ZERO hard circle cutoff or seam anywhere
      const warp = (px: number, py: number): [number, number] => {
        if (!hasWell) return [px, py];
        const dx = mx - px;
        const dy = my - py;
        const distSq = dx * dx + dy * dy;
        if (distSq < 0.5) return [px, py];
        const dist = Math.sqrt(distSq);
        const envelope = Math.exp(-distSq / sigmaSq2);
        const radialProfile = (dist / (dist + 50)) * envelope;
        const pull = maxPull * radialProfile;
        return [px + (dx / dist) * pull, py + (dy / dist) * pull];
      };

      // Returns 0..1 proximity illumination on the bent slope rim around the cursor well
      const rimGlowAt = (px: number, py: number): number => {
        if (!hasWell) return 0;
        const d = Math.hypot(mx - px, my - py);
        const rimDelta = (d - sigma * 0.44) / (sigma * 0.28);
        return Math.exp(-rimDelta * rimDelta) * alpha;
      };

      // 1. Unified single continuous deep indigo-violet canvas matching the official logo
      const { r, g, b } = baseRGB;
      const deepR = Math.max(4, Math.floor(r * 0.38));
      const deepG = Math.max(4, Math.floor(g * 0.4));
      const deepB = Math.max(10, Math.floor(b * 0.48));

      // Subtle atmospheric drift of the ambient focal light for living depth
      const driftX = animate ? Math.sin(timeSec * 0.22) * width * 0.025 : 0;
      const driftY = animate ? Math.cos(timeSec * 0.17) * height * 0.02 : 0;

      const bgGrad = ctx.createRadialGradient(
        width * 0.27 + driftX,
        height * 0.48 + driftY,
        Math.min(width, height) * 0.03,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.92
      );
      bgGrad.addColorStop(0, `rgb(${Math.min(54, r + 14)}, ${Math.min(52, g + 14)}, ${Math.min(98, b + 26)})`);
      bgGrad.addColorStop(0.38, `rgb(${Math.min(40, r + 5)}, ${Math.min(38, g + 5)}, ${Math.min(72, b + 11)})`);
      bgGrad.addColorStop(0.68, `rgb(${r}, ${g}, ${b})`);
      bgGrad.addColorStop(1, `rgb(${deepR}, ${deepG}, ${deepB})`);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Secondary subtle right-horizon counter-wash for wide-screen cinematic balance
      const rightWash = ctx.createRadialGradient(
        width * 0.78 - driftX * 0.6,
        height * 0.52 - driftY * 0.5,
        10,
        width * 0.78,
        height * 0.52,
        Math.max(width, height) * 0.55
      );
      rightWash.addColorStop(0, 'rgba(66, 98, 198, 0.11)');
      rightWash.addColorStop(0.55, 'rgba(32, 42, 108, 0.04)');
      rightWash.addColorStop(1, 'rgba(12, 14, 34, 0)');
      ctx.fillStyle = rightWash;
      ctx.fillRect(0, 0, width, height);

      // 2. Delicate atmospheric perspective rays (echoing the official logo's right-side rays)
      ctx.lineWidth = 1;
      for (const ray of scene.rays) {
        ctx.strokeStyle = `rgba(136, 168, 240, ${ray.alpha.toFixed(3)})`;
        const [x1, y1] = warp(ray.x1, ray.y1 - parallaxY * 0.4);
        const [x2, y2] = warp(ray.x2, ray.y2 - parallaxY * 0.4);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }

      // 3. Procedural IC microchips & lead pins (all smoothly warped)
      ctx.lineWidth = 1;
      for (const chip of scene.chips) {
        const cyOff = chip.y - parallaxY * 0.55;
        const rim = rimGlowAt(chip.x + chip.w * 0.5, cyOff + chip.h * 0.5);
        ctx.strokeStyle = `rgba(122, 152, 230, ${(0.13 + rim * 0.18).toFixed(3)})`;
        ctx.fillStyle = 'rgba(12, 12, 30, 0.36)';
        const [x0, y0] = warp(chip.x, cyOff);
        const [x1, y1] = warp(chip.x + chip.w, cyOff);
        const [x2, y2] = warp(chip.x + chip.w, cyOff + chip.h);
        const [x3, y3] = warp(chip.x, cyOff + chip.h);
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.lineTo(x3, y3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Pin-1 orientation notch dot inside IC package
        if (chip.mark) {
          const [mx1, my1] = warp(chip.x + 9, cyOff + 9);
          ctx.fillStyle = `rgba(148, 204, 248, ${(0.16 + rim * 0.24).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(mx1, my1, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }

        // IC lead pins along top/bottom edges
        ctx.strokeStyle = `rgba(134, 174, 238, ${(0.15 + rim * 0.2).toFixed(3)})`;
        const pinStep = chip.w / (chip.pins + 1);
        for (let i = 1; i <= chip.pins; i++) {
          const px = chip.x + i * pinStep;
          const [pt1x, pt1y] = warp(px, cyOff - 6);
          const [pt2x, pt2y] = warp(px, cyOff);
          ctx.beginPath();
          ctx.moveTo(pt1x, pt1y);
          ctx.lineTo(pt2x, pt2y);
          ctx.stroke();

          const [pb1x, pb1y] = warp(px, cyOff + chip.h);
          const [pb2x, pb2y] = warp(px, cyOff + chip.h + 6);
          ctx.beginPath();
          ctx.moveTo(pb1x, pb1y);
          ctx.lineTo(pb2x, pb2y);
          ctx.stroke();
        }
      }

      // 4. Unified 45-degree PCB circuit traces (dual pass: faint halo + crisp core)
      const segStep = hasWell ? 28 : 400;
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = 'rgba(72, 118, 218, 0.06)';
      for (const poly of scene.traces) {
        ctx.beginPath();
        let moved = false;
        for (let i = 0; i < poly.length - 1; i++) {
          const a = poly[i];
          const c = poly[i + 1];
          const len = Math.hypot(c.x - a.x, c.y - a.y);
          const steps = hasWell ? Math.max(1, Math.min(18, Math.ceil(len / segStep))) : 1;
          for (let s = i === 0 ? 0 : 1; s <= steps; s++) {
            const t = s / steps;
            const [wx, wy] = warp(a.x + (c.x - a.x) * t, a.y + (c.y - a.y) * t - parallaxY * 0.55);
            if (!moved) {
              ctx.moveTo(wx, wy);
              moved = true;
            } else {
              ctx.lineTo(wx, wy);
            }
          }
        }
        ctx.stroke();
      }

      ctx.lineWidth = 1.05;
      ctx.strokeStyle = 'rgba(116, 156, 234, 0.21)';
      for (const poly of scene.traces) {
        ctx.beginPath();
        let moved = false;
        for (let i = 0; i < poly.length - 1; i++) {
          const a = poly[i];
          const c = poly[i + 1];
          const len = Math.hypot(c.x - a.x, c.y - a.y);
          const steps = hasWell ? Math.max(1, Math.min(18, Math.ceil(len / segStep))) : 1;
          for (let s = i === 0 ? 0 : 1; s <= steps; s++) {
            const t = s / steps;
            const [wx, wy] = warp(a.x + (c.x - a.x) * t, a.y + (c.y - a.y) * t - parallaxY * 0.55);
            if (!moved) {
              ctx.moveTo(wx, wy);
              moved = true;
            } else {
              ctx.lineTo(wx, wy);
            }
          }
        }
        ctx.stroke();
      }

      // 5. Traveling subtle electrical data pulses gliding along long PCB traces
      if (animate) {
        for (const pulse of scene.pulses) {
          const poly = scene.traces[pulse.traceIndex];
          const totalLen = scene.traceLengths[pulse.traceIndex];
          if (!poly || totalLen <= 10) continue;

          const cycle = totalLen + 320;
          const headDist = (pulse.offset + timeSec * pulse.speed) % cycle - 80;
          const tailDist = headDist - pulse.length;
          if (headDist < 0 || tailDist > totalLen) continue;

          const headPt = samplePointOnPolyline(poly, totalLen, headDist);
          const tailPt = samplePointOnPolyline(poly, totalLen, tailDist);
          const [hx, hy] = warp(headPt.x, headPt.y - parallaxY * 0.55);
          const [tx, ty] = warp(tailPt.x, tailPt.y - parallaxY * 0.55);

          const grad = ctx.createLinearGradient(tx, ty, hx, hy);
          if (pulse.hue === 'cyan') {
            grad.addColorStop(0, 'rgba(174, 232, 251, 0)');
            grad.addColorStop(0.7, 'rgba(174, 232, 251, 0.22)');
            grad.addColorStop(1, 'rgba(218, 245, 255, 0.58)');
          } else if (pulse.hue === 'mint') {
            grad.addColorStop(0, 'rgba(57, 217, 138, 0)');
            grad.addColorStop(0.7, 'rgba(57, 217, 138, 0.16)');
            grad.addColorStop(1, 'rgba(144, 244, 194, 0.42)');
          } else {
            grad.addColorStop(0, 'rgba(124, 148, 255, 0)');
            grad.addColorStop(0.75, 'rgba(124, 148, 255, 0.18)');
            grad.addColorStop(1, 'rgba(182, 206, 255, 0.44)');
          }

          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.65;
          ctx.beginPath();
          const steps = 6;
          for (let s = 0; s <= steps; s++) {
            const d = tailDist + (headDist - tailDist) * (s / steps);
            const pt = samplePointOnPolyline(poly, totalLen, d);
            const [wx, wy] = warp(pt.x, pt.y - parallaxY * 0.55);
            if (s === 0) ctx.moveTo(wx, wy);
            else ctx.lineTo(wx, wy);
          }
          ctx.stroke();

          // Tiny crisp photon head
          ctx.fillStyle = pulse.hue === 'mint' ? 'rgba(144, 244, 194, 0.55)' : 'rgba(218, 245, 255, 0.65)';
          ctx.beginPath();
          ctx.arc(hx, hy, 1.35, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 6. Solder via circles with rim-proximity shimmer
      for (const v of scene.vias) {
        const vyOff = v.y - parallaxY * 0.55;
        const rim = rimGlowAt(v.x, vyOff);
        const [wx, wy] = warp(v.x, vyOff);
        ctx.strokeStyle = `rgba(154, 208, 250, ${(0.24 + rim * 0.36).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(wx, wy, v.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 7. Subtle dot-matrix solder pad grids
      ctx.fillStyle = 'rgba(120, 152, 224, 0.14)';
      for (const arr of scene.dotArrays) {
        const ayOff = arr.y - parallaxY * 0.55;
        for (let rIdx = 0; rIdx < arr.rows; rIdx++) {
          for (let cIdx = 0; cIdx < arr.cols; cIdx++) {
            const [wx, wy] = warp(arr.x + cIdx * arr.gap, ayOff + rIdx * arr.gap);
            ctx.beginPath();
            ctx.arc(wx, wy, 1.25, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // 8. Continuous full-viewport blue blueprint grid (50% finer cell size for precision PCB finish)
      const gridSpacing = Math.max(42, Math.min(60, Math.round(Math.min(width, height) / 15)));
      const gridStep = hasWell ? 20 : width;
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(84, 150, 240, 0.125)';

      // Horizontal continuous lines
      for (let gy = gridSpacing * 0.5; gy < height; gy += gridSpacing) {
        ctx.beginPath();
        for (let gx = 0; gx <= width + gridStep; gx += gridStep) {
          const [wx, wy] = warp(gx, gy);
          if (gx === 0) ctx.moveTo(wx, wy);
          else ctx.lineTo(wx, wy);
        }
        ctx.stroke();
      }

      // Vertical continuous lines
      const vStep = hasWell ? 20 : height;
      for (let gx = gridSpacing * 0.5; gx < width; gx += gridSpacing) {
        ctx.beginPath();
        for (let gy = 0; gy <= height + vStep; gy += vStep) {
          const [wx, wy] = warp(gx, gy);
          if (gy === 0) ctx.moveTo(wx, wy);
          else ctx.lineTo(wx, wy);
        }
        ctx.stroke();
      }

      // Precision blueprint intersection ticks (batched base pass + rim-illuminated cursor pass)
      const tickHalf = 3;
      const rimCutoff = sigma * 1.1;
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(174, 232, 251, 0.16)';
      ctx.beginPath();
      for (let gy = gridSpacing * 0.5; gy < height; gy += gridSpacing) {
        for (let gx = gridSpacing * 0.5; gx < width; gx += gridSpacing) {
          if (hasWell && Math.hypot(mx - gx, my - gy) < rimCutoff) continue;
          const [wx, wy] = warp(gx, gy);
          ctx.moveTo(wx - tickHalf, wy);
          ctx.lineTo(wx + tickHalf, wy);
          ctx.moveTo(wx, wy - tickHalf);
          ctx.lineTo(wx, wy + tickHalf);
        }
      }
      ctx.stroke();

      if (hasWell) {
        for (let gy = gridSpacing * 0.5; gy < height; gy += gridSpacing) {
          for (let gx = gridSpacing * 0.5; gx < width; gx += gridSpacing) {
            if (Math.hypot(mx - gx, my - gy) >= rimCutoff) continue;
            const rim = rimGlowAt(gx, gy);
            const tickAlpha = 0.16 + rim * 0.38;
            const [wx, wy] = warp(gx, gy);
            ctx.strokeStyle = `rgba(174, 232, 251, ${tickAlpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(wx - tickHalf, wy);
            ctx.lineTo(wx + tickHalf, wy);
            ctx.moveTo(wx, wy - tickHalf);
            ctx.lineTo(wx, wy + tickHalf);
            ctx.stroke();
          }
        }
      }

      // 9. Smooth gravitational sinking depression well shading + optical Fresnel rim sheen
      if (hasWell) {
        const wellRadius = sigma * 1.5;
        const well = ctx.createRadialGradient(mx, my, 3, mx, my, wellRadius);
        well.addColorStop(0, `rgba(2, 3, 9, ${(0.72 * alpha).toFixed(3)})`);
        well.addColorStop(0.15, `rgba(6, 9, 24, ${(0.42 * alpha).toFixed(3)})`);
        well.addColorStop(0.32, `rgba(174, 232, 251, ${(0.095 * alpha).toFixed(3)})`);
        well.addColorStop(0.46, `rgba(92, 148, 248, ${(0.065 * alpha).toFixed(3)})`);
        well.addColorStop(0.68, `rgba(42, 68, 152, ${(0.028 * alpha).toFixed(3)})`);
        well.addColorStop(1, 'rgba(6, 7, 18, 0)');
        ctx.fillStyle = well;
        ctx.fillRect(0, 0, width, height);
      }

      // 10. Whisper-soft anti-banding micro grain overlay
      if (noisePattern) {
        ctx.fillStyle = noisePattern;
        ctx.fillRect(0, 0, width, height);
      }
    };

    // Sample the exact official logo border hue asynchronously for pixel-perfect harmony
    let disposed = false;
    const img = new Image();
    img.src = MEDIA_ASSETS.officialLogo;
    img.onload = () => {
      if (disposed) return;
      const sampled = sampleLogoBaseColor(img);
      if (sampled) {
        baseRGB = sampled;
        drawScene(pointerRef.current.x, pointerRef.current.y, pointerRef.current.alpha, performance.now());
      }
    };

    resize();

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pointerRef.current.targetX = e.clientX;
      pointerRef.current.targetY = e.clientY;
      pointerRef.current.active = true;
    };

    const onPointerLeave = () => {
      pointerRef.current.active = false;
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    if (animate && finePointer) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      document.addEventListener('pointerleave', onPointerLeave, { passive: true });
    }

    let rafId = 0;

    const tick = (now: number) => {
      const p = pointerRef.current;

      const targetAlpha = p.active ? 1 : 0;
      p.alpha += (targetAlpha - p.alpha) * 0.1;

      if (p.active) {
        if (p.x < -1000) {
          p.x = p.targetX;
          p.y = p.targetY;
        } else {
          p.x += (p.targetX - p.x) * 0.14;
          p.y += (p.targetY - p.y) * 0.14;
        }
      }

      if (animate) {
        drawScene(finePointer ? p.x : -9999, finePointer ? p.y : -9999, finePointer ? p.alpha : 0, now);
      }

      itemsRef.current.forEach((item) => {
        const rect = item.el.getBoundingClientRect();
        if (rect.bottom < -item.radius || rect.top > height + item.radius) return;

        let targetX = 0;
        let targetY = 0;
        let targetZ = 0;
        let targetRotX = 0;
        let targetRotY = 0;
        let targetScale = 1;
        let targetSkewX = 0;
        let targetSkewY = 0;
        let targetPower = 0;

        if (animate && finePointer && p.active && rect.width > 0 && rect.height > 0) {
          const cx = rect.left + rect.width * 0.5;
          const cy = rect.top + rect.height * 0.5;
          const dx = p.x - cx;
          const dy = p.y - cy;
          const dist = Math.hypot(dx, dy);
          const effectiveRadius = item.radius + Math.max(rect.width, rect.height) * 0.35;

          if (dist < effectiveRadius) {
            const normDist = dist / effectiveRadius;
            const pullCurve = Math.pow(1 - normDist, 1.85) * item.strength;
            const nx = dist > 0.01 ? dx / dist : 0;
            const ny = dist > 0.01 ? dy / dist : 0;

            targetX = nx * item.maxPull * pullCurve;
            targetY = ny * item.maxPull * pullCurve;
            targetZ = -item.maxSink * pullCurve;
            targetRotX = -ny * item.maxTilt * pullCurve;
            targetRotY = nx * item.maxTilt * pullCurve;
            targetScale = 1 - 0.045 * pullCurve;
            targetSkewX = -nx * ny * item.maxSkew * pullCurve;
            targetSkewY = nx * ny * item.maxSkew * pullCurve;
            targetPower = Math.min(1, pullCurve * 1.1);

            const localX = ((p.x - rect.left) / rect.width) * 100;
            const localY = ((p.y - rect.top) / rect.height) * 100;
            item.el.style.setProperty('--bh-x', `${localX.toFixed(1)}%`);
            item.el.style.setProperty('--bh-y', `${localY.toFixed(1)}%`);
          }
        }

        const ease = p.active ? 0.14 : 0.1;
        item.curX += (targetX - item.curX) * ease;
        item.curY += (targetY - item.curY) * ease;
        item.curZ += (targetZ - item.curZ) * ease;
        item.curRotX += (targetRotX - item.curRotX) * ease;
        item.curRotY += (targetRotY - item.curRotY) * ease;
        item.curScale += (targetScale - item.curScale) * ease;
        item.curSkewX += (targetSkewX - item.curSkewX) * ease;
        item.curSkewY += (targetSkewY - item.curSkewY) * ease;
        item.curPower += (targetPower - item.curPower) * ease;

        const isSettled =
          Math.abs(item.curX) < 0.05 &&
          Math.abs(item.curY) < 0.05 &&
          Math.abs(item.curZ) < 0.05 &&
          Math.abs(item.curRotX) < 0.04 &&
          Math.abs(item.curRotY) < 0.04 &&
          Math.abs(item.curPower) < 0.01;

        if (isSettled) {
          item.el.style.transform = '';
          item.el.style.setProperty('--bh-strength', '0');
        } else {
          item.el.style.transform =
            `perspective(960px) translate3d(${item.curX.toFixed(2)}px, ${item.curY.toFixed(2)}px, ${item.curZ.toFixed(2)}px) ` +
            `rotateX(${item.curRotX.toFixed(2)}deg) rotateY(${item.curRotY.toFixed(2)}deg) ` +
            `skew(${item.curSkewX.toFixed(2)}deg, ${item.curSkewY.toFixed(2)}deg) ` +
            `scale(${item.curScale.toFixed(4)})`;
          item.el.style.setProperty('--bh-strength', item.curPower.toFixed(3));
        }
      });

      rafId = window.requestAnimationFrame(tick);
    };

    if (animate) {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return (
    <GravityContext.Provider value={{ register }}>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
      />
      <div className="relative z-[1] min-h-screen flex flex-col">{children}</div>
    </GravityContext.Provider>
  );
}

interface GravitationalItemProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  radius?: number;
  strength?: number;
  maxPull?: number;
  maxTilt?: number;
  maxSink?: number;
  maxSkew?: number;
  onClick?: () => void;
  disableLighting?: boolean;
}

export function GravitationalItem({
  children,
  className = '',
  style,
  radius = 340,
  strength = 1,
  maxPull = 20,
  maxTilt = 11,
  maxSink = 46,
  maxSkew = 1.6,
  onClick,
  disableLighting = false,
}: GravitationalItemProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const ctx = useContext(GravityContext);

  useEffect(() => {
    const el = ref.current;
    if (!el || !ctx) return;
    return ctx.register(el, { radius, strength, maxPull, maxTilt, maxSink, maxSkew });
  }, [ctx, radius, strength, maxPull, maxTilt, maxSink, maxSkew]);

  return (
    <div
      ref={ref}
      onClick={onClick}
      style={style}
      className={`${disableLighting ? 'will-change-transform' : 'grav-item'} ${className}`}
    >
      {children}
    </div>
  );
}
