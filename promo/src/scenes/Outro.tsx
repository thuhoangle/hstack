import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {COLORS, MONO} from '../theme';
import {Headline, Rise, Words} from '../ui';

const INSTALL = 'npx skills add thuhoangle/hstack';
export const INSTALL_FROM = 34;

export const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const typed = Math.max(0, Math.min(INSTALL.length, Math.floor((frame - INSTALL_FROM) * 1.3)));
  const caret = frame % 16 < 8;
  return (
    <AbsoluteFill style={{background: COLORS.ink, justifyContent: 'center', alignItems: 'center'}}>
      <Rise delay={2}>
        <Headline size={150}>hstack</Headline>
      </Rise>
      <Headline size={42} color={COLORS.muted} style={{fontWeight: 500, marginTop: 14}}>
        <Words text="Agent skills that show your reviewer the UI change." delay={12} stagger={1} />
      </Headline>
      <div
        style={{
          marginTop: 64,
          fontFamily: MONO,
          fontSize: 44,
          color: COLORS.text,
          background: COLORS.panel,
          border: `2px solid ${COLORS.line}`,
          borderRadius: 16,
          padding: '22px 40px',
          minWidth: 960,
        }}
      >
        <span style={{color: COLORS.accent}}>$ </span>
        {INSTALL.slice(0, typed)}
        <span style={{opacity: caret ? 1 : 0}}>▍</span>
      </div>
      <Rise delay={80}>
        <Headline size={30} color={COLORS.muted} style={{fontWeight: 500, marginTop: 40}}>
          github.com/thuhoangle/hstack · Claude Code, Codex, Cursor and more · MIT
        </Headline>
      </Rise>
    </AbsoluteFill>
  );
};
