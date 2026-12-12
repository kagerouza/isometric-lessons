/**
 * Quiz code and answers: language-neutral. Each was run in headless Edge with scripts/check-web.mjs (served over
 * http://localhost); answers are the logged output without the `log · ` prefix, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `<x-a data-n="1"></x-a>
<script>
  class XA extends HTMLElement {
    constructor() {
      super()
      console.log('ctor', this.dataset.n ?? null)
    }
  }
  customElements.define('x-a', XA)
  const b = document.createElement('x-a')
  b.setAttribute('data-n', '2')
  document.body.append(b)
</script>`,
    answer: 'ctor 1 · ctor null',
  },
  {
    code: `<div id="a"><x-b></x-b></div>
<div id="b"></div>
<script>
  class XB extends HTMLElement {
    connectedCallback() {
      console.log('in', this.parentNode.id)
    }
    disconnectedCallback() {
      console.log('out')
    }
  }
  customElements.define('x-b', XB)
  const el = document.querySelector('x-b')
  document.getElementById('b').append(el)
</script>`,
    answer: 'in a · out · in b',
  },
  {
    code: `<style>
  x-c:not(:defined) { display: none; }
</style>
<x-c>hi</x-c>
<script>
  const el = document.querySelector('x-c')
  const shown = () => getComputedStyle(el).display
  console.log('start', shown())
  customElements.whenDefined('x-c')
    .then(() => console.log('then', shown()))
  class XC extends HTMLElement {}
  customElements.define('x-c', XC)
  console.log('sync', shown())
</script>`,
    answer: 'start none · sync inline · then inline',
  },
]
