import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Buffers and encodings, as pure data. Run with Node 26.15 (buffers.js in the scratchpad);
 * every `out` line is copied from that run.
 */
export const code = `const { StringDecoder } =
  require('node:string_decoder');

const buf = Buffer.from('héllo €');
console.log(buf.length);
console.log('héllo €'.length);
console.log(buf.toString('hex'));
console.log(buf[1], buf[2]);

// cut the bytes in the middle of €
const a = buf.subarray(0, 8);
const b = buf.subarray(8);
console.log(a.toString());
console.log(b.toString());

const dec = new StringDecoder('utf8');
console.log(JSON.stringify(dec.write(a)));
console.log(JSON.stringify(dec.write(b)));
console.log(JSON.stringify(dec.end()));`

/** The ten bytes of 'héllo €' in UTF-8, in order. */
export const HEX = ['68', 'c3', 'a9', '6c', '6c', '6f', '20', 'e2', '82', 'ac'] as const

/** Which bytes belong to which character: [first, last] byte index. */
export const GROUPS: [number, number][] = [
  [0, 0],
  [1, 2],
  [3, 3],
  [4, 4],
  [5, 5],
  [6, 6],
  [7, 9],
]

/** idle: just bytes · focus: what this line looks at · faded: already used up */
export type ByteState = 'idle' | 'focus' | 'faded'

/**
 * A character plate in the string row, spanning bytes from..to.
 * src: the JS string we started from · ok: decoded correctly · bad: U+FFFD
 */
export interface Char {
  id: string
  label: string
  from: number
  to: number
  kind: 'src' | 'focus' | 'ok' | 'bad'
}

export interface Step extends BaseStep {
  /** null = the buffer doesn't exist yet. */
  bytes: ByteState[] | null
  /** The buffer has been cut into a (bytes 0–7) and b (bytes 8–9). */
  cut: boolean
  bytesLabel: string
  chars: Char[]
  strLabel: string
  /** undefined = no decoder yet; otherwise the bytes it is holding back. */
  held?: number[]
}

const all = (s: ByteState): ByteState[] => HEX.map(() => s)
const A = [0, 1, 2, 3, 4, 5, 6, 7]
/** Bytes in `focus` are lit, bytes in `faded` are dimmed, the rest idle. */
const only = (focus: number[], faded: number[] = []): ByteState[] =>
  HEX.map((_, i) => (focus.includes(i) ? 'focus' : faded.includes(i) ? 'faded' : 'idle'))

const LABELS = ['h', 'é', 'l', 'l', 'o', '␣', '€']
const source = (kind: (i: number) => Char['kind'] = () => 'src'): Char[] =>
  GROUPS.map(([from, to], i) => ({ id: `src-${i}`, label: LABELS[i], from, to, kind: kind(i) }))

const naiveA: Char[] = [
  ...GROUPS.slice(0, 6).map(([from, to], i) => ({ id: `na-${i}`, label: LABELS[i], from, to, kind: 'ok' as const })),
  { id: 'na-bad', label: '�', from: 7, to: 7, kind: 'bad' },
]
const naiveB: Char[] = [
  { id: 'nb-0', label: '�', from: 8, to: 8, kind: 'bad' },
  { id: 'nb-1', label: '�', from: 9, to: 9, kind: 'bad' },
]
const decA: Char[] = GROUPS.slice(0, 6).map(([from, to], i) => ({
  id: `da-${i}`,
  label: LABELS[i],
  from,
  to,
  kind: 'ok' as const,
}))
const euro: Char = { id: 'db-euro', label: '€', from: 7, to: 9, kind: 'ok' }

const OUT = ['10', '7', '68c3a96c6c6f20e282ac', '195 169', 'héllo �', '��', '"héllo "', '"€"', '""']
const out = (n: number) => OUT.slice(0, n)

const BUF = 'buf · 10 bytes'
const CUT = 'a · 8 bytes | b · 2'
const STR = 'string · length 7'

export const steps: Step[] = [
  {
    title: 'A string, not bytes',
    caption:
      'A JS string is a list of UTF-16 code units. Files and sockets only move bytes, so before this text can leave the process it has to be encoded.',
    line: 4,
    bytes: null,
    cut: false,
    bytesLabel: 'buf',
    chars: source(),
    strLabel: STR,
    out: [],
  },
  {
    title: 'Buffer.from encodes UTF-8',
    caption:
      'Buffer.from turns each character into UTF-8 bytes and stores them in one fixed block of memory outside the V8 heap. Each group of bytes sits above the character it encodes.',
    line: 4,
    bytes: all('idle'),
    cut: false,
    bytesLabel: BUF,
    chars: source(),
    strLabel: STR,
    out: [],
  },
  {
    title: 'buf.length counts bytes',
    caption: 'A Buffer’s length is its size in bytes: 10. That is what a file, a socket or a Content-Length header cares about.',
    line: 5,
    bytes: all('focus'),
    cut: false,
    bytesLabel: BUF,
    chars: source(),
    strLabel: STR,
    out: out(1),
  },
  {
    title: 'string.length counts code units',
    caption:
      'The same text is 7 long as a string. Never use string length as a byte count; Buffer.byteLength(str) gives 10 without building a buffer.',
    line: 6,
    bytes: all('idle'),
    cut: false,
    bytesLabel: BUF,
    chars: source(() => 'focus'),
    strLabel: STR,
    out: out(2),
  },
  {
    title: 'The hex view',
    caption:
      "toString('hex') prints two hex digits per byte. Read it in groups: 68 · c3a9 · 6c 6c 6f · 20 · e282ac. Plain ASCII letters take one byte each.",
    line: 7,
    bytes: all('focus'),
    cut: false,
    bytesLabel: BUF,
    chars: source(),
    strLabel: STR,
    out: out(3),
  },
  {
    title: 'é is two bytes',
    caption:
      'Indexing a Buffer gives a number from 0 to 255. c3 is 110 00011: the leading 110 says “two-byte character”. a9 starts with 10, the mark of a continuation byte.',
    line: 8,
    bytes: only([1, 2]),
    cut: false,
    bytesLabel: BUF,
    chars: source((i) => (i === 1 ? 'focus' : 'src')),
    strLabel: STR,
    out: out(4),
  },
  {
    title: '€ is three bytes',
    caption:
      'e2 starts with 1110, so € takes three bytes: e2 82 ac. UTF-8 uses one byte for ASCII, two or three for most other text, and four (lead 11110) for emoji like 😀.',
    line: 8,
    bytes: only([7, 8, 9]),
    cut: false,
    bytesLabel: BUF,
    chars: source((i) => (i === 6 ? 'focus' : 'src')),
    strLabel: STR,
    out: out(4),
  },
  {
    title: 'Cut it into two chunks',
    caption:
      'subarray makes two views of the same memory, no copy. The cut falls after e2, in the middle of €. This is what happens when a file or socket hands you data in chunks.',
    line: 11,
    bytes: only([7, 8, 9]),
    cut: true,
    bytesLabel: CUT,
    chars: [],
    strLabel: 'string',
    out: out(4),
  },
  {
    title: 'Decode chunk a alone',
    caption:
      'toString decodes the bytes it was given and nothing more. e2 promises two more bytes that never come, so it becomes U+FFFD, the replacement character.',
    line: 13,
    bytes: only(A, [8, 9]),
    cut: true,
    bytesLabel: CUT,
    chars: naiveA,
    strLabel: 'a decoded alone',
    out: out(5),
  },
  {
    title: 'Decode chunk b alone',
    caption:
      '82 and ac are continuation bytes with no lead byte, so each one turns into its own �. One € became three replacement characters, and joining the strings can’t bring it back.',
    line: 14,
    bytes: only([8, 9], A),
    cut: true,
    bytesLabel: CUT,
    chars: [...naiveA, ...naiveB],
    strLabel: 'a, b decoded alone',
    out: out(6),
  },
  {
    title: 'A StringDecoder',
    caption:
      'A StringDecoder keeps a small pocket for the bytes of a character that is not finished yet. It starts empty.',
    line: 16,
    bytes: all('idle'),
    cut: true,
    bytesLabel: CUT,
    chars: [],
    strLabel: 'decoder output',
    held: [],
    out: out(6),
  },
  {
    title: 'write(a) holds e2 back',
    caption:
      'write(a) returns only the complete characters, "héllo ". The lead byte e2 says two more are coming, so the decoder copies it into its pocket instead of guessing.',
    line: 17,
    bytes: only(A),
    cut: true,
    bytesLabel: CUT,
    chars: decA,
    strLabel: 'decoder output',
    held: [7],
    out: out(7),
  },
  {
    title: 'write(b) finishes €',
    caption:
      'write(b) puts the held e2 in front of 82 ac, which makes a whole €. The decoded text is now exactly the original string, cut or not.',
    line: 18,
    bytes: only([8, 9], A),
    cut: true,
    bytesLabel: CUT,
    chars: [...decA, euro],
    strLabel: 'decoder output',
    held: [],
    out: out(8),
  },
  {
    title: 'end() flushes the pocket',
    caption:
      'end() returns whatever is still held. The pocket is empty, so it returns "". Had e2 still been waiting, end() would return "�". Stream setEncoding and TextDecoder with {stream: true} work the same way.',
    line: 19,
    bytes: all('faded'),
    cut: true,
    bytesLabel: CUT,
    chars: [...decA, euro],
    strLabel: 'decoder output',
    held: [],
    out: out(9),
  },
]
