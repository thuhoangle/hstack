import {Audio, Sequence, staticFile} from 'remotion';
import {INSTALL_FROM} from './scenes/Outro';
import {LINE_FROM, LINE_GAP, TYPE_FROM, VERIFY_LINES} from './scenes/Verify';
import {SCENES, type SceneKey} from './theme';

type Cue = {at: number; name: string; volume: number};

const s = (key: SceneKey, offset: number) => SCENES[key].from + offset;

const TRANSITIONS: SceneKey[] = ['verify', 'table', 'showcase', 'brief', 'outro'];

export const CUES: Cue[] = [
  {at: 0, name: 'shimmer', volume: 0.5},
  ...TRANSITIONS.map((key) => ({at: s(key, -6), name: 'whoosh', volume: 0.45})),
  {at: s('hook', 78), name: 'drop', volume: 0.6},
  ...[0, 4, 8, 12].map((i) => ({at: s('verify', TYPE_FROM + i * 2), name: 'click', volume: 0.5})),
  {at: s('verify', TYPE_FROM + 26), name: 'click', volume: 0.9},
  ...Array.from({length: VERIFY_LINES}, (_, i) => ({
    at: s('verify', LINE_FROM + i * LINE_GAP),
    name: 'tick',
    volume: 0.35,
  })),
  {at: s('verify', LINE_FROM + (VERIFY_LINES - 1) * LINE_GAP + 2), name: 'chime', volume: 0.5},
  {at: s('table', 28), name: 'pop', volume: 0.6},
  {at: s('table', 36), name: 'pop', volume: 0.6},
  {at: s('showcase', 4), name: 'clink', volume: 0.5},
  {at: s('brief', 36), name: 'whoosh', volume: 0.3},
  {at: s('outro', 0), name: 'stab', volume: 0.55},
  {at: s('outro', INSTALL_FROM + 26), name: 'click', volume: 0.9},
  {at: s('outro', INSTALL_FROM + 28), name: 'shimmer', volume: 0.3},
];

const MUSIC_VOLUME = 0.7;
const DUCK_DEPTH = 0.35;
const DUCK = {attack: 3, hold: 10, release: 14};
const DUCKED_CUES = CUES.filter((cue) => cue.name !== 'whoosh').map((cue) => cue.at);

export function musicVolume(frame: number): number {
  let duck = 0;
  for (const at of DUCKED_CUES) {
    const d = frame - at;
    if (d < -DUCK.attack || d > DUCK.hold + DUCK.release) continue;
    const amount =
      d < 0 ? 1 + d / DUCK.attack : d <= DUCK.hold ? 1 : 1 - (d - DUCK.hold) / DUCK.release;
    duck = Math.max(duck, amount);
  }
  return MUSIC_VOLUME * (1 - DUCK_DEPTH * duck);
}

export const Soundtrack: React.FC = () => (
  <>
    <Audio src={staticFile('audio/music.wav')} volume={musicVolume} />
    {CUES.map((cue, i) => (
      <Sequence key={`${cue.name}-${i}`} from={cue.at} layout="none">
        <Audio src={staticFile(`audio/${cue.name}.wav`)} volume={cue.volume} />
      </Sequence>
    ))}
  </>
);
