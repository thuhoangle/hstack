import {AbsoluteFill, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, FONT} from '../theme';
import {Headline, Words} from '../ui';

const Bubble: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = spring({frame: frame - 78, fps, config: {damping: 13, mass: 0.8}});
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 22,
        marginTop: 70,
        opacity: Math.min(t * 1.5, 1),
        transform: `translateY(${(1 - t) * 40}px) scale(${0.9 + t * 0.1})`,
      }}
    >
      <div
        style={{
          width: 72,
          height: 72,
          borderRadius: 36,
          background: COLORS.accent,
          color: COLORS.ink,
          fontFamily: FONT,
          fontWeight: 700,
          fontSize: 34,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        R
      </div>
      <div
        style={{
          fontFamily: FONT,
          fontSize: 40,
          color: COLORS.text,
          background: COLORS.panel,
          border: `2px solid ${COLORS.line}`,
          borderRadius: 28,
          padding: '20px 34px',
        }}
      >
        can you add a screenshot? not sure what this looks like
      </div>
    </div>
  );
};

export const Hook: React.FC = () => (
  <AbsoluteFill style={{background: COLORS.ink, justifyContent: 'center', alignItems: 'center'}}>
    <Headline size={92}>
      <Words text="You changed the UI." delay={8} />
    </Headline>
    <Headline size={92} color={COLORS.muted}>
      <Words text="Your reviewer reads a diff." delay={34} />
    </Headline>
    <Bubble />
  </AbsoluteFill>
);
