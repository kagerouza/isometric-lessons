import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Served on localhost:5300 and run in headless Edge over the DevTools protocol
 * (`node scripts/check-browser-lesson.mjs src/lessons/browser/accessibility-tools`). page.ax() reads
 * Accessibility.getFullAXTree, the tree the Accessibility pane shows, and prints role, computed name and focusable;
 * the driver keeps only the element's own line. page.contrast() is CSS.getBackgroundColors plus the computed color,
 * the inputs to the contrast checker in the color picker. Output copied verbatim; identical over three runs.
 */
export const code = `// @file: index.html
<!doctype html>
<link rel="stylesheet" href="/style.css">
<button id="save">Save</button>
<div id="buy" class="btn">Buy</div>
<input id="email">
<label>Name <input id="name"></label>
<button id="x"><svg class="icon"></svg></button>
<button id="x2" aria-label="Close">
  <svg class="icon"></svg>
</button>
<p class="hint">Free delivery over $50</p>
<script src="/app.js"></script>

// @file: style.css
.btn { background: teal; color: white; }
.hint { color: #aaa; }

// @file: app.js
buy.onclick = () => console.log('bought')

// @file: run.js
const page = await open('/')
const ax = async (sel) => (await page.ax(sel))[0]
console.log(await ax('#save'))
console.log(await ax('#buy'))
await page.press('Tab')
await page.press('Tab')
console.log('2nd Tab:', await page.eval(
  'document.activeElement.id'))
console.log(await ax('#email'))
console.log(await ax('#name'))
console.log(await ax('#x'))
console.log(await ax('#x2'))
console.log(await page.contrast('.hint'))
console.log(await page.contrast('.btn'))`

/** The line that contains `text` (1-based), so steps can't drift from the code. */
const at = (text: string) => code.split('\n').findIndex((l) => l.includes(text)) + 1

/**
 * A plate in the scene. focus: in play now · held: markup at rest · ok: has a role and a name, passes ·
 * cost: no name, no role, fails · idle: skipped, not announced.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** The HTML element in question. */
  sent: Plate[]
  /** What the Accessibility pane shows. */
  panel: Plate[]
  /** What a screen reader or keyboard user gets. */
  live: Plate[]
}

const OUT = [
  'button "Save" · focusable',
  'generic (no name)',
  '2nd Tab: email',
  'textbox (no name) · focusable',
  'textbox "Name" · focusable',
  'button (no name) · focusable',
  'button "Close" · focusable',
  '2.32:1 · AA fail',
  '4.77:1 · AA pass',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })
const pane = (role: string, name: string, ok: boolean, focus = 'focusable') => [
  p('d-role', `role: ${role}`, ok ? 'ok' : 'cost', !ok),
  p('d-name', `name: ${name}`, ok ? 'ok' : 'cost'),
  p('d-focus', focus, focus === 'focusable' ? 'ok' : 'cost'),
]

export const steps: Step[] = [
  {
    title: 'A real button',
    caption: 'Select the element and open the Accessibility pane. A <button> has the role button, a name taken from its text, and it’s focusable: a screen reader says “Save, button”.',
    line: at("console.log(await ax('#save'))"),
    sent: [p('s-save', '<button> Save', 'focus')],
    panel: pane('button', 'Save', true),
    live: [p('l-say', '“Save, button”', 'ok')],
    out: upTo(1),
  },
  {
    title: 'A div with a click handler',
    caption: 'It looks like a button and works with a mouse. The tree says generic, no name, and it isn’t focusable: a screen reader announces nothing it can press.',
    line: at("console.log(await ax('#buy'))"),
    sent: [p('s-save', '<button> Save', 'held'), p('s-buy', '<div> Buy', 'focus')],
    panel: [p('d-role', 'role: generic', 'cost', true), p('d-name', 'name: none', 'cost'), p('d-focus', 'not focusable', 'cost')],
    live: [p('l-say', '“Buy” as text', 'cost')],
    out: upTo(2),
  },
  {
    title: 'Tab skips it',
    caption: 'Press Tab twice from the top: the first lands on Save, the second on the email field. The div is never reached, so a keyboard user can’t buy anything.',
    line: at("console.log('2nd Tab:'"),
    sent: [p('s-save', '<button> Save', 'held'), p('s-buy', '<div> Buy', 'idle'), p('s-email', '<input> email', 'held')],
    panel: [p('d-tab1', 'Tab 1: save', 'ok'), p('d-tab2', 'Tab 2: email', 'focus')],
    live: [p('l-skip', 'Buy skipped', 'cost', true)],
    out: upTo(3),
  },
  {
    title: 'An input without a label',
    caption: 'The email field is a focusable textbox with no name. A screen reader says “edit text” and nothing about what to type in it.',
    line: at("console.log(await ax('#email'))"),
    sent: [p('s-email', '<input> email', 'focus')],
    panel: pane('textbox', 'none', false),
    live: [p('l-say', '“edit text”', 'cost')],
    out: upTo(4),
  },
  {
    title: 'A label gives it a name',
    caption: 'Wrapping the input in a <label> (or for= pointing at its id) makes the label text its name. The pane shows where the name came from under Computed Properties.',
    line: at('<label>Name <input id="name"></label>'),
    sent: [p('s-name', '<label> Name', 'focus')],
    panel: pane('textbox', 'Name', true),
    live: [p('l-say', '“Name, edit”', 'ok')],
    out: upTo(5),
  },
  {
    title: 'An icon button with no name',
    caption: 'A <button> holding only an SVG has the right role and is focusable, but has no text, so no name. A screen reader says just “button”.',
    line: at("console.log(await ax('#x'))"),
    sent: [p('s-x', '<button> <svg>', 'focus')],
    panel: [p('d-role', 'role: button', 'ok'), p('d-name', 'name: none', 'cost', true), p('d-focus', 'focusable', 'ok')],
    live: [p('l-say', '“button”', 'cost')],
    out: upTo(6),
  },
  {
    title: 'aria-label names it',
    caption: 'aria-label="Close" gives the icon button a name without visible text. The pane now shows name: Close, and the screen reader says “Close, button”.',
    line: at('<button id="x2" aria-label="Close">'),
    sent: [p('s-x', '<button> <svg>', 'held'), p('s-x2', 'aria-label', 'focus')],
    panel: pane('button', 'Close', true),
    live: [p('l-say', '“Close, button”', 'ok')],
    out: upTo(7),
  },
  {
    title: 'Contrast: #aaa on white fails',
    caption: 'Hover a colour swatch in Styles and the picker shows the contrast ratio. #aaa on white is 2.32:1; normal text needs 4.5:1 for AA. Many users can’t read it in sunlight.',
    line: at('.hint { color: #aaa; }'),
    sent: [p('s-hint', '.hint #aaa', 'focus')],
    panel: [p('d-ratio', '2.32:1', 'cost', true), p('d-aa', 'AA fail', 'cost')],
    live: [p('l-read', 'hard to read', 'cost')],
    out: upTo(8),
  },
  {
    title: 'Contrast: white on teal passes',
    caption: 'The .btn colours give 4.77:1, above 4.5:1. The checker reads the background colour behind the text; over an image or a gradient it can’t, so check those by eye.',
    line: at("console.log(await page.contrast('.btn'))"),
    sent: [p('s-hint', '.hint #aaa', 'held'), p('s-btn', '.btn teal', 'focus')],
    panel: [p('d-ratio', '4.77:1', 'ok'), p('d-aa', 'AA pass', 'ok')],
    live: [p('l-read', 'readable', 'ok')],
    out: OUT,
  },
]
