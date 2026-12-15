/**
 * Quiz code and answers: language-neutral. Each was run in headless Edge with scripts/check-web.mjs (served over
 * http://localhost); answers are the logged output without the `log · ` prefix, lines joined with " · ".
 * Extra checks against Edge's real accessibility tree and real Tab / Enter keys (DevTools protocol, not part of the
 * lesson checker): the role="button" div is a button node but Enter does not click it; the aria-hidden button is
 * missing from the tree yet still focusable and clickable with Enter; input b has an empty name, input c is named
 * "Phone" from its placeholder.
 */
export const quizzes = [
  {
    code: `<div id="a">plain</div>
<div id="b" tabindex="-1">minus one</div>
<div id="c" role="button" tabindex="0">role</div>
<script>
  const all = document.querySelectorAll('div')
  for (const el of all) {
    el.focus()
    const got = document.activeElement === el
    console.log(el.id, el.tabIndex, got)
  }
</script>`,
    answer: 'a -1 false · b -1 true · c 0 true',
  },
  {
    code: `<button id="d" disabled>off</button>
<button id="e" aria-hidden="true">hidden</button>
<a id="f">no href</a>
<script>
  const all = document.querySelectorAll('[id]')
  for (const el of all) {
    el.focus()
    const got = document.activeElement === el
    console.log(el.id, el.tabIndex, got)
  }
</script>`,
    answer: 'd 0 false · e 0 true · f 0 false',
  },
  {
    code: `<label>Email <input id="a"></label>
<label for="name">Name</label> <input id="b">
<input id="c" placeholder="Phone">
<script>
  const all = document.querySelectorAll('input')
  for (const el of all) {
    const label = el.labels[0]?.textContent.trim()
    const n = el.labels.length
    console.log(el.id, n, label ?? '-')
  }
</script>`,
    answer: 'a 1 Email · b 0 - · c 0 -',
  },
]
