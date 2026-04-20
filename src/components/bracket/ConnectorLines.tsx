import { useEffect, useRef, useState } from 'react';
import type { Match } from '../../types/tournament';

interface Line {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  xMid: number;
}

interface ConnectorLinesProps {
  matches: Match[];
  containerRef: React.RefObject<HTMLDivElement | null>;
  color?: string;
}

export function ConnectorLines({
  matches,
  containerRef,
  color = '#2a2a3a',
}: ConnectorLinesProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const [svgSize, setSvgSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const compute = () => {
      const container = containerRef.current;
      if (!container) return;
      const containerRect = container.getBoundingClientRect();

      const matchById = new Map(matches.map((m) => [m.id, m]));
      const newLines: Line[] = [];

      for (const match of matches) {
        if (!match.winnerAdvancesToMatchId) continue;
        if (match.bracket === 'grand-finals') continue;

        const srcEl = container.querySelector(
          `[data-match-id="${match.id}"]`
        ) as HTMLElement | null;
        const dstEl = container.querySelector(
          `[data-match-id="${match.winnerAdvancesToMatchId}"]`
        ) as HTMLElement | null;

        if (!srcEl || !dstEl) continue;

        const srcRect = srcEl.getBoundingClientRect();
        const dstRect = dstEl.getBoundingClientRect();

        const x1 = srcRect.right - containerRect.left;
        const y1 = srcRect.top + srcRect.height / 2 - containerRect.top;
        const x2 = dstRect.left - containerRect.left;
        const y2 = dstRect.top + dstRect.height / 2 - containerRect.top;
        const xMid = (x1 + x2) / 2;

        // Sanity check — skip if same target match referenced by another
        const existing = newLines.find(
          (l) =>
            Math.abs(l.x2 - x2) < 1 &&
            Math.abs(l.y2 - y2) < 1
        );

        // Determine which slot this feeds (top or bottom) for the vertical line
        const targetMatch = matchById.get(match.winnerAdvancesToMatchId);
        const isPlayer1Slot = targetMatch?.winnerSlot === 'player1' ||
          (match.winnerSlot === 'player1');

        void existing;
        void isPlayer1Slot;

        newLines.push({ x1, y1, x2, y2, xMid });
      }

      setSvgSize({
        w: containerRect.width,
        h: containerRect.height,
      });
      setLines(newLines);
    };

    compute();
    const ro = new ResizeObserver(compute);
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, [matches, containerRef]);

  if (!lines.length) return null;

  return (
    <svg
      ref={svgRef}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: svgSize.w,
        height: svgSize.h,
        pointerEvents: 'none',
        overflow: 'visible',
      }}
    >
      {lines.map((l, i) => (
        <path
          key={i}
          d={`M ${l.x1} ${l.y1} H ${l.xMid} V ${l.y2} H ${l.x2}`}
          stroke={color}
          strokeWidth={1.5}
          fill="none"
        />
      ))}
    </svg>
  );
}
