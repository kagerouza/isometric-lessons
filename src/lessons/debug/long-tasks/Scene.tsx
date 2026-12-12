import { AnimatePresence } from "motion/react";
import {
  IsoBlock,
  IsoGrid,
  IsoPad,
  IsoRing,
  viewBoxFor,
  type ShadeName,
} from "../../../iso";
import type { Lane, Step, Task } from "./steps";

/*
 * Floor plan (world units), 10 × 7. Time runs along +x from x 0.6, 1 ms = 0.024 units (300 ms = 7.2). Each job gets a
 * lane: tasks on the main thread in the back row, the click waiting for its turn in the front row.
 *
 *   one block   pad x 0.3..9.3, y 0.3..2.6    tasks y 0.55 (d 0.9), queue y 1.65 (d 0.7)
 *   chunks      pad x 0.3..9.3, y 3.8..6.1  (the gap in front of one block holds its name)
 *
 * The click keeps the id "click" (and "click2") while it moves from the queue row up to the task row.
 */
const COLS = 10;
const ROWS = 7;
const X0 = 0.6;
const U = 0.024;
const PAD_Y: Record<Lane, number> = { block: 0.3, chunks: 3.8 };
const NAMES: Record<Lane, string> = {
  block: "one block · work(300)",
  chunks: "chunks · 10 × work(30)",
};
const LANES: Lane[] = ["block", "chunks"];
const X = (ms: number) => X0 + ms * U;

const TONE: Record<Task["kind"], ShadeName> = {
  long: "webapi",
  chunk: "macro",
  run: "stack",
  click: "micro",
  queued: "neutral",
  wait: "webapi",
};

function geometry(task: Task) {
  const queue = task.kind === "queued" || task.kind === "wait";
  return {
    x: X(task.from) + 0.02,
    y: PAD_Y[task.lane] + (queue ? 1.35 : 0.25),
    w: Math.max((task.to - task.from) * U - 0.04, 0.45),
    d: queue ? 0.7 : 0.9,
    h:
      task.kind === "wait"
        ? 0.06
        : task.kind === "queued"
          ? 0.25
          : task.kind === "click"
            ? 0.75
            : 0.5,
    top: queue,
  };
}

export function Scene({ step }: { step: Step }) {
  const { tasks, focus, blocked } = step;
  const stuck = blocked
    ? tasks.find((task) => task.kind === "queued")
    : undefined;
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 1.4)}
      className="h-auto w-full"
      role="img"
      aria-label={LANES.map((lane) => {
        const mine = tasks.filter((task) => task.lane === lane);
        return `${NAMES[lane]}: ${
          mine.length
            ? mine
                .map(
                  (task) =>
                    `${task.label ?? task.kind} ${task.from}–${task.to} ms`,
                )
                .join(", ")
            : "idle"
        }`;
      }).join(". ")}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      {LANES.map((lane) => (
        <IsoPad
          key={lane}
          x={0.3}
          y={PAD_Y[lane]}
          w={9}
          d={2.3}
          tone="macro"
          label={NAMES[lane]}
          active={lane === focus}
        />
      ))}

      {stuck && (
        <IsoRing
          cx={X(stuck.from) + 0.5}
          cy={PAD_Y[stuck.lane] + 1.7}
          r={0.8}
          spinning={false}
          tone="alert"
        />
      )}

      {/* Back to front: lane by lane, the task row before the queue row, left to right. */}
      <AnimatePresence>
        {[...tasks]
          .sort((a, b) => geometry(a).y - geometry(b).y || a.from - b.from)
          .map((task) => {
            const g = geometry(task);
            return (
              <IsoBlock
                key={task.id}
                at={{ x: g.x, y: g.y, z: 0 }}
                w={g.w}
                d={g.d}
                h={g.h}
                tone={TONE[task.kind]}
                label={task.label}
                labelOn={g.top ? "top" : "front"}
                active={task.kind === "run"}
                enterFrom={{ x: 0, y: 0, z: 1 }}
                exitTo={{ x: 0, y: 0, z: 1 }}
              />
            );
          })}
      </AnimatePresence>
    </svg>
  );
}
