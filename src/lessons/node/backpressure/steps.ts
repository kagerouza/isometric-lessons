import type { BaseStep } from '../../../components/LessonPlayer'

/**
 * Backpressure as pure data. Verified with Node 26.15 (`node backpressure.js`); the output is the
 * same on every run. Two Writables share one slow "disk" (10 ms per chunk): `a` is fed by a loop
 * that ignores write()'s return value, `b` by a producer that stops on false and resumes on 'drain'.
 * Both run at once, so while `b` waits, `a` keeps draining in the background.
 */
export const code = `const { Writable } = require('node:stream');

// A slow disk: each chunk takes 10 ms to write
const sink = () => new Writable({
  highWaterMark: 3,
  write: (chunk, enc, done) => setTimeout(done, 10),
});

// 1. Ignores what write() returns
const a = sink();
for (let i = 1; i <= 6; i++) {
  const ok = a.write('x');
  console.log('greedy', i, ok, a.writableLength);
}

// 2. Stops on false, resumes on 'drain'
const b = sink();
let n = 0;
function produce() {
  while (n < 6) {
    const ok = b.write('x');
    console.log('polite', ++n, ok, b.writableLength);
    if (!ok) return;
  }
  b.end(() => console.log('finish'));
}
b.on('drain', () => {
  console.log('drain', b.writableLength);
  produce();
});
produce();`

export const HWM = 3

/** run: its code is on the stack now · wait: stopped, listening for 'drain' · idle · done: ended. */
export type ProducerState = 'run' | 'wait' | 'idle' | 'done'

export interface Lane {
  /** Chunks counted in writableLength, oldest first. The first one is inside _write (on the disk). */
  chunks: string[]
  /** Chunks the disk has finished. */
  wrote: number
  producer: ProducerState
}

export type Lanes = 'a' | 'b'

export interface Step extends BaseStep {
  a: Lane
  b: Lane
  /** Lanes the step acts on (their pads light up). */
  focus?: Lanes[]
  /** write: producer → buffer · drain: 'drain' event back to the producer. */
  arrow?: { lane: Lanes; kind: 'write' | 'drain' }
}

const ids = (lane: Lanes, from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => `${lane}${from + i}`)

const lane = (chunks: string[], wrote: number, producer: ProducerState): Lane => ({ chunks, wrote, producer })
const EMPTY = lane([], 0, 'idle')

const G = (i: number, ok: boolean) => `greedy ${i} ${ok} ${i}`
const out1 = [G(1, true)]
const out2 = [...out1, G(2, true)]
const out3 = [...out2, G(3, false)]
const out4 = [...out3, G(4, false), G(5, false), G(6, false)]
const out5 = [...out4, 'polite 1 true 1', 'polite 2 true 2']
const out6 = [...out5, 'polite 3 false 3']
const out7 = [...out6, 'drain 0']
const out8 = [...out7, 'polite 4 true 1', 'polite 5 true 2']
const out9 = [...out8, 'polite 6 false 3']
const out10 = [...out9, 'drain 0']
const out11 = [...out10, 'finish']

export const steps: Step[] = [
  {
    title: 'A slow Writable',
    caption:
      'Each sink takes 10 ms per chunk, like a busy disk. highWaterMark: 3 means its buffer counts as full once 3 bytes are waiting. Every chunk here is one byte.',
    line: 4,
    a: EMPTY,
    b: EMPTY,
    out: [],
  },
  {
    title: 'First write goes straight in',
    caption:
      'The buffer was empty, so the chunk goes straight to _write and the disk starts on it. It still counts in writableLength until done() is called.',
    line: 12,
    a: lane(ids('a', 1, 1), 0, 'run'),
    b: EMPTY,
    focus: ['a'],
    arrow: { lane: 'a', kind: 'write' },
    out: out1,
  },
  {
    title: 'The second one waits',
    caption: 'The disk is busy, so chunk 2 queues behind it. Length 2 is under 3, so write() returns true.',
    line: 13,
    a: lane(ids('a', 1, 2), 0, 'run'),
    b: EMPTY,
    focus: ['a'],
    arrow: { lane: 'a', kind: 'write' },
    out: out2,
  },
  {
    title: 'false: the buffer is full',
    caption:
      'Length reaches highWaterMark, so write() returns false. That is a request to stop, not a refusal: chunk 3 was accepted like the others.',
    line: 12,
    a: lane(ids('a', 1, 3), 0, 'run'),
    b: EMPTY,
    focus: ['a'],
    arrow: { lane: 'a', kind: 'write' },
    out: out3,
  },
  {
    title: 'The greedy loop keeps going',
    caption:
      'Nothing stops the loop, so chunks 4 to 6 pile up too: length 6, twice the limit. With a million iterations, a million chunks would sit in memory.',
    line: 13,
    a: lane(ids('a', 1, 6), 0, 'idle'),
    b: EMPTY,
    focus: ['a'],
    out: out4,
  },
  {
    title: 'The polite producer starts',
    caption: 'Same sink, same chunks. produce() writes in a while loop and checks every return value. The first two come back true.',
    line: 22,
    a: lane(ids('a', 1, 6), 0, 'idle'),
    b: lane(ids('b', 1, 2), 0, 'run'),
    focus: ['b'],
    arrow: { lane: 'b', kind: 'write' },
    out: out5,
  },
  {
    title: 'false: return and wait',
    caption:
      'The third write fills the buffer and returns false, so produce() returns. It has no loop or timer of its own left: the drain listener will call it again.',
    line: 23,
    a: lane(ids('a', 1, 6), 0, 'idle'),
    b: lane(ids('b', 1, 3), 0, 'wait'),
    focus: ['b'],
    arrow: { lane: 'b', kind: 'write' },
    out: out6,
  },
  {
    title: 'The disks work',
    caption:
      'The stack is empty, so the event loop runs the timers. Each 10 ms, a disk calls done() and the next chunk moves into _write. Both sinks shrink at the same pace.',
    line: 6,
    a: lane(ids('a', 2, 6), 1, 'idle'),
    b: lane(ids('b', 2, 3), 1, 'wait'),
    out: out6,
  },
  {
    title: "'drain' fires at zero",
    caption:
      "About 30 ms in, sink b is empty and emits 'drain'. It only does that because a write returned false earlier. Sink a still holds 3 chunks.",
    line: 28,
    a: lane(ids('a', 4, 6), 3, 'idle'),
    b: lane([], 3, 'wait'),
    focus: ['b'],
    arrow: { lane: 'b', kind: 'drain' },
    out: out7,
  },
  {
    title: 'Resume from where it stopped',
    caption: 'The listener calls produce() again. n is still 3, so the loop carries on with chunk 4, and write() says true again.',
    line: 22,
    a: lane(ids('a', 4, 6), 3, 'idle'),
    b: lane(ids('b', 4, 5), 3, 'run'),
    focus: ['b'],
    arrow: { lane: 'b', kind: 'write' },
    out: out8,
  },
  {
    title: 'Full again, wait again',
    caption: 'Chunk 6 brings the length back to 3. The polite producer never holds more than highWaterMark chunks at once.',
    line: 23,
    a: lane(ids('a', 4, 6), 3, 'idle'),
    b: lane(ids('b', 4, 6), 3, 'wait'),
    focus: ['b'],
    arrow: { lane: 'b', kind: 'write' },
    out: out9,
  },
  {
    title: 'Second drain',
    caption:
      "At about 60 ms both sinks are empty and sink b emits 'drain' again. produce() runs, finds n is 6, skips the loop and calls b.end().",
    line: 28,
    a: lane([], 6, 'idle'),
    b: lane([], 6, 'run'),
    focus: ['b'],
    arrow: { lane: 'b', kind: 'drain' },
    out: out10,
  },
  {
    title: 'finish',
    caption:
      'end() waits for the last write to be done, then the callback runs on finish. Same six chunks and same total time as greedy, but the buffer never went past 3.',
    line: 25,
    a: lane([], 6, 'idle'),
    b: lane([], 6, 'done'),
    focus: ['b'],
    out: out11,
  },
]
