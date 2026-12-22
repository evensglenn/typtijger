// Zachte geluidjes, rechtstreeks gemaakt met de Web Audio API (geen geluidsbestanden nodig)

let context: AudioContext | null = null;

function audio(): AudioContext | null {
  try {
    context ??= new AudioContext();
    if (context.state === 'suspended') void context.resume();
    return context;
  } catch {
    return null;
  }
}

function tone(frequency: number, startIn: number, duration: number, volume = 0.08, type: OscillatorType = 'sine') {
  const ctx = audio();
  if (!ctx) return;
  const start = ctx.currentTime + startIn;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = frequency;
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration);
}

export const sounds = {
  /** Kort, laag tikje bij een fout */
  wrong: () => tone(180, 0, 0.12, 0.06, 'triangle'),
  /** Woord gevangen in Woordenregen */
  caught: () => tone(660, 0, 0.12, 0.06),
  /** Einde van een ronde */
  done: () => {
    tone(523, 0, 0.15);
    tone(784, 0.12, 0.25);
  },
  /** Drie sterren of een nieuwe tijgerfase */
  party: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.1, 0.3, 0.07)),
};
