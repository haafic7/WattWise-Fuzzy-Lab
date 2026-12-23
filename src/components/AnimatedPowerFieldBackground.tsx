import React, { useEffect, useRef } from 'react';
import { FuzzyLabel } from '../utils/fuzzyLogic';

interface AnimatedPowerFieldBackgroundProps {
  pointer: { x: number; y: number };
  classification: FuzzyLabel;
  consumption: number;
  crispOutput: number;
  occupancy?: number;
  theme?: 'light' | 'dark';
}

interface PixelCloud {
  x: number;
  y: number;
  w: number;
  speed: number;
}

interface EnergyPacket {
  segment: number;
  t: number;
  speed: number;
  color: string;
}

const PIXEL_SCALE = 4; // Each virtual game pixel = 4x4 CSS pixels for authentic retro crispness

export const AnimatedPowerFieldBackground: React.FC<AnimatedPowerFieldBackgroundProps> = ({
  pointer,
  classification,
  consumption,
  crispOutput,
  occupancy = 5,
  theme = 'light',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const stateRef = useRef({
    pointer,
    classification,
    consumption,
    crispOutput,
    occupancy,
  });

  useEffect(() => {
    stateRef.current = { pointer, classification, consumption, crispOutput, occupancy };
  }, [pointer, classification, consumption, crispOutput, occupancy]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Offscreen low-res pixel buffer
    const buf = document.createElement('canvas');
    const bctx = buf.getContext('2d');
    if (!bctx) return;

    let viewW = window.innerWidth;
    let viewH = window.innerHeight;
    let gw = Math.max(240, Math.ceil(viewW / PIXEL_SCALE));
    let gh = Math.max(140, Math.ceil(viewH / PIXEL_SCALE));
    let animId = 0;

    const resize = () => {
      viewW = window.innerWidth;
      viewH = window.innerHeight;
      gw = Math.max(240, Math.ceil(viewW / PIXEL_SCALE));
      gh = Math.max(140, Math.ceil(viewH / PIXEL_SCALE));

      canvas.width = viewW;
      canvas.height = viewH;
      buf.width = gw;
      buf.height = gh;

      ctx.imageSmoothingEnabled = false;
      bctx.imageSmoothingEnabled = false;
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const clouds: PixelCloud[] = [
      { x: 24, y: 18, w: 34, speed: 0.012 },
      { x: 115, y: 12, w: 46, speed: 0.009 },
      { x: 220, y: 24, w: 30, speed: 0.015 },
      { x: 305, y: 15, w: 40, speed: 0.01 },
    ];

    const packets: EnergyPacket[] = Array.from({ length: 14 }, (_, i) => ({
      segment: i % 3,
      t: (i * 0.19) % 1,
      speed: 0.0022 + (i % 3) * 0.0007,
      color: i % 2 === 0 ? '#FACC15' : '#38BDF8',
    }));

    // Helper to draw integer pixel rect
    const px = (x: number, y: number, w: number, h: number, color: string) => {
      bctx.fillStyle = color;
      bctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    };

    // Bresenham pixel line for crisp stepped cables (like reference image)
    const drawPixelLine = (
      x0: number,
      y0: number,
      x1: number,
      y1: number,
      color: string,
      highlightColor?: string
    ) => {
      let ix0 = Math.round(x0);
      let iy0 = Math.round(y0);
      const ix1 = Math.round(x1);
      const iy1 = Math.round(y1);
      const dx = Math.abs(ix1 - ix0);
      const dy = Math.abs(iy1 - iy0);
      const sx = ix0 < ix1 ? 1 : -1;
      const sy = iy0 < iy1 ? 1 : -1;
      let err = dx - dy;

      while (true) {
        if (highlightColor) {
          bctx.fillStyle = highlightColor;
          bctx.fillRect(ix0, iy0 - 1, 1, 1);
        }
        bctx.fillStyle = color;
        bctx.fillRect(ix0, iy0, 1, 1);
        if (ix0 === ix1 && iy0 === iy1) break;
        const e2 = 2 * err;
        if (e2 > -dy) {
          err -= dy;
          ix0 += sx;
        }
        if (e2 < dx) {
          err += dx;
          iy0 += sy;
        }
      }
    };

    // Pixel-art pine tree (inspired by reference image's snowy/forest tree)
    const drawPixelTree = (cx: number, baseY: number, heightScale = 1) => {
      const h = Math.round(16 * heightScale);
      // Shadow
      px(cx - 4, baseY, 9, 2, 'rgba(15, 23, 42, 0.14)');
      // Trunk
      px(cx - 1, baseY - 3, 2, 4, '#78350F');
      // Layered pine boughs
      const tiers = 4;
      for (let t = 0; t < tiers; t++) {
        const tierTop = baseY - h + t * Math.round(h * 0.22);
        const halfW = 2 + t * 2;
        for (let row = 0; row < 4; row++) {
          const rw = Math.max(1, halfW - (3 - row));
          px(cx - rw, tierTop + row, rw * 2 + 1, 1, row === 0 ? '#86EFAC' : '#166534');
        }
      }
    };

    // Pixel-art transmission pylon (red/silver lattice + yellow footing, referencing attached image)
    const drawPixelPylon = (cx: number, baseY: number, towerH: number, blinkOn: boolean) => {
      const topY = baseY - towerH;
      // Ground shadow
      px(cx - 6, baseY, 13, 2, 'rgba(15, 23, 42, 0.16)');
      // Yellow/black industrial footing block
      px(cx - 3, baseY - 4, 6, 4, '#1E293B');
      px(cx - 2, baseY - 3, 4, 2, '#FACC15');

      // Steel lower column
      px(cx - 1, topY + Math.round(towerH * 0.45), 3, Math.round(towerH * 0.55) - 4, '#475569');
      px(cx, topY + Math.round(towerH * 0.45), 1, Math.round(towerH * 0.55) - 4, '#CBD5E1');

      // Upper red lattice A-frame
      const latticeH = Math.round(towerH * 0.48);
      for (let i = 0; i < latticeH; i++) {
        const progress = i / latticeH;
        const spread = Math.round(1 + progress * 4);
        const y = topY + i;
        px(cx - spread, y, 1, 1, '#DC2626');
        px(cx + spread, y, 1, 1, '#B91C1C');
        if (i % 4 === 0) {
          px(cx - spread, y, spread * 2 + 1, 1, '#94A3B8');
        }
      }

      // Crossarms
      const arm1Y = topY + Math.round(towerH * 0.14);
      const arm2Y = topY + Math.round(towerH * 0.30);
      px(cx - 8, arm1Y, 17, 1, '#DC2626');
      px(cx - 10, arm2Y, 21, 1, '#475569');
      // Insulator tips
      px(cx - 8, arm1Y + 1, 1, 2, '#E2E8F0');
      px(cx + 8, arm1Y + 1, 1, 2, '#E2E8F0');
      px(cx - 10, arm2Y + 1, 1, 2, '#E2E8F0');
      px(cx + 10, arm2Y + 1, 1, 2, '#E2E8F0');

      // Warning beacon at top
      px(cx, topY - 1, 1, 1, blinkOn ? '#EF4444' : '#991B1B');

      return {
        leftArm: { x: cx - 10, y: arm2Y + 2 },
        rightArm: { x: cx + 10, y: arm2Y + 2 },
        topArmLeft: { x: cx - 8, y: arm1Y + 2 },
        topArmRight: { x: cx + 8, y: arm1Y + 2 },
      };
    };

    // Pixel-art spinning wind turbine
    const drawPixelTurbine = (cx: number, baseY: number, mastH: number, angle: number) => {
      const hubY = baseY - mastH;
      // Ground shadow
      px(cx - 3, baseY, 8, 2, 'rgba(15, 23, 42, 0.14)');
      // Base pad
      px(cx - 2, baseY - 2, 5, 2, '#64748B');
      // Tapered white/silver tower
      px(cx - 1, hubY + 10, 3, mastH - 12, '#CBD5E1');
      px(cx, hubY + 2, 2, mastH - 4, '#F8FAFC');
      px(cx - 1, hubY + 2, 1, mastH - 4, '#94A3B8');

      // Nacelle & hub
      px(cx - 2, hubY - 1, 4, 3, '#475569');
      px(cx - 1, hubY - 1, 3, 2, '#F8FAFC');

      // 3 crisp rotating pixel blades
      const bladeLen = Math.round(mastH * 0.48);
      for (let b = 0; b < 3; b++) {
        const theta = angle + (b * Math.PI * 2) / 3;
        const tipX = cx + Math.cos(theta) * bladeLen;
        const tipY = hubY + Math.sin(theta) * bladeLen;
        drawPixelLine(cx, hubY, tipX, tipY, '#F8FAFC', '#94A3B8');
        // Red aviation tip
        px(tipX, tipY, 1, 1, '#EF4444');
      }
      // Center hub dot
      px(cx, hubY, 1, 1, '#1E293B');
    };

    // Pixel-art solar panel array tile
    const drawSolarCluster = (sx: number, sy: number) => {
      for (let row = 0; row < 2; row++) {
        for (let col = 0; col < 3; col++) {
          const rx = sx + col * 10 - row * 4;
          const ry = sy + row * 6;
          px(rx, ry + 3, 7, 1, '#475569'); // Stand
          px(rx, ry, 7, 3, '#1E3A8A'); // Panel dark blue
          px(rx + 1, ry, 2, 2, '#3B82F6'); // Glint
          px(rx + 4, ry + 1, 2, 1, '#60A5FA');
        }
      }
    };

    // Pixel-art smart household cottage (lights respond to occupancy)
    const drawPixelHouse = (hx: number, hy: number, occupancyCount: number) => {
      // Shadow
      px(hx - 1, hy, 22, 2, 'rgba(15, 23, 42, 0.16)');
      // Walls
      px(hx, hy - 10, 18, 10, '#F1F5F9');
      px(hx + 14, hy - 10, 4, 10, '#CBD5E1');
      // Pitched roof with solar tiles
      for (let r = 0; r < 6; r++) {
        px(hx - 1 + r, hy - 11 - r, 20 - r * 2, 1, r % 2 === 0 ? '#1E3A8A' : '#2563EB');
      }
      // Door
      px(hx + 8, hy - 5, 3, 5, '#92400E');
      // Windows (light up proportionally to occupancy 0..10)
      const litColor = occupancyCount >= 3 ? '#FDE047' : '#94A3B8';
      const litColor2 = occupancyCount >= 7 ? '#FDE047' : '#94A3B8';
      px(hx + 3, hy - 7, 3, 3, litColor);
      px(hx + 12, hy - 7, 3, 3, litColor2);
    };

    let lastTime = performance.now();

    const drawFrame = (now: number) => {
      const dt = Math.min(40, now - lastTime);
      lastTime = now;

      const {
        pointer: ptr,
        consumption: cons,
        crispOutput: saving,
        occupancy: occ,
      } = stateRef.current;

      const camShiftX = Math.round((ptr.x - 0.5) * -6);
      const camShiftY = Math.round((ptr.y - 0.5) * -4);

      // 1. Sky backdrop (crisp retro sky bands)
      const horizonY = Math.round(gh * 0.56) + camShiftY;
      px(0, 0, gw, horizonY, '#BAE6FD');
      px(0, Math.round(horizonY * 0.45), gw, horizonY, '#E0F2FE');
      px(0, Math.round(horizonY * 0.78), gw, horizonY, '#FEF3C7');

      // Distant pixel mountain / ridge line (subtle dark slate rocky ridge like example)
      for (let x = 0; x < gw; x += 4) {
        const ridgeH = Math.round(4 + Math.sin(x * 0.035) * 4 + Math.cos(x * 0.08) * 2);
        px(x, horizonY - ridgeH, 4, ridgeH, '#94A3B8');
      }

      // 2. Drifting pixel clouds
      for (const c of clouds) {
        if (!prefersReducedMotion) {
          c.x += c.speed * dt;
          if (c.x > gw + 20) c.x = -c.w - 10;
        }
        const cx = Math.round(c.x + camShiftX * 0.4);
        const cy = Math.round(c.y + camShiftY * 0.4);
        px(cx, cy + 2, c.w, 4, '#E2E8F0');
        px(cx + 2, cy, c.w - 4, 5, '#FFFFFF');
        px(cx + 6, cy - 2, Math.round(c.w * 0.55), 3, '#FFFFFF');
      }

      // 3. Isometric pixel meadow terrain tiles
      px(0, horizonY, gw, gh - horizonY, '#D9F99D');
      px(0, horizonY + Math.round((gh - horizonY) * 0.35), gw, gh - horizonY, '#BEF264');
      px(0, horizonY + Math.round((gh - horizonY) * 0.7), gw, gh - horizonY, '#86EFAC');

      // Subtle isometric diamond grid lines across the power field
      bctx.fillStyle = 'rgba(22, 101, 52, 0.08)';
      for (let row = 0; row < gh - horizonY; row += 2) {
        const step = 28;
        const offset1 = (row * 2) % step;
        const offset2 = (step - ((row * 2) % step)) % step;
        for (let col = 0; col < gw; col += step) {
          bctx.fillRect(col + offset1 + (camShiftX % step), horizonY + row, 1, 1);
          bctx.fillRect(col + offset2 + (camShiftX % step), horizonY + row, 1, 1);
        }
      }

      // 4. World Props (scaled across width cleanly)
      const turbineSpeed = prefersReducedMotion ? 0 : (0.0014 + (saving / 100) * 0.0032);
      const bladeAngle = now * turbineSpeed;
      const blinkOn = Math.floor(now / 650) % 2 === 0;

      const t1x = Math.round(gw * 0.16) + camShiftX;
      const t2x = Math.round(gw * 0.32) + camShiftX;
      const t3x = Math.round(gw * 0.78) + camShiftX;

      const pylon1x = Math.round(gw * 0.48) + camShiftX;
      const pylon2x = Math.round(gw * 0.65) + camShiftX;

      const fieldY1 = horizonY + Math.round((gh - horizonY) * 0.22);
      const fieldY2 = horizonY + Math.round((gh - horizonY) * 0.34);
      const fieldY3 = horizonY + Math.round((gh - horizonY) * 0.28);

      // Trees & Solar Array
      drawPixelTree(Math.round(gw * 0.07) + camShiftX, horizonY + 12, 0.9);
      drawPixelTree(Math.round(gw * 0.24) + camShiftX, horizonY + 10, 0.75);
      drawPixelTree(Math.round(gw * 0.91) + camShiftX, horizonY + 14, 1.0);
      drawSolarCluster(Math.round(gw * 0.36) + camShiftX, horizonY + 18);

      // Wind Turbines
      drawPixelTurbine(t1x, fieldY1, 34, bladeAngle);
      drawPixelTurbine(t2x, fieldY2, 28, bladeAngle + 0.9);
      drawPixelTurbine(t3x, fieldY3, 36, bladeAngle + 1.8);

      // Transmission Pylons
      const p1 = drawPixelPylon(pylon1x, horizonY + Math.round((gh - horizonY) * 0.42), 42, blinkOn);
      const p2 = drawPixelPylon(pylon2x, horizonY + Math.round((gh - horizonY) * 0.36), 38, !blinkOn);

      // Smart Household at right edge of field
      const houseX = Math.round(gw * 0.85) + camShiftX;
      const houseY = horizonY + Math.round((gh - horizonY) * 0.46);
      drawPixelHouse(houseX, houseY, occ);

      // 5. Pixelated Diagonal/Catenary Power Cables connecting field -> pylons -> house
      const cableSegments = [
        { x0: 0, y0: p1.topArmLeft.y + 8, x1: p1.topArmLeft.x, y1: p1.topArmLeft.y },
        { x0: p1.topArmRight.x, y0: p1.topArmRight.y, x1: p2.topArmLeft.x, y1: p2.topArmLeft.y },
        { x0: p2.rightArm.x, y0: p2.rightArm.y, x1: houseX + 4, y1: houseY - 12 },
      ];

      // Secondary parallel cables for the iconic twin-wire look from reference image
      drawPixelLine(0, p1.leftArm.y + 9, p1.leftArm.x, p1.leftArm.y, '#334155', '#94A3B8');
      drawPixelLine(p1.rightArm.x, p1.rightArm.y, p2.rightArm.x - 18, p2.rightArm.y, '#334155', '#94A3B8');
      drawPixelLine(p2.topArmRight.x, p2.topArmRight.y, gw, p2.topArmRight.y - 6, '#334155', '#94A3B8');

      for (const seg of cableSegments) {
        drawPixelLine(seg.x0, seg.y0, seg.x1, seg.y1, '#1E293B', '#CBD5E1');
      }

      // 6. Animated Pixel Energy Packets traveling along the cables
      if (!prefersReducedMotion) {
        const packetSpeedMult = 0.6 + (cons / 100) * 1.8;
        for (const pkt of packets) {
          pkt.t += pkt.speed * packetSpeedMult * (dt / 16.67);
          if (pkt.t > 1) pkt.t -= 1;

          const seg = cableSegments[pkt.segment];
          const pxX = seg.x0 + (seg.x1 - seg.x0) * pkt.t;
          const pxY = seg.y0 + (seg.y1 - seg.y0) * pkt.t;
          px(pxX - 1, pxY - 1, 2, 2, pkt.color);
          px(pxX, pxY, 1, 1, '#FFFFFF');
        }
      }

      // Blit crisp pixelated buffer onto full viewport canvas
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, viewW, viewH);
      ctx.drawImage(buf, 0, 0, viewW, viewH);

      if (!prefersReducedMotion) {
        animId = requestAnimationFrame(drawFrame);
      }
    };

    animId = requestAnimationFrame(drawFrame);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const atmosphereTint =
    classification === 'High'
      ? 'rgba(16, 185, 129, 0.06)'
      : classification === 'Medium'
        ? 'rgba(245, 158, 11, 0.07)'
        : 'rgba(37, 99, 235, 0.06)';

  const scrimGradient =
    theme === 'dark'
      ? `radial-gradient(620px circle at ${(pointer.x * 100).toFixed(1)}% ${(Math.min(1, pointer.y) * 100).toFixed(1)}%, rgba(56, 189, 248, 0.14), transparent 65%), linear-gradient(180deg, rgba(2, 6, 23, 0.78) 0%, rgba(15, 23, 42, 0.72) 45%, rgba(2, 6, 23, 0.84) 100%)`
      : `radial-gradient(620px circle at ${(pointer.x * 100).toFixed(1)}% ${(Math.min(1, pointer.y) * 100).toFixed(1)}%, rgba(255, 255, 255, 0.25), transparent 65%), linear-gradient(180deg, rgba(248, 250, 252, 0.62) 0%, rgba(255, 255, 255, 0.50) 45%, rgba(241, 245, 249, 0.64) 100%)`;

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 -z-20 pointer-events-none w-full h-full"
        style={{ imageRendering: 'pixelated' }}
      />

      {/* Calibrated Atmospheric Scrim & Interactive Cursor Spotlight for Text Legibility */}
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 pointer-events-none transition-colors duration-500"
        style={{
          backgroundImage: scrimGradient,
          backgroundColor: atmosphereTint,
        }}
      />
    </>
  );
};
