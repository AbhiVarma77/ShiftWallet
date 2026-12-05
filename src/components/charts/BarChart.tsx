import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Rect, Text as SvgText } from 'react-native-svg';

import { useTheme } from '@/theme/ThemeProvider';

export interface Bar {
  key: string;
  label: string;
  value: number;
  /** Text above the bar, e.g. "£68". */
  valueLabel: string;
  /** Spoken description, e.g. "Monday: £68.40, 6 hours". */
  detail: string;
  muted?: boolean; // e.g. future days in an in-progress period
}

const LABEL_SPACE = 20; // room for the value label above the tallest bar
const AXIS_SPACE = 22; // room for x labels below

/** Bar chart: tallest bar navy, the rest muted, value above each bar and labels below. */
export function BarChart({ bars, height = 180, summary }: { bars: Bar[]; height?: number; summary: string }) {
  const t = useTheme();
  const [width, setWidth] = useState(0);
  const max = Math.max(0, ...bars.map((b) => b.value));
  const plot = height - LABEL_SPACE - AXIS_SPACE;
  const slot = bars.length ? width / bars.length : 0;
  const barW = Math.min(36, slot * 0.62);
  const font = t.fonts.medium;

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={`${summary}. ${bars.map((b) => b.detail).join('. ')}`}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={{ height, width: '100%' }}>
      {width > 0 && (
        <Svg width={width} height={height}>
          {bars.map((b, i) => {
            const h = max > 0 && b.value > 0 ? Math.max(4, (b.value / max) * plot) : 3;
            const x = i * slot + (slot - barW) / 2;
            const y = LABEL_SPACE + plot - h;
            const top = max > 0 && b.value === max;
            const fill = b.value === 0 ? t.colors.border : top ? t.colors.accent : t.colors.barMuted;
            return (
              <Rect key={b.key} x={x} y={y} width={barW} height={h} rx={Math.min(8, barW / 3)} fill={fill} opacity={b.muted ? 0.45 : 1} />
            );
          })}
          {bars.map((b, i) => {
            const h = max > 0 && b.value > 0 ? Math.max(4, (b.value / max) * plot) : 3;
            const cx = i * slot + slot / 2;
            return (
              <SvgText
                key={`${b.key}-v`}
                x={cx}
                y={LABEL_SPACE + plot - h - 6}
                fontSize={11}
                fontFamily={font}
                fill={b.value === max && max > 0 ? t.colors.accent : t.colors.textTertiary}
                textAnchor="middle">
                {b.value > 0 ? b.valueLabel : ''}
              </SvgText>
            );
          })}
          {bars.map((b, i) => (
            <SvgText key={`${b.key}-x`} x={i * slot + slot / 2} y={height - 6} fontSize={12} fontFamily={font} fill={t.colors.textTertiary} textAnchor="middle">
              {b.label}
            </SvgText>
          ))}
        </Svg>
      )}
    </View>
  );
}
