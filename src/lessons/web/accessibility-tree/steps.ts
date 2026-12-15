import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run in headless Edge with `node scripts/check-web.mjs accessibility-tree.html` (served over http://localhost).
 * Output copied verbatim; identical on three runs.
 *
 * Edge 159 does not expose element.computedRole / computedName to pages (they sit behind an experimental flag), so
 * role() and name() are a small, documented slice of the HTML-AAM and accname rules. Their output was checked against
 * Edge's real accessibility tree (DevTools protocol, Accessibility.getFullAXTree): same roles and names for every
 * element here (Chromium calls the img role "image"). The tab order was checked by pressing real Tab keys the same way:
 * Help, Save, Close, Search. focus() is real: it only moves focus to elements the browser considers focusable.
 */
export const code = `<div onclick="save()">Save</div>
<button onclick="save()">Save</button>
<button aria-label="Close">×</button>
<label for="q">Search</label> <input id="q">
<img alt="Logo">
<h2 id="t">Cart</h2>
<ul aria-labelledby="t"><li>pen</li></ul>
<a href="#help" tabindex="2">Help</a>
<script>
  // a small slice of the HTML-AAM and accname rules
  const ROLES = { BUTTON: 'button', A: 'link',
    INPUT: 'textbox', IMG: 'img', H2: 'heading',
    UL: 'list' }
  const role = (el) => el.getAttribute('role')
    ?? ROLES[el.tagName] ?? 'generic'
  const byId = (id) => document.getElementById(id)
  const text = (el) => ['button', 'heading', 'link']
    .includes(role(el)) ? el.textContent : ''
  const name = (el) => {
    const by = el.getAttribute('aria-labelledby')
    if (by) return byId(by).textContent
    return el.getAttribute('aria-label')
      ?? el.labels?.[0]?.textContent
      ?? el.alt ?? text(el)
  }
  const focusable = (el) => {
    el.focus()
    return document.activeElement === el
  }
  const els = [...document.querySelectorAll(
    'body > :not(script, label)')]
  for (const el of els) {
    const tag = el.tagName.toLowerCase()
    const n = JSON.stringify(name(el))
    console.log(tag, role(el), n, focusable(el))
  }
  const order = (el) => el.tabIndex || 1e9
  const tab = els.filter((el) => focusable(el)
    && el.tabIndex >= 0)
  tab.sort((a, b) => order(a) - order(b))
  console.log('Tab:', tab.map(name).join(' → '))
</script>`

export type Row = 'div' | 'save' | 'close' | 'input' | 'img' | 'h2' | 'ul' | 'link'

export interface Step extends BaseStep {
  /** How many rows of the accessibility tree have been computed (printed) so far. */
  shown: number
  /** Rows in focus this step (amber). */
  focus: Row[]
  /** The Tab order badges are shown. */
  tab: boolean
  /** The div "button" is marked as the failure. */
  fail?: boolean
}

const L = [
  'log · div generic "" false',
  'log · button button "Save" true',
  'log · button button "Close" true',
  'log · input textbox "Search" true',
  'log · img img "Logo" false',
  'log · h2 heading "Cart" false',
  'log · ul list "Cart" false',
  'log · a link "Help" true',
  'log · Tab: Help → Save → Close → Search',
]
const upto = (n: number) => L.slice(0, n)

export const steps: Step[] = [
  {
    title: 'Two trees, not one',
    caption:
      'The browser builds a second tree from the DOM: the accessibility tree. Screen readers, voice control and switch devices read that one. Each node has a role, a name and states such as focusable.',
    line: 1,
    shown: 0,
    focus: [],
    tab: false,
    out: [],
  },
  {
    title: 'A div that looks like a button',
    caption:
      'The <div> with onclick has no role (generic) and no name: a generic node doesn’t take its name from its text. focus() does nothing either. To assistive tech it is plain text, not a control.',
    line: 35,
    shown: 1,
    focus: ['div'],
    tab: false,
    fail: true,
    out: upto(1),
  },
  {
    title: 'A real button gets all three',
    caption:
      '<button> brings the role button, a name from its content (“Save”) and focus. It also answers Enter and Space with a click, for free. The two look the same on screen; only one is a button.',
    line: 2,
    shown: 2,
    focus: ['save'],
    tab: false,
    out: upto(2),
  },
  {
    title: 'aria-label replaces the content',
    caption:
      'The × button would be named “×”. aria-label="Close" takes priority over the content, so a screen reader says “Close, button”. Use it when the visible content is an icon.',
    line: 22,
    shown: 3,
    focus: ['close'],
    tab: false,
    out: upto(3),
  },
  {
    title: 'A label names its input',
    caption:
      '<label for="q"> ties the text “Search” to the input; input.labels holds it. Clicking the label focuses the input too. An input without a label gets no name, however clear the page looks.',
    line: 23,
    shown: 4,
    focus: ['input'],
    tab: false,
    out: upto(4),
  },
  {
    title: 'alt is the image’s name',
    caption:
      'alt="Logo" names the img. An image is not focusable and needs no focus: it is read as the reader moves through the page. alt="" marks an image as decoration and removes it from the tree.',
    line: 24,
    shown: 5,
    focus: ['img'],
    tab: false,
    out: upto(5),
  },
  {
    title: 'aria-labelledby borrows text',
    caption:
      'The <ul> has aria-labelledby="t", so its name is the h2’s text: list “Cart”. It wins over every other source. The h2 itself is a heading named by its content; headings are how screen reader users skim.',
    line: 21,
    shown: 7,
    focus: ['h2', 'ul'],
    tab: false,
    out: upto(7),
  },
  {
    title: 'A link with tabindex="2"',
    caption:
      'An <a> with href is a link named by its text, and focusable. This one also has tabindex="2", a positive number. That changes where it sits in the Tab order, as the next line shows.',
    line: 8,
    shown: 8,
    focus: ['link'],
    tab: false,
    out: upto(8),
  },
  {
    title: 'Positive tabindex jumps the queue',
    caption:
      'Tab visits positive tabindex values first, smallest first, then every tabindex 0 element in DOM order. So Help, placed last, is reached first. The div is never reached at all.',
    line: 41,
    shown: 8,
    focus: ['link'],
    tab: true,
    out: upto(9),
  },
  {
    title: 'Fix it with the element, not ARIA',
    caption:
      'role="button" tabindex="0" would give the div a role, a name and focus, but still no Enter or Space: you would write the key handling yourself. <button> does all of it. The first rule of ARIA: use the native element.',
    shown: 8,
    focus: ['div', 'save'],
    tab: true,
    fail: true,
    out: upto(9),
  },
]
