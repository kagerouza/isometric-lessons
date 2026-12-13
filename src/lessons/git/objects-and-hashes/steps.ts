import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real git (`node scripts/check-git-lesson.mjs src/lessons/git/objects-and-hashes`): a fresh temporary repo,
 * fixed name and clock, so every hash is the same on every run. Output copied verbatim; identical over three runs.
 * `$ …` lines are the checker echoing each command, as a terminal would.
 */
export const code = `git init -q
find .git/objects -type f | wc -l

# Two files, same content.
echo 'hello' > a.txt
echo 'hello' > b.txt
git hash-object a.txt b.txt

# add writes the content into .git/objects.
git add a.txt b.txt
find .git/objects -type f | cut -c14-

# The blob holds content only: no name, no date.
git cat-file -t ce01362
git cat-file -p ce01362

# The name is SHA-1 of a header plus the bytes.
printf 'blob 6\\0hello\\n' | sha1sum | cut -c1-40

# One byte more: a different object.
echo 'hello!' > b.txt
git add b.txt
find .git/objects -type f | cut -c14- | sort

# The old blob is still there.
git cat-file -p ce01362`

/** A file in the working folder. new: not stored yet · stored: its content is in .git · changed: edited since. */
export interface File {
  id: string
  label: string
  state: 'new' | 'stored' | 'changed'
}

/** An object in .git/objects. focus: the one this step is about. */
export interface Obj {
  id: string
  label: string
  state: 'rest' | 'focus'
}

/** What the hash function is being fed this step, and what comes out. */
export interface Hash {
  input: string[]
  result?: string
}

export interface Step extends BaseStep {
  files: File[]
  hash?: Hash
  objects: Obj[]
}

const OUT = [
  '$ git init -q',
  '$ find .git/objects -type f | wc -l',
  '0',
  '$ git hash-object a.txt b.txt',
  'ce013625030ba8dba906f756967f9e9ca394464a',
  'ce013625030ba8dba906f756967f9e9ca394464a',
  '$ git add a.txt b.txt',
  '$ find .git/objects -type f | cut -c14-',
  'ce/013625030ba8dba906f756967f9e9ca394464a',
  '$ git cat-file -t ce01362',
  'blob',
  '$ git cat-file -p ce01362',
  'hello',
  "$ printf 'blob 6\\0hello\\n' | sha1sum | cut -c1-40",
  'ce013625030ba8dba906f756967f9e9ca394464a',
  '$ git add b.txt',
  '$ find .git/objects -type f | cut -c14- | sort',
  '4e/ffa19f4f75f846c3229b9dbdbad14eff362f32',
  'ce/013625030ba8dba906f756967f9e9ca394464a',
  '$ git cat-file -p ce01362',
  'hello',
]
const upTo = (n: number) => OUT.slice(0, n)

const a = (state: File['state']): File => ({ id: 'a', label: 'a.txt: hello', state })
const b = (state: File['state'], text = 'hello'): File => ({ id: 'b', label: `b.txt: ${text}`, state })
const ce = (state: Obj['state'] = 'rest'): Obj => ({ id: 'ce', label: 'blob ce01362', state })
const fe = (state: Obj['state'] = 'rest'): Obj => ({ id: 'fe', label: 'blob 4effa19', state })

export const steps: Step[] = [
  {
    title: 'An empty store',
    caption:
      'git init makes a .git folder. Everything git will ever store goes into .git/objects, one file per object. Right now there are none.',
    line: 2,
    files: [],
    objects: [],
    out: upTo(3),
  },
  {
    title: 'Two files, same bytes',
    caption:
      'Two files with different names and the same content, "hello" and a newline. Git doesn’t know about them yet: they are only in the folder.',
    line: 6,
    files: [a('new'), b('new')],
    objects: [],
    out: upTo(3),
  },
  {
    title: 'Hash the content',
    caption:
      'hash-object works out the name git would give each file’s content. Same bytes, same name: ce0136… for both. Without -w it stores nothing.',
    line: 7,
    files: [a('new'), b('new')],
    hash: { input: ['hello\\n'], result: '→ ce01362' },
    objects: [],
    out: upTo(6),
  },
  {
    title: 'add stores the content',
    caption:
      'git add writes the content into .git/objects under that name. Two files went in, one object came out: the second file’s content was already there.',
    line: 10,
    files: [a('stored'), b('stored')],
    objects: [ce('focus')],
    out: upTo(7),
  },
  {
    title: 'The name is the path',
    caption:
      'The object is a file named by its hash: the first two characters become a folder, the other 38 the file name. Looking an object up is just opening a path.',
    line: 11,
    files: [a('stored'), b('stored')],
    objects: [ce('focus')],
    out: upTo(9),
  },
  {
    title: 'A blob is only content',
    caption:
      'cat-file reads it back: type blob, content "hello". No file name, no date, no permissions. Names live one level up, in a tree, the next lesson.',
    line: 15,
    files: [a('stored'), b('stored')],
    objects: [ce('focus')],
    out: upTo(13),
  },
  {
    title: 'Plain SHA-1',
    caption:
      'The name is the SHA-1 of a short header, "blob", the size and a zero byte, followed by the content. sha1sum gets the same answer git did.',
    line: 18,
    files: [a('stored'), b('stored')],
    hash: { input: ['blob 6\\0', 'hello\\n'], result: '→ ce01362' },
    objects: [ce('focus')],
    out: upTo(15),
  },
  {
    title: 'Change one byte',
    caption:
      'b.txt gets an exclamation mark. Its content is now different, so its name would be different too. Git doesn’t see the change until you add it.',
    line: 21,
    files: [a('stored'), b('changed', 'hello!')],
    hash: { input: ['blob 7\\0', 'hello!\\n'], result: '→ 4effa19' },
    objects: [ce()],
    out: upTo(15),
  },
  {
    title: 'A new object, the old one kept',
    caption:
      'Adding b.txt writes a second object, 4effa19. Nothing was edited in place: objects are never changed, only added. ce01362 is still there for a.txt.',
    line: 23,
    files: [a('stored'), b('stored', 'hello!')],
    objects: [fe('focus'), ce()],
    out: upTo(19),
  },
  {
    title: 'Content in, name out',
    caption:
      'The same content always gets the same name, and a name never changes its content. Every git command builds on that: commits and branches are just more objects and names.',
    line: 26,
    files: [a('stored'), b('stored', 'hello!')],
    objects: [fe(), ce('focus')],
    out: OUT,
  },
]
