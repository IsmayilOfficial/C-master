import React, { useEffect, useRef, useState } from 'react';
import {
  DEFAULT_CONFETTI_DURATION_MS,
  createConfettiBurst,
  shouldPlayConfetti,
  stepConfettiParticles,
} from '../utils/confetti';

interface ConfettiCanvasProps {
  burstKey: number;
  durationMs?: number;
}

export const ConfettiCanvas: React.FC<ConfettiCanvasProps> = ({
  burstKey,
  durationMs = DEFAULT_CONFETTI_DURATION_MS,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isActive, setIsActive] = useState(false);

  // Activate the canvas element whenever a new burst is requested
  useEffect(() => {
    if (burstKey <= 0) {
      setIsActive(false);
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!shouldPlayConfetti(prefersReducedMotion)) {
      setIsActive(false);
      return;
    }

    setIsActive(true);
  }, [burstKey]);

  // Run particle physics + canvas rendering once <canvas> is mounted in DOM
  useEffect(() => {
    if (!isActive || burstKey <= 0) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setIsActive(false);
      return;
    }

    let cancelled = false;
    let rafId = 0;

    const syncCanvasSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { w, h };
    };

    let viewport = syncCanvasSize();
    const particles = createConfettiBurst(viewport.w, viewport.h, {
      durationMs,
      count: viewport.w < 640 ? 76 : 112,
    });

    const handleResize = () => {
      viewport = syncCanvasSize();
    };
    window.addEventListener('resize', handleResize);

    const startTime = performance.now();
    let prevTime = startTime;

    const tick = (now: number) => {
      if (cancelled) return;
      const elapsedMs = now - startTime;
      const dtMs = now - prevTime;
      prevTime = now;

      const { activeCount } = stepConfettiParticles(particles, dtMs, elapsedMs, durationMs);
      ctx.clearRect(0, 0, viewport.w, viewport.h);

      for (const p of particles) {
        if (p.opacity <= 0.01) continue;
        if (p.y > viewport.h + 40 || p.x < -60 || p.x > viewport.w + 60) continue;

        ctx.save();
        ctx.globalAlpha = p.opacity;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;

        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.48, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === 'ribbon') {
          const tilt = 0.45 + 0.55 * Math.abs(Math.cos(p.flutterPhase));
          ctx.scale(1, tilt);
          ctx.fillRect(-p.size * 0.8, -p.size * 0.28, p.size * 1.6, p.size * 0.56);
        } else {
          const tilt = 0.35 + 0.65 * Math.abs(Math.cos(p.flutterPhase));
          ctx.scale(tilt, 1);
          ctx.fillRect(-p.size * 0.55, -p.size * p.aspect * 0.55, p.size * 1.1, p.size * p.aspect * 1.1);
        }

        ctx.restore();
      }

      if (elapsedMs < durationMs && activeCount > 0) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, viewport.w, viewport.h);
        setIsActive(false);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, [isActive, burstKey, durationMs]);

  if (!isActive) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="confetti-canvas"
      data-burst-id={burstKey}
      data-active="true"
      className="fixed inset-0 z-50 pointer-events-none w-full h-full"
    />
  );
};
