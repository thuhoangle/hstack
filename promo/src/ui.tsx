import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {COLORS, FONT, MONO, OVERLAP} from './theme';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const SceneShell: React.FC<{
  duration: number;
  enter: boolean;
  origin: [number, number];
  children: React.ReactNode;
}> = ({duration, enter, origin, children}) => {
  const frame = useCurrentFrame();
  const reveal = enter
    ? interpolate(frame, [0, OVERLAP], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)})
    : 1;
  const exit = interpolate(frame, [duration - 2, duration + OVERLAP], [0, 1], clamp);
  const scale = (1 + (1 - reveal) * 0.08) * (1 - exit * 0.06);
  return (
    <AbsoluteFill
      style={{
        clipPath: reveal < 1 ? `circle(${reveal * 130}% at ${origin[0]}% ${origin[1]}%)` : undefined,
        transform: `scale(${scale})`,
        filter: exit > 0 ? `brightness(${1 - exit * 0.5})` : undefined,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

export const Rise: React.FC<{delay?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({
  delay = 0,
  children,
  style,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = spring({frame: frame - delay, fps, config: {damping: 200}, durationInFrames: 22});
  return (
    <div style={{...style, opacity: t, transform: `translateY(${(1 - t) * 28}px)`}}>{children}</div>
  );
};

export const Headline: React.FC<{
  children: React.ReactNode;
  size?: number;
  color?: string;
  style?: React.CSSProperties;
}> = ({children, size = 76, color = COLORS.text, style}) => (
  <div
    style={{
      fontFamily: FONT,
      fontWeight: 700,
      fontSize: size,
      letterSpacing: -size * 0.025,
      lineHeight: 1.08,
      color,
      ...style,
    }}
  >
    {children}
  </div>
);

export const Words: React.FC<{text: string; delay?: number; stagger?: number}> = ({
  text,
  delay = 0,
  stagger = 3,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <>
      {text.split(' ').map((word, i) => {
        const t = spring({frame: frame - delay - i * stagger, fps, config: {damping: 14, mass: 0.7}});
        return (
          <span
            key={`${word}-${i}`}
            style={{
              display: 'inline-block',
              marginRight: '0.25em',
              opacity: Math.min(t * 1.4, 1),
              transform: `translateY(${(1 - t) * 0.5}em) rotate(${(1 - t) * 6}deg)`,
              filter: `blur(${Math.max(0, 1 - t) * 10}px)`,
            }}
          >
            {word}
          </span>
        );
      })}
    </>
  );
};

export const Eyebrow: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div
    style={{
      display: 'inline-block',
      fontFamily: MONO,
      fontSize: 28,
      color: COLORS.accent,
      border: `2px solid ${COLORS.line}`,
      borderRadius: 999,
      padding: '8px 22px',
      marginBottom: 28,
    }}
  >
    {children}
  </div>
);

export const Window: React.FC<{
  width: number;
  height: number;
  dark?: boolean;
  children: React.ReactNode;
}> = ({width, height, dark = false, children}) => (
  <div
    style={{
      width,
      height,
      borderRadius: 18,
      overflow: 'hidden',
      background: dark ? COLORS.panel : '#ffffff',
      border: `2px solid ${COLORS.line}`,
      boxShadow: '0 40px 120px rgba(0,0,0,0.45)',
      display: 'flex',
      flexDirection: 'column',
    }}
  >
    <div
      style={{
        height: 44,
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        paddingLeft: 18,
        background: dark ? '#1d222c' : '#f1f1f3',
      }}
    >
      {['#ff5f57', '#febc2e', '#28c840'].map((c) => (
        <div key={c} style={{width: 14, height: 14, borderRadius: 7, background: c}} />
      ))}
    </div>
    <div style={{position: 'relative', flex: 1, overflow: 'hidden'}}>{children}</div>
  </div>
);

export const Pill: React.FC<{color: string; children: React.ReactNode}> = ({color, children}) => (
  <div
    style={{
      fontFamily: FONT,
      fontWeight: 600,
      fontSize: 26,
      color: '#fff',
      background: color,
      borderRadius: 999,
      padding: '6px 22px',
    }}
  >
    {children}
  </div>
);
