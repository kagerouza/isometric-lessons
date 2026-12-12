import { AnimatePresence } from "motion/react";
import {
  IsoBlock,
  IsoGrid,
  IsoPad,
  IsoRing,
  viewBoxFor,
  type ShadeName,
} from "../../../iso";
import { ROW_NAMES, type Segment, type Step } from "./steps";

/*
 * Floor plan (world units), 11 × 9. A waterfall chart lying on the floor: time runs along +x from x 2.0
 * (1 ms = 0.0085 units, so 1000 ms = 8.5), one row per request along +y. Row names sit on thin plates at the left;
 * the tick row lies in front of the last request, so no bar covers it.
 *
 *   ticks        y 7.2..7.5
 *   rows         y 0.9 + row × 0.62 (d 0.45), rows 0–9
 *   names        x 0.4..1.8
 */
const COLS = 11;
const ROWS = 9;
const X0 = 2.0;
const U = 0.0085;
const X = (ms: number) => X0 + ms * U;
const ROW_Y = (row: number) => 0.9 + row * 0.62;

const TONE: Record<Segment["kind"], ShadeName> = {
  queued: "neutral",
  wait: "webapi",
  download: "macro",
};

export function Scene({ step }: { step: Step }) {
  const { segments, focus } = step;
  const queued = segments.filter(
    (seg) => seg.kind === "queued" && focus.includes(seg.id),
  );
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 1)}
      className="h-auto w-full"
      role="img"
      aria-label={
        segments.length
          ? segments
              .map(
                (seg) =>
                  `${ROW_NAMES[seg.row]} ${seg.kind} ${seg.from}–${seg.to} ms`,
              )
              .join(", ")
          : "An empty waterfall: one row per request, time to the right"
      }
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad
        x={0.3}
        y={0.25}
        w={10.4}
        d={7.4}
        tone="macro"
        label="one origin · HTTP/1.1"
        active={false}
      />

      {ROW_NAMES.map((name, row) => (
        <IsoBlock
          key={`name-${name}`}
          at={{ x: 0.4, y: ROW_Y(row), z: 0 }}
          w={1.4}
          d={0.45}
          h={0.05}
          tone="neutral"
          label={name}
          labelOn="top"
        />
      ))}

      {queued.map((seg) => (
        <IsoRing
          key={`ring-${seg.id}`}
          cx={X(seg.from) + 0.5}
          cy={ROW_Y(seg.row) + 0.22}
          r={0.55}
          spinning={false}
          tone="alert"
        />
      ))}

      <AnimatePresence>
        {[...segments]
          .sort((a, b) => a.row - b.row || a.from - b.from)
          .map((seg) => (
            <IsoBlock
              key={seg.id}
              at={{ x: X(seg.from) + 0.02, y: ROW_Y(seg.row), z: 0 }}
              w={(seg.to - seg.from) * U - 0.04}
              d={0.45}
              h={seg.kind === "queued" ? 0.1 : 0.3}
              tone={TONE[seg.kind]}
              active={focus.includes(seg.id)}
              enterFrom={{ x: 0, y: 0, z: 1 }}
              exitTo={{ x: 0, y: 0, z: 1 }}
            />
          ))}
      </AnimatePresence>

      {[0, 500, 1000].map((ms) => (
        <IsoBlock
          key={`tick-${ms}`}
          at={{ x: X(ms) - 0.55, y: 7.2, z: 0 }}
          w={1.1}
          d={0.3}
          h={0.03}
          tone="neutral"
          label={`${ms} ms`}
          labelOn="top"
        />
      ))}
    </svg>
  );
}
