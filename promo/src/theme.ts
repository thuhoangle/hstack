export const VIDEO = {width: 1920, height: 1080, fps: 30};

export const FONT =
  '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Arial, sans-serif';
export const MONO = '"SF Mono", Menlo, monospace';

export const COLORS = {
  ink: '#0d0f14',
  panel: '#161a22',
  line: '#2a303b',
  text: '#f4f1ec',
  muted: '#9a968f',
  before: '#e0716a',
  after: '#62c48a',
  accent: '#8fb8ff',
};

export const OVERLAP = 12;

// Every boundary sits on a beat of the 120 BPM soundtrack (15 frames at 30 fps).
export const SCENES = {
  hook: {from: 0, duration: 150},
  verify: {from: 150, duration: 240},
  table: {from: 390, duration: 180},
  showcase: {from: 570, duration: 330},
  brief: {from: 900, duration: 210},
  outro: {from: 1110, duration: 165},
};

export type SceneKey = keyof typeof SCENES;

export const TOTAL_FRAMES = SCENES.outro.from + SCENES.outro.duration;
