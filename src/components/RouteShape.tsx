import { useMemo, useState } from 'react';
import { LayoutChangeEvent, StyleSheet, View, ViewStyle } from 'react-native';
import { LatLon } from '../lib/runTypes';
import { run } from '../lib/runTheme';

/**
 * Ritar rutten som en enkel linjeform utan karta. Används som miniatyr i listor
 * (snabbt, ingen nätverkstrafik) och som ersättning för kartan på webben.
 */
export function RouteShape({
  route,
  style,
  stroke = 3,
  color = run.route,
  maxPoints = 160,
}: {
  route: LatLon[][];
  style?: ViewStyle;
  stroke?: number;
  color?: string;
  maxPoints?: number;
}) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  const onLayout = (e: LayoutChangeEvent) =>
    setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height });

  const shapes = useMemo(() => project(route, size.w, size.h, maxPoints, stroke * 2 + 4), [route, size, maxPoints, stroke]);

  return (
    <View style={[styles.box, style]} onLayout={onLayout}>
      {shapes.lines.map((l, i) => (
        <View
          key={i}
          style={{
            position: 'absolute',
            left: l.cx - l.len / 2,
            top: l.cy - stroke / 2,
            width: l.len,
            height: stroke,
            borderRadius: stroke / 2,
            backgroundColor: color,
            transform: [{ rotate: `${l.angle}rad` }],
          }}
        />
      ))}
      {shapes.start && <Dot x={shapes.start.x} y={shapes.start.y} color={run.start} size={stroke * 3} />}
      {shapes.end && <Dot x={shapes.end.x} y={shapes.end.y} color={run.finish} size={stroke * 3} />}
    </View>
  );
}

function Dot({ x, y, color, size }: { x: number; y: number; color: string; size: number }) {
  return (
    <View
      style={{
        position: 'absolute',
        left: x - size / 2,
        top: y - size / 2,
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: color,
        borderWidth: 2,
        borderColor: '#0f1115',
      }}
    />
  );
}

type Line = { cx: number; cy: number; len: number; angle: number };

function project(route: LatLon[][], w: number, h: number, maxPoints: number, pad: number) {
  const all = route.flat();
  if (w === 0 || h === 0 || all.length < 2) return { lines: [] as Line[], start: null, end: null };

  const lat0 = all.reduce((a, p) => a + p.latitude, 0) / all.length;
  const k = Math.cos((lat0 * Math.PI) / 180);
  const xs = all.map((p) => p.longitude * k);
  const ys = all.map((p) => p.latitude);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const spanX = Math.max(maxX - minX, 1e-6);
  const spanY = Math.max(maxY - minY, 1e-6);
  const scale = Math.min((w - pad * 2) / spanX, (h - pad * 2) / spanY);
  const offX = (w - spanX * scale) / 2;
  const offY = (h - spanY * scale) / 2;
  const toXY = (p: LatLon) => ({
    x: offX + (p.longitude * k - minX) * scale,
    y: offY + (maxY - p.latitude) * scale,
  });

  const step = Math.max(1, Math.ceil(all.length / maxPoints));
  const lines: Line[] = [];
  for (const seg of route) {
    const pts = seg.filter((_, i) => i % step === 0 || i === seg.length - 1).map(toXY);
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1];
      const b = pts[i];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.sqrt(dx * dx + dy * dy);
      if (len < 0.5) continue;
      // lite överlapp så att skarvarna blir mjuka
      lines.push({ cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, len: len + 1.5, angle: Math.atan2(dy, dx) });
    }
  }
  return { lines, start: toXY(all[0]), end: toXY(all[all.length - 1]) };
}

const styles = StyleSheet.create({
  box: { overflow: 'hidden' },
});
