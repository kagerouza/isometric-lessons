import type { BaseStep } from '../../../components/LessonPlayer'

/**
 * Transform streams and pipeline() as pure data. Verified with Node 26.15 (`node pipeline.js`), same
 * output on every run. Both chains start in the same tick, so their lines interleave. A separate trace
 * (close events, a check 100 ms later) confirmed the teardown order and that s1 stays open.
 */
export const code = `const { Readable, Transform, Writable, pipeline } =
  require('node:stream');
const upper = () => new Transform({
  transform(chunk, enc, done) {
    const s = String(chunk);
    if (s === 'bad') done(new Error('bad chunk'));
    else done(null, s.toUpperCase());
  },
});
const sink = (tag) => new Writable({
  write(chunk, enc, done) {
    console.log(tag, String(chunk));
    done();
  },
});

// 1. pipe(): the error stays in the middle
const s1 = Readable.from(['one', 'bad', 'two']);
const t1 = upper();
s1.pipe(t1).pipe(sink('pipe:'));
t1.on('error', (err) => {
  console.log('pipe error:', err.message);
  console.log('source destroyed?', s1.destroyed);
});

// 2. pipeline(): one error tears down every stream
const s2 = Readable.from(['one', 'bad', 'two']);
pipeline(s2, upper(), sink('pipeline:'), (err) => {
  console.log('pipeline error:', err.message);
  console.log('source destroyed?', s2.destroyed);
});`

/** new: created, not connected · open: alive · paused: alive but nothing pulls from it · destroyed */
export type StageState = 'new' | 'open' | 'paused' | 'destroyed'

export interface Chunk {
  id: string
  label: string
}

export interface Lane {
  src: StageState
  tf: StageState
  sink: StageState
  /** Chunks still in the Readable, next one first. */
  waiting: Chunk[]
  /** The chunk inside transform() right now. */
  inTf: Chunk | null
  /** Chunks the sink has written. */
  written: Chunk[]
  /** The stages are connected (pipe or pipeline). */
  wired: boolean
  /** transform() called done(err): coral ring on the transform. */
  failed: boolean
}

export type LaneId = 'p' | 'l'

export interface Step extends BaseStep {
  p: Lane
  l: Lane
  focus?: LaneId[]
}

const c = (lane: LaneId, word: string, upper = false): Chunk => ({
  id: `${lane}-${word}`,
  label: upper ? word.toUpperCase() : word,
})
const words = (lane: LaneId, ...ws: string[]) => ws.map((w) => c(lane, w))

const NEW: Lane = { src: 'new', tf: 'new', sink: 'new', waiting: [], inTf: null, written: [], wired: false, failed: false }
const wired = (lane: LaneId): Lane => ({ ...NEW, src: 'open', tf: 'open', sink: 'open', waiting: words(lane, 'one', 'bad', 'two'), wired: true })
const inOne = (lane: LaneId): Lane => ({ ...wired(lane), waiting: words(lane, 'bad', 'two'), inTf: c(lane, 'one', true) })
const wroteOne = (lane: LaneId): Lane => ({ ...inOne(lane), inTf: null, written: [c(lane, 'one', true)] })
const inBad = (lane: LaneId): Lane => ({ ...wroteOne(lane), waiting: words(lane, 'two'), inTf: c(lane, 'bad'), failed: true })

/** pipe(): t1 destroys itself, s1 unpipes and pauses with 'two' inside, w1 waits for an end that never comes. */
const pipeStuck: Lane = { ...inBad('p'), inTf: null, tf: 'destroyed', src: 'paused', wired: false }
/** pipeline(): every stage destroyed, the buffered chunk thrown away. */
const pipelineDown: Lane = { ...inBad('l'), inTf: null, waiting: [], src: 'destroyed', tf: 'destroyed', sink: 'destroyed', wired: false }

const O1 = ['pipe: ONE', 'pipeline: ONE']
const O2 = [...O1, 'pipe error: bad chunk']
const O3 = [...O2, 'source destroyed? false']
const O4 = [...O3, 'pipeline error: bad chunk']
const O5 = [...O4, 'source destroyed? true']

export const steps: Step[] = [
  {
    title: 'A Transform',
    caption:
      'A Transform is a Writable on one side and a Readable on the other. Whatever transform() passes to done(null, x) comes out of the readable side. Here: upper-case, unless the chunk is "bad".',
    line: 3,
    p: NEW,
    l: NEW,
    out: [],
  },
  {
    title: 'Chain 1: pipe()',
    caption:
      'pipe() connects s1 → t1 → sink and returns the destination, so calls chain. Each pipe() only links two streams. The error listener goes on t1 alone.',
    line: 20,
    p: wired('p'),
    l: NEW,
    focus: ['p'],
    out: [],
  },
  {
    title: 'Chain 2: pipeline()',
    caption:
      'pipeline() takes the whole chain and one callback. Nothing flows yet: both sources start reading on a later tick, so the two chains run side by side.',
    line: 28,
    p: wired('p'),
    l: wired('l'),
    focus: ['l'],
    out: [],
  },
  {
    title: "'one' enters transform()",
    caption: "Each source hands 'one' to its Transform. transform() turns it into 'ONE' and pushes it out the readable side.",
    line: 7,
    p: inOne('p'),
    l: inOne('l'),
    focus: ['p', 'l'],
    out: [],
  },
  {
    title: 'Both sinks write ONE',
    caption: 'The Writables log what they receive. The chains are interleaved, so pipe: and pipeline: alternate.',
    line: 12,
    p: wroteOne('p'),
    l: wroteOne('l'),
    focus: ['p', 'l'],
    out: O1,
  },
  {
    title: "'bad' fails in the middle",
    caption: "Next chunk: 'bad'. transform() calls done(new Error(...)). The Transform destroys itself and will emit 'error'. Both chains hit the same failure.",
    line: 6,
    p: inBad('p'),
    l: inBad('l'),
    focus: ['p', 'l'],
    out: O1,
  },
  {
    title: "pipe(): only t1 hears it",
    caption:
      "t1's error listener runs. pipe() reacted by unpiping s1 from t1, nothing more. s1 is paused with 'two' still inside; the sink is waiting for data or an end.",
    line: 22,
    p: pipeStuck,
    l: inBad('l'),
    focus: ['p'],
    out: O2,
  },
  {
    title: 'source destroyed? false',
    caption:
      'Nobody destroyed s1. With a file stream that is an open file descriptor; with a socket, an open connection. The sink is never ended either.',
    line: 23,
    p: pipeStuck,
    l: inBad('l'),
    focus: ['p'],
    out: O3,
  },
  {
    title: 'pipeline(): tear down all',
    caption:
      "pipeline() watches every stream. One failure, and it destroys the rest: the sink and the source too, buffered 'two' and all.",
    line: 28,
    p: pipeStuck,
    l: pipelineDown,
    focus: ['l'],
    out: O3,
  },
  {
    title: 'The callback, once',
    caption:
      'Only now, with every stream destroyed, the callback runs, exactly once, with the first error. No listener on each stream, and no unhandled error event.',
    line: 29,
    p: pipeStuck,
    l: pipelineDown,
    focus: ['l'],
    out: O4,
  },
  {
    title: 'source destroyed? true',
    caption: 'By the time the callback runs, s2 is destroyed. Nothing of chain 2 is left holding memory or a handle.',
    line: 30,
    p: pipeStuck,
    l: pipelineDown,
    focus: ['l'],
    out: O5,
  },
  {
    title: 'Chain 1 stays stuck',
    caption:
      "Checked again 100 ms later in a test run: s1 still not destroyed, the sink not ended. A pipe() chain with a broken middle leaks until the process exits.",
    line: 18,
    p: pipeStuck,
    l: pipelineDown,
    focus: ['p'],
    out: O5,
  },
]
