import { useEffect, useRef } from 'react';

interface Flake {
  x: number;
  y: number;
  r: number;
  speedY: number;
  speedX: number;
  alpha: number;
  wobble: number;
  wobbleSpeed: number;
  color: string;
  isCrystal: boolean;
  rotation: number;
  rotSpeed: number;
}

const SNOW_COLORS = [
  '#FFFFFF',
  '#FFF8F0',
  '#FFF8F0',
  '#FBD3DC',
  '#C2F2F0',
  '#FCE7B2',
];

function drawCrystal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  rotation: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.lineWidth = Math.max(1, r * 0.22);
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(-r, 0);
    ctx.lineTo(r, 0);
    ctx.stroke();
  }
  ctx.restore();
}

export function SnowCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const count = Math.min(130, Math.max(68, Math.floor(width / 11)));
    const flakes: Flake[] = Array.from({ length: count }, (_, i) => {
      const isCrystal = i % 6 === 0;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: isCrystal ? 4.2 + Math.random() * 3.8 : 1.5 + Math.random() * 3.2,
        speedY: 0.75 + Math.random() * 1.65,
        speedX: (Math.random() - 0.5) * 0.65,
        alpha: isCrystal ? 0.55 + Math.random() * 0.4 : 0.4 + Math.random() * 0.52,
        wobble: Math.random() * Math.PI * 2,
        wobbleSpeed: 0.015 + Math.random() * 0.02,
        color: SNOW_COLORS[Math.floor(Math.random() * SNOW_COLORS.length)],
        isCrystal,
        rotation: Math.random() * Math.PI,
        rotSpeed: (Math.random() - 0.5) * 0.02,
      };
    });

    const tick = () => {
      ctx.clearRect(0, 0, width, height);
      for (const f of flakes) {
        f.wobble += f.wobbleSpeed;
        f.y += f.speedY;
        f.x += f.speedX + Math.sin(f.wobble) * 0.55;
        f.rotation += f.rotSpeed;

        if (f.y > height + 14) {
          f.y = -14;
          f.x = Math.random() * width;
        }
        if (f.x > width + 14) f.x = -14;
        if (f.x < -14) f.x = width + 14;

        ctx.globalAlpha = f.alpha;
        if (f.isCrystal) {
          ctx.strokeStyle = f.color;
          drawCrystal(ctx, f.x, f.y, f.r, f.rotation);
        } else {
          ctx.fillStyle = f.color;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20 h-full w-full"
    />
  );
}
