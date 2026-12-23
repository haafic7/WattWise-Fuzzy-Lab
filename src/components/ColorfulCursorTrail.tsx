import React, { useEffect, useRef } from 'react';

interface SquareParticle {
  x: number;
  y: number;
  size: number;
  color: string;
  alpha: number;
  age: number;
  maxAge: number;
  vx: number;
  vy: number;
  shrinkFrom: number;
}

const PALETTE = [
  '#2A9D74', // Teal Green
  '#A78BFA', // Lavender Violet
  '#FF5A5F', // Coral Red
  '#22C58B', // Mint Emerald
  '#2563EB', // Cobalt Blue
  '#D472AA', // Rose Pink
  '#F59E0B', // Golden Amber
];

const GRID_SIZE = 14;

export const ColorfulCursorTrail: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animFrameId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const particles: SquareParticle[] = [];
    let colorIndex = 0;
    let lastSpawnX = -999;
    let lastSpawnY = -999;
    let lastCellKey = '';

    const nextColor = () => {
      const c = PALETTE[colorIndex % PALETTE.length];
      colorIndex += 1;
      return c;
    };

    const spawnSquare = (
      x: number,
      y: number,
      size: number,
      maxAge: number,
      vx = 0,
      vy = 0
    ) => {
      particles.push({
        x,
        y,
        size,
        shrinkFrom: size,
        color: nextColor(),
        alpha: 0.92,
        age: 0,
        maxAge,
        vx,
        vy,
      });

      if (particles.length > 160) {
        particles.shift();
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;

      const cx = e.clientX;
      const cy = e.clientY;

      // Snap to subtle mosaic grid near the cursor path
      const gx = Math.round(cx / GRID_SIZE) * GRID_SIZE;
      const gy = Math.round(cy / GRID_SIZE) * GRID_SIZE;
      const cellKey = `${gx},${gy}`;

      const dx = cx - lastSpawnX;
      const dy = cy - lastSpawnY;
      const dist = Math.hypot(dx, dy);

      if (dist >= GRID_SIZE * 0.75 || cellKey !== lastCellKey) {
        // Interpolate squares along fast cursor sweeps for a connected colorful ribbon
        const steps = Math.min(6, Math.max(1, Math.floor(dist / GRID_SIZE)));
        for (let s = 1; s <= steps; s++) {
          const t = s / steps;
          const ix = lastSpawnX < -500 ? gx : Math.round((lastSpawnX + dx * t) / GRID_SIZE) * GRID_SIZE;
          const iy = lastSpawnY < -500 ? gy : Math.round((lastSpawnY + dy * t) / GRID_SIZE) * GRID_SIZE;

          // Primary crisp mosaic block at cursor path
          spawnSquare(ix, iy, GRID_SIZE, 480);

          // Occasional adjacent offset smaller square like the trailing pixels in the reference
          if (Math.random() < 0.45) {
            const offsetRow = (Math.random() < 0.5 ? -1 : 1) * GRID_SIZE;
            spawnSquare(
              ix + (Math.random() < 0.5 ? -GRID_SIZE : 0),
              iy + offsetRow,
              GRID_SIZE * 0.62,
              420,
              (Math.random() - 0.5) * 0.15,
              (Math.random() - 0.5) * 0.15
            );
          }
        }

        lastSpawnX = cx;
        lastSpawnY = cy;
        lastCellKey = cellKey;
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const gx = Math.round(e.clientX / GRID_SIZE) * GRID_SIZE;
      const gy = Math.round(e.clientY / GRID_SIZE) * GRID_SIZE;

      const offsets = [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
        [-1, -1],
        [1, 1],
      ];
      for (const [ox, oy] of offsets) {
        spawnSquare(
          gx + ox * GRID_SIZE,
          gy + oy * GRID_SIZE,
          GRID_SIZE * 0.78,
          520,
          ox * 0.35,
          oy * 0.35
        );
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });

    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(40, now - lastTime);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.age += dt;
        if (p.age >= p.maxAge) {
          particles.splice(i, 1);
          continue;
        }

        const progress = p.age / p.maxAge;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        // Keep full square size briefly near the head, then step down & fade out cleanly
        const scale = progress < 0.35 ? 1 : Math.max(0.2, 1 - (progress - 0.35) / 0.65);
        const drawSize = p.shrinkFrom * scale;
        const alpha = (1 - progress * progress) * 0.9;

        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(
          Math.round(p.x - drawSize / 2),
          Math.round(p.y - drawSize / 2),
          Math.max(2, Math.round(drawSize)),
          Math.max(2, Math.round(drawSize))
        );
      }

      ctx.globalAlpha = 1;
      animFrameId = requestAnimationFrame(tick);
    };

    animFrameId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animFrameId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-50 pointer-events-none"
    />
  );
};
