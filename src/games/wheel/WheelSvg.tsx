import Svg, { Circle, G, Path, Text as SvgText } from 'react-native-svg';

import { ink, playerColors, textOn } from '@/theme/colors';
import { fonts } from '@/theme/type';

/** Segment colours: cycle the palette, never letting the last slice match the first. */
export function segmentColor(i: number, n: number): string {
  const len = playerColors.length;
  if (i === n - 1 && n > 1 && n % len === 1) return playerColors[(i + 2) % len];
  return playerColors[i % len];
}

function point(cx: number, r: number, deg: number) {
  const rad = (deg * Math.PI) / 180;
  return { x: cx + r * Math.sin(rad), y: cx - r * Math.cos(rad) };
}

function truncate(label: string, max: number) {
  return label.length > max ? label.slice(0, max - 1).trimEnd() + '…' : label;
}

/** A static wheel. Spin it by rotating its container. Segment 0 starts at 12 o'clock. */
export function WheelSvg({ options, size, showLabels = true }: { options: string[]; size: number; showLabels?: boolean }) {
  const line = size > 160 ? 3 : 2;
  const n = Math.max(options.length, 1);
  const c = size / 2;
  const R = c - 4;
  const seg = 360 / n;
  const fontSize = Math.max(9, Math.min(17, (size / 22) * Math.min(1, 10 / n) + 6));
  const maxChars = Math.round((R * 0.78) / (fontSize * 0.55));

  return (
    <Svg width={size} height={size}>
      <Circle cx={c} cy={c} r={c - line / 2} fill={ink} />
      {options.map((label, i) => {
        const start = i * seg;
        const end = (i + 1) * seg;
        const a = point(c, R, start);
        const b = point(c, R, end);
        const large = seg > 180 ? 1 : 0;
        const fill = segmentColor(i, n);
        const mid = start + seg / 2;
        return (
          <G key={i}>
            <Path
              d={`M ${c} ${c} L ${a.x} ${a.y} A ${R} ${R} 0 ${large} 1 ${b.x} ${b.y} Z`}
              fill={fill}
              stroke={ink}
              strokeWidth={line}
              strokeLinejoin="round"
            />
            {showLabels && (
              // Rotate so +x points along the slice's middle, then write outward from the hub.
              <SvgText
                x={c + R * 0.58}
                y={c + fontSize * 0.35}
                fill={textOn(fill)}
                fontSize={fontSize}
                fontFamily={fonts.bodyBold}
                textAnchor="middle"
                transform={`rotate(${mid - 90} ${c} ${c})`}>
                {truncate(label, maxChars)}
              </SvgText>
            )}
          </G>
        );
      })}
    </Svg>
  );
}
