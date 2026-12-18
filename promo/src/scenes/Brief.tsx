import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {COLORS} from '../theme';
import {Eyebrow, Headline, Rise, Window, Words} from '../ui';

const PAGE_W = 840;
const PAGE_H = (PAGE_W * 4200) / 2200;
const VIEW_H = 900 - 44;

export const Brief: React.FC = () => {
  const frame = useCurrentFrame();
  const scroll = interpolate(frame, [36, 190], [0, PAGE_H - VIEW_H], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  return (
    <AbsoluteFill style={{background: COLORS.ink, flexDirection: 'row', alignItems: 'center'}}>
      <div style={{width: 860, paddingLeft: 120}}>
        <Rise delay={4}>
          <Eyebrow>pr-artifact</Eyebrow>
        </Rise>
        <Headline size={72}>
          <Words text="The whole story on one page." delay={10} />
        </Headline>
        <Rise delay={44}>
          <Headline size={36} color={COLORS.muted} style={{fontWeight: 500, marginTop: 26}}>
            Why, what changed, how it was tested and the risk, in the PR's Artifacts tab.
          </Headline>
        </Rise>
      </div>
      <Rise delay={0} style={{marginLeft: 60}}>
        <Window width={PAGE_W} height={900}>
          <Img
            src={staticFile('stills/pr-artifact.png')}
            style={{width: PAGE_W, height: PAGE_H, transform: `translateY(${-scroll}px)`}}
          />
        </Window>
      </Rise>
    </AbsoluteFill>
  );
};
