import type { BaseStep } from '../../../components/LessonPlayer'

/**
 * Readable streams as pure data. Verified with Node 20.11 (`node readable-streams.js`); the
 * output is the same on every run. An instrumented copy that also printed readableLength
 * confirmed the buffer contents in every step (it briefly holds 3 chunks: read() asks _read
 * for more before it removes the chunk it returns).
 */
export const code = `const { Readable } = require('node:stream');

let n = 0;
const r = new Readable({
  objectMode: true,
  highWaterMark: 2,
  read() {
    n++;
    const c = n <= 5 ? 'c' + n : null;
    const ok = this.push(c);
    console.log(\`_read: push(\${c}) -> \${ok}\`);
  },
});

// paused mode: 'readable' says "you may pull"
const onReadable = () =>
  console.log('readable, buffered', r.readableLength);
r.on('readable', onReadable);
r.on('end', () => console.log('end'));

setTimeout(() => {
  console.log('read() ->', r.read());
  // flowing mode: chunks are pushed at you
  r.off('readable', onReadable);
  r.on('data', (c) => console.log('data', c));
}, 10);`

export const HWM = 2

/** run: _read is running now · idle: not being called · ended: pushed null, no more chunks. */
export type SourceState = 'run' | 'idle' | 'ended'

/** none: nobody listening · paused: a 'readable' listener pulls with read() · flowing: 'data' gets every chunk. */
export type Mode = 'none' | 'paused' | 'flowing'

export interface Step extends BaseStep {
  /** Chunks in the internal buffer (readableLength), oldest (the head) first. */
  buffer: string[]
  /** Chunks handed to your code, in order. */
  consumed: string[]
  source: SourceState
  /** Text on the source block when it isn't the default ('_read()', or 'ended'). */
  sourceLabel?: string
  mode: Mode
  /** Your listener is running now. */
  consumerRunning: boolean
  /** Text on the consumer block. */
  consumerLabel: string
  /**
   * push: _read puts a chunk into the buffer · readable: the event reaches your listener ·
   * pull: a read() call asks _read for more before it returns.
   */
  arrow?: 'push' | 'readable' | 'pull'
}

const OUT = [
  '_read: push(c1) -> true',
  'readable, buffered 1',
  '_read: push(c2) -> false',
  'readable, buffered 2',
  '_read: push(c3) -> false',
  'read() -> c1',
  '_read: push(c4) -> false',
  'data c2',
  '_read: push(c5) -> false',
  'data c3',
  '_read: push(null) -> false',
  'data c4',
  'data c5',
  'end',
]
const out = (n: number) => OUT.slice(0, n)

export const steps: Step[] = [
  {
    title: 'A stream that hasn’t started',
    caption:
      'highWaterMark 2 in objectMode means "keep up to 2 chunks ready". Building the stream calls nothing: _read runs only once someone wants data.',
    line: 6,
    buffer: [],
    consumed: [],
    source: 'idle',
    mode: 'none',
    consumerRunning: false,
    consumerLabel: 'nobody',
    out: [],
  },
  {
    title: "A 'readable' listener",
    caption:
      "Adding a 'readable' listener puts the stream in paused mode: Node fills the buffer and tells you when there is something to read, but you pull each chunk yourself. Nothing runs until this script finishes.",
    line: 18,
    buffer: [],
    consumed: [],
    source: 'idle',
    mode: 'paused',
    consumerRunning: false,
    consumerLabel: 'readable',
    out: [],
  },
  {
    title: '_read pushes c1',
    caption:
      'On the next tick Node calls _read. push(c1) puts the chunk into the internal buffer and returns true: 1 is below the highWaterMark of 2, so “send more”.',
    line: 10,
    buffer: ['c1'],
    consumed: [],
    source: 'run',
    mode: 'paused',
    consumerRunning: false,
    consumerLabel: 'readable',
    arrow: 'push',
    out: out(1),
  },
  {
    title: "'readable' fires",
    caption:
      "The buffer has data, so 'readable' fires. This listener only logs; it never calls read(), so c1 stays where it is.",
    line: 17,
    buffer: ['c1'],
    consumed: [],
    source: 'idle',
    mode: 'paused',
    consumerRunning: true,
    consumerLabel: 'readable',
    arrow: 'readable',
    out: out(2),
  },
  {
    title: 'Read-ahead hits the mark',
    caption:
      'The buffer is still below highWaterMark, so Node calls _read again on its own. push(c2) brings it to 2 and returns false: “that’s enough for now”.',
    line: 10,
    buffer: ['c1', 'c2'],
    consumed: [],
    source: 'run',
    mode: 'paused',
    consumerRunning: false,
    consumerLabel: 'readable',
    arrow: 'push',
    out: out(3),
  },
  {
    title: 'Full: the source rests',
    caption:
      "'readable' fires again for the new chunk. Then nothing happens for 10 ms. The buffer is at highWaterMark, so Node stops calling _read until it drops below.",
    line: 17,
    buffer: ['c1', 'c2'],
    consumed: [],
    source: 'idle',
    mode: 'paused',
    consumerRunning: true,
    consumerLabel: 'readable',
    arrow: 'readable',
    out: out(4),
  },
  {
    title: 'read() tops up first',
    caption:
      'The timer calls read(). Taking one chunk would leave 1, below the mark, so read() calls _read before it returns. push(c3) makes 3 and returns false.',
    line: 22,
    buffer: ['c1', 'c2', 'c3'],
    consumed: [],
    source: 'run',
    mode: 'paused',
    consumerRunning: true,
    consumerLabel: 'read()',
    arrow: 'pull',
    out: out(5),
  },
  {
    title: 'read() returns c1',
    caption: 'Now read() removes the oldest chunk and hands it to you. The buffer is back at 2. In paused mode nothing leaves the buffer unless you call read().',
    line: 22,
    buffer: ['c2', 'c3'],
    consumed: ['c1'],
    source: 'idle',
    mode: 'paused',
    consumerRunning: true,
    consumerLabel: 'read()',
    out: out(6),
  },
  {
    title: "Switch to 'data'",
    caption:
      "Remove the 'readable' listener and add a 'data' listener: the stream switches to flowing mode. From the next tick, Node calls read() for you in a loop and emits each chunk.",
    line: 25,
    buffer: ['c2', 'c3'],
    consumed: ['c1'],
    source: 'idle',
    mode: 'flowing',
    consumerRunning: false,
    consumerLabel: 'data',
    out: out(6),
  },
  {
    title: 'Flowing: top up',
    caption:
      'Flowing mode uses the same read(), so the rhythm is the same: it asks _read for c4 first. push returns false because the buffer holds 3.',
    line: 10,
    buffer: ['c2', 'c3', 'c4'],
    consumed: ['c1'],
    source: 'run',
    mode: 'flowing',
    consumerRunning: false,
    consumerLabel: 'data',
    arrow: 'pull',
    out: out(7),
  },
  {
    title: "Flowing: 'data' c2",
    caption: "Then the oldest chunk, c2, goes straight to your 'data' listener. You never call read(); chunks are pushed at you.",
    line: 25,
    buffer: ['c3', 'c4'],
    consumed: ['c1', 'c2'],
    source: 'idle',
    mode: 'flowing',
    consumerRunning: true,
    consumerLabel: 'data',
    out: out(8),
  },
  {
    title: 'Again: c5 in, c3 out',
    caption: 'The loop repeats: _read pushes c5, then c3 is emitted. The buffer hovers around highWaterMark while the consumer keeps up.',
    line: 25,
    buffer: ['c4', 'c5'],
    consumed: ['c1', 'c2', 'c3'],
    source: 'idle',
    mode: 'flowing',
    consumerRunning: true,
    consumerLabel: 'data',
    out: out(10),
  },
  {
    title: 'push(null): no more data',
    caption:
      'On the sixth call the source has nothing left and pushes null. That marks the end of the stream; it is not a chunk, and _read is never called again.',
    line: 10,
    buffer: ['c4', 'c5'],
    consumed: ['c1', 'c2', 'c3'],
    source: 'run',
    sourceLabel: 'push null',
    mode: 'flowing',
    consumerRunning: false,
    consumerLabel: 'data',
    arrow: 'pull',
    out: out(11),
  },
  {
    title: 'The buffer drains',
    caption: "The chunks already buffered are still delivered, in order: c4, then c5. Ending the source doesn’t drop anything.",
    line: 25,
    buffer: [],
    consumed: ['c1', 'c2', 'c3', 'c4', 'c5'],
    source: 'ended',
    mode: 'flowing',
    consumerRunning: true,
    consumerLabel: 'data',
    out: out(13),
  },
  {
    title: "'end'",
    caption:
      "Source finished and buffer empty: only now does 'end' fire. If nobody ever reads the last chunks, 'end' never fires at all.",
    line: 19,
    buffer: [],
    consumed: ['c1', 'c2', 'c3', 'c4', 'c5'],
    source: 'ended',
    mode: 'flowing',
    consumerRunning: true,
    consumerLabel: 'end',
    out: out(14),
  },
]
