import {AbsoluteFill, Sequence} from 'remotion';
import {Brief} from './scenes/Brief';
import {Hook} from './scenes/Hook';
import {Outro} from './scenes/Outro';
import {Showcase} from './scenes/Showcase';
import {Table} from './scenes/Table';
import {Verify} from './scenes/Verify';
import {Soundtrack} from './sound';
import {COLORS, OVERLAP, SCENES, type SceneKey} from './theme';
import {SceneShell} from './ui';

const ORDER: [SceneKey, React.FC, [number, number]][] = [
  ['hook', Hook, [50, 50]],
  ['verify', Verify, [72, 50]],
  ['table', Table, [50, 60]],
  ['showcase', Showcase, [72, 50]],
  ['brief', Brief, [74, 50]],
  ['outro', Outro, [50, 50]],
];

export const Promo: React.FC = () => (
  <AbsoluteFill style={{background: COLORS.ink}}>
    {ORDER.map(([key, Scene, origin], i) => {
      const {from, duration} = SCENES[key];
      const last = i === ORDER.length - 1;
      return (
        <Sequence
          key={key}
          name={key}
          from={from}
          durationInFrames={duration + (last ? 0 : OVERLAP)}
          premountFor={30}
        >
          <SceneShell duration={last ? duration + OVERLAP : duration} enter={i > 0} origin={origin}>
            <Scene />
          </SceneShell>
        </Sequence>
      );
    })}
    <Soundtrack />
  </AbsoluteFill>
);
