import { AnimatePresence } from "motion/react";
import {
  IsoBlock,
  IsoGrid,
  IsoPad,
  viewBoxFor,
  type ShadeName,
} from "../../../iso";
import type { Bar, Run, Step } from "./steps";

/*
 * Floor plan (world units), 11 × 10. Time runs along +x: 100 ms = 2.3 units from x 0.6. Two timelines, the for loop
 * behind and Promise.all in front, each with three lanes (requests a, b, c) and a tick row; the total sits to the
 * right of each timeline.
 *
 *   one by one     pad x 0.3..7.9, y 0.3..3.8   lanes y + 0.3 + lane × 0.95 (d 0.75), ticks y + 3.05
 *   together       pad x 0.3..7.9, y 5.2..8.7 (the gap in front of one by one holds that pad's name)
 *   totals         x 8.3..10.6, beside each pad's middle lane
 */
const COLS = 11;
const ROWS = 10;
const X0 = 0.6;
const U = 2.3;
const PAD_Y: Record<Run, number> = { seq: 0.3, par: 5.2 };
const NAMES: Record<Run, string> = {
  seq: "one by one · for + await",
  par: "together · Promise.all",
};
const RUNS: Run[] = ["seq", "par"];

const TONE: Record<Bar["state"], ShadeName> = {
  run: "stack",
  done: "micro",
  wait: "webapi",
};

export function Scene({ step }: { step: Step }) {
  const { bars, totals, focus } = step;
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 1.4)}
      className="h-auto w-full"
      role="img"
      aria-label={RUNS.map(
        (r) =>
          `${NAMES[r]}: ${bars[r].length ? bars[r].map((x) => `${x.label} ${x.from * 100}–${x.to * 100} ms`).join(", ") : "nothing yet"}${
            totals[r] ? `, total ${totals[r]}` : ""
          }`,
      ).join(". ")}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      {RUNS.map((r) => (
        <g key={`pad-${r}`}>
          <IsoPad
            x={0.3}
            y={PAD_Y[r]}
            w={7.6}
            d={3.5}
            tone="macro"
            label={NAMES[r]}
            active={r === focus}
          />
          {[1, 2, 3].map((k) => (
            <IsoBlock
              key={`tick-${r}-${k}`}
              at={{ x: X0 + k * U - 0.75, y: PAD_Y[r] + 3.05, z: 0 }}
              w={1.5}
              d={0.35}
              h={0.03}
              tone="neutral"
              label={`${k}00 ms`}
              labelOn="top"
            />
          ))}
        </g>
      ))}

      {RUNS.map((r) => (
        <AnimatePresence key={`bars-${r}`}>
          {[...bars[r]]
            .sort((p, q) => p.lane - q.lane || p.from - q.from)
            .map((x) => (
              <IsoBlock
                key={`${r}-${x.id}`}
                at={{
                  x: X0 + x.from * U + 0.05,
                  y: PAD_Y[r] + 0.3 + x.lane * 0.95,
                  z: 0,
                }}
                w={(x.to - x.from) * U - 0.1}
                d={0.75}
                h={x.state === "wait" ? 0.08 : 0.35}
                tone={TONE[x.state]}
                label={x.label}
                labelOn="top"
                active={x.state === "run"}
                enterFrom={{ x: 0, y: 0, z: 1 }}
                exitTo={{ x: 0, y: 0, z: 1 }}
              />
            ))}
        </AnimatePresence>
      ))}

      <AnimatePresence>
        {RUNS.filter((r) => totals[r]).map((r) => (
          <IsoBlock
            key={`total-${r}`}
            at={{ x: 8.3, y: PAD_Y[r] + 1.0, z: 0 }}
            w={2.3}
            d={1.2}
            h={0.5}
            tone={r === "seq" ? "webapi" : "micro"}
            label={totals[r]}
            enterFrom={{ x: -1, y: 0, z: 1 }}
            exitTo={{ x: -1, y: 0, z: 1 }}
          />
        ))}
      </AnimatePresence>
    </svg>
  );
}
