import {AbsoluteFill, OffthreadVideo, staticFile} from 'remotion';
import {COLORS} from '../theme';
import {Eyebrow, Headline, Rise, Words} from '../ui';

// The 2160x2160 showcase, cropped to its two windows and pills; the scene's headline replaces its caption.
const SOURCE = 2160;
const CROP = {x: 80, y: 740, width: 2000, height: 1000};
const BOX_W = 1500;
const SCALE = BOX_W / CROP.width;

export const Showcase: React.FC = () => (
  <AbsoluteFill style={{background: COLORS.ink, alignItems: 'center', paddingTop: 64}}>
    <Rise delay={4}>
      <Eyebrow>showcase</Eyebrow>
    </Rise>
    <Headline size={68}>
      <Words text="Shows what changed, side by side." delay={10} />
    </Headline>
    <Rise delay={0} style={{marginTop: 40}}>
      <div
        style={{
          position: 'relative',
          width: BOX_W,
          height: CROP.height * SCALE,
          borderRadius: 24,
          overflow: 'hidden',
          background: '#f9f9f9',
        }}
      >
        <OffthreadVideo
          src={staticFile('footage/pr-54/showcase-discover-ledger.mp4')}
          muted
          style={{
            position: 'absolute',
            width: SOURCE * SCALE,
            height: SOURCE * SCALE,
            left: -CROP.x * SCALE,
            top: -CROP.y * SCALE,
          }}
        />
      </div>
    </Rise>
  </AbsoluteFill>
);
