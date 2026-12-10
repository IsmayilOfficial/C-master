export type SoundEffectKind = 'quizCorrect' | 'lessonComplete' | 'achievementUnlock';

export interface SoundNote {
  frequency: number;
  delayMs: number;
  durationMs: number;
  gain: number;
  wave: OscillatorType;
}

const SOUND_PRESETS: Record<SoundEffectKind, SoundNote[]> = {
  quizCorrect: [
    { frequency: 587.33, delayMs: 0, durationMs: 120, gain: 0.11, wave: 'triangle' },
    { frequency: 880.0, delayMs: 90, durationMs: 200, gain: 0.12, wave: 'sine' },
  ],
  lessonComplete: [
    { frequency: 523.25, delayMs: 0, durationMs: 130, gain: 0.11, wave: 'triangle' },
    { frequency: 659.25, delayMs: 85, durationMs: 130, gain: 0.11, wave: 'triangle' },
    { frequency: 783.99, delayMs: 170, durationMs: 150, gain: 0.12, wave: 'triangle' },
    { frequency: 1046.5, delayMs: 260, durationMs: 340, gain: 0.14, wave: 'sine' },
  ],
  achievementUnlock: [
    { frequency: 783.99, delayMs: 0, durationMs: 120, gain: 0.1, wave: 'triangle' },
    { frequency: 987.77, delayMs: 80, durationMs: 120, gain: 0.1, wave: 'triangle' },
    { frequency: 1174.66, delayMs: 160, durationMs: 140, gain: 0.11, wave: 'sine' },
    { frequency: 1567.98, delayMs: 250, durationMs: 420, gain: 0.14, wave: 'sine' },
    { frequency: 783.99, delayMs: 250, durationMs: 380, gain: 0.07, wave: 'sine' },
  ],
};

let sharedAudioContext: AudioContext | null = null;
const recentPlayedEffects: SoundEffectKind[] = [];

export function getSoundPresetNotes(kind: SoundEffectKind): SoundNote[] {
  return SOUND_PRESETS[kind].map((note) => ({ ...note }));
}

export function getRecentSoundEffects(): SoundEffectKind[] {
  return [...recentPlayedEffects];
}

export function clearRecentSoundEffects(): void {
  recentPlayedEffects.length = 0;
}

function getOrCreateAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedAudioContext || sharedAudioContext.state === 'closed') {
    try {
      sharedAudioContext = new AudioCtx();
    } catch {
      return null;
    }
  }
  return sharedAudioContext;
}

export function playSoundEffect(kind: SoundEffectKind, enabled: boolean): boolean {
  if (!enabled) return false;

  recentPlayedEffects.push(kind);
  if (recentPlayedEffects.length > 20) {
    recentPlayedEffects.shift();
  }

  const ctx = getOrCreateAudioContext();
  if (!ctx) return false;

  try {
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }

    const baseTime = ctx.currentTime + 0.01;
    const notes = SOUND_PRESETS[kind];

    for (const note of notes) {
      const start = baseTime + note.delayMs / 1000;
      const end = start + note.durationMs / 1000;

      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.type = note.wave;
      osc.frequency.setValueAtTime(note.frequency, start);

      gainNode.gain.setValueAtTime(0.0001, start);
      gainNode.gain.linearRampToValueAtTime(note.gain, start + 0.012);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, end);

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start(start);
      osc.stop(end + 0.02);
    }

    return true;
  } catch {
    return false;
  }
}
