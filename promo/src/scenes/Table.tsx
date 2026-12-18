import {AbsoluteFill, OffthreadVideo, staticFile} from 'remotion';
import {COLORS, FONT} from '../theme';
import {Headline, Pill, Rise, Words} from '../ui';

const CLIP_FROM = 51;

const Cell: React.FC<{src: string; label: string; color: string; delay: number}> = ({
  src,
  label,
  color,
  delay,
}) => (
  <Rise delay={delay} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22}}>
    <div style={{width: 704, height: 440, borderRadius: 12, overflow: 'hidden', border: `2px solid ${COLORS.line}`}}>
      <OffthreadVideo src={staticFile(src)} startFrom={CLIP_FROM} muted style={{width: '100%', height: '100%'}} />
    </div>
    <Pill color={color}>{label}</Pill>
  </Rise>
);

export const Table: React.FC = () => (
  <AbsoluteFill style={{background: COLORS.ink, alignItems: 'center', paddingTop: 110}}>
    <Headline size={68}>
      <Words text="The evidence lands in the PR." delay={6} />
    </Headline>
    <Rise delay={22}>
      <div
        style={{
          marginTop: 30,
          fontFamily: FONT,
          fontSize: 30,
          color: COLORS.muted,
        }}
      >
        ### Screenshots / Videos · Discover, desktop 1440×900
      </div>
    </Rise>
    <div style={{display: 'flex', gap: 56, marginTop: 56}}>
      <Cell src="footage/pr-54/01-discover-before.mp4" label="Before" color={COLORS.before} delay={28} />
      <Cell src="footage/pr-54/01-discover-after.mp4" label="After" color={COLORS.after} delay={36} />
    </div>
  </AbsoluteFill>
);
