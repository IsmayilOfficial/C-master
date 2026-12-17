export type ConfettiShape = 'rect' | 'circle' | 'ribbon';

export interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  aspect: number;
  rotation: number;
  vRotation: number;
  flutterPhase: number;
  flutterSpeed: number;
  color: string;
  shape: ConfettiShape;
  opacity: number;
  gravity: number;
  drag: number;
}

export interface ConfettiBurstOptions {
  count?: number;
  durationMs?: number;
  originYRatio?: number;
  rng?: () => number;
}

export const CONFETTI_COLORS = [
  '#6366F1', // indigo-500
  '#8B5CF6', // violet-500
  '#A855F7', // purple-500
  '#38BDF8', // sky-400
  '#34D399', // emerald-400
  '#FBBF24', // amber-400
  '#F472B6', // pink-400
] as const;

const SHAPES: ConfettiShape[] = ['rect', 'ribbon', 'circle'];

export const DEFAULT_CONFETTI_DURATION_MS = 2400;

export function shouldPlayConfetti(prefersReducedMotion: boolean): boolean {
  return !prefersReducedMotion;
}

export function createConfettiBurst(
  viewportWidth: number,
  viewportHeight: number,
  options: ConfettiBurstOptions = {}
): ConfettiParticle[] {
  const width = Math.max(320, viewportWidth);
  const height = Math.max(320, viewportHeight);
  const count = Math.max(12, options.count ?? 96);
  const originY = height * (options.originYRatio ?? 0.72);
  const rng = options.rng ?? Math.random;

  const leftOriginX = width * 0.34;
  const rightOriginX = width * 0.66;
  const particles: ConfettiParticle[] = [];

  for (let i = 0; i < count; i++) {
    const fromLeft = i % 2 === 0;
    const originX = (fromLeft ? leftOriginX : rightOriginX) + (rng() - 0.5) * 48;
    // Aim upward and slightly inward/outward in a celebratory fan
    const baseAngle = fromLeft ? -Math.PI * 0.38 : -Math.PI * 0.62;
    const spread = (rng() - 0.5) * 0.85;
    const angle = baseAngle + spread;
    const speed = 460 + rng() * 520;

    particles.push({
      x: originX,
      y: originY + (rng() - 0.5) * 24,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 90,
      size: 6 + rng() * 6,
      aspect: 0.45 + rng() * 0.55,
      rotation: rng() * Math.PI * 2,
      vRotation: (rng() - 0.5) * 11,
      flutterPhase: rng() * Math.PI * 2,
      flutterSpeed: 4 + rng() * 5,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      shape: SHAPES[i % SHAPES.length],
      opacity: 1,
      gravity: 980 + rng() * 260,
      drag: 0.985 - rng() * 0.01,
    });
  }

  return particles;
}

export function stepConfettiParticles(
  particles: ConfettiParticle[],
  dtMs: number,
  elapsedMs: number,
  durationMs: number = DEFAULT_CONFETTI_DURATION_MS
): { activeCount: number } {
  const dt = Math.min(0.05, Math.max(0.001, dtMs / 1000));
  const dragScale = dt * 60;
  const fadeStartMs = durationMs * 0.62;
  const fadeSpanMs = Math.max(1, durationMs - fadeStartMs);
  const fadeFactor =
    elapsedMs <= fadeStartMs
      ? 1
      : Math.max(0, 1 - (elapsedMs - fadeStartMs) / fadeSpanMs);

  let activeCount = 0;

  for (const p of particles) {
    const damping = Math.pow(p.drag, dragScale);
    p.vx *= damping;
    p.vy = p.vy * damping + p.gravity * dt;

    p.flutterPhase += p.flutterSpeed * dt;
    const flutterDrift = Math.sin(p.flutterPhase) * 28 * dt;

    p.x += p.vx * dt + flutterDrift;
    p.y += p.vy * dt;
    p.rotation += p.vRotation * dt;
    p.opacity = fadeFactor;

    if (p.opacity > 0.01) {
      activeCount += 1;
    }
  }

  return { activeCount };
}
