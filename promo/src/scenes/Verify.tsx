import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {COLORS, MONO} from '../theme';
import {Eyebrow, Headline, Rise, Window, Words} from '../ui';

const COMMAND = '/pr-web-verify 54';
export const TYPE_FROM = 14;
export const LINE_FROM = 56;
export const LINE_GAP = 14;

const LINES: [string, string][] = [
  ['App:       web (port 5183)', COLORS.text],
  ['Verdict:   browser-verifiable', COLORS.after],
  ['Class:     journey', COLORS.text],
  ['Scenarios: /discover, desktop and iPhone 13', COLORS.text],
  ['', COLORS.text],
  ['● recorded 01-discover-before.mp4   10.0 s', COLORS.muted],
  ['● recorded 01-discover-after.mp4    10.1 s', COLORS.muted],
  ['✓ frames read back: rows show rank and match %', COLORS.after],
  ['✓ PR #54 · Screenshots / Videos filled', COLORS.after],
];

export const VERIFY_LINES = LINES.length;

export const Verify: React.FC = () => {
  const frame = useCurrentFrame();
  const typed = Math.max(0, Math.min(COMMAND.length, Math.floor((frame - TYPE_FROM) * 0.75)));
  const caret = frame % 16 < 8;
  return (
    <AbsoluteFill style={{background: COLORS.ink, flexDirection: 'row', alignItems: 'center'}}>
      <div style={{width: 760, paddingLeft: 120}}>
        <Rise delay={4}>
          <Eyebrow>pr-web-verify</Eyebrow>
        </Rise>
        <Headline size={72}>
          <Words text="Proves it in a real browser." delay={10} />
        </Headline>
        <Rise delay={40}>
          <Headline size={36} color={COLORS.muted} style={{fontWeight: 500, marginTop: 26}}>
            Before and after, same route, same viewport, same data.
          </Headline>
        </Rise>
      </div>
      <Rise delay={0} style={{marginLeft: 40}}>
        <Window width={980} height={640} dark>
          <div style={{padding: '34px 40px', fontFamily: MONO, fontSize: 27, lineHeight: 1.55}}>
            <div style={{color: COLORS.text}}>
              <span style={{color: COLORS.accent}}>&gt; </span>
              {COMMAND.slice(0, typed)}
              <span style={{opacity: typed < COMMAND.length && caret ? 1 : 0}}>▍</span>
            </div>
            <div style={{height: 18}} />
            {LINES.map(([text, color], i) => {
              const at = LINE_FROM + i * LINE_GAP;
              const shown = frame >= at;
              return (
                <div
                  key={i}
                  style={{
                    color,
                    whiteSpace: 'pre',
                    minHeight: '1.55em',
                    opacity: shown ? 1 : 0,
                    transform: `translateX(${shown ? 0 : -12}px)`,
                  }}
                >
                  {text}
                </div>
              );
            })}
          </div>
        </Window>
      </Rise>
    </AbsoluteFill>
  );
};
