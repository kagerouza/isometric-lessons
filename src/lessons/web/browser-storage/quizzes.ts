/**
 * Quiz code and answers: language-neutral. Each was run three times in headless Edge with scripts/check-web.mjs
 * (served over http://localhost); answers are the logged output without the `log · ` prefix, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `<script>
  localStorage.count = 1
  localStorage.count += 1
  const { count } = localStorage
  console.log(count, typeof count)
  localStorage.setItem('user', null)
  console.log(localStorage.getItem('user') === null)
  console.log(localStorage.getItem('nope'))
</script>`,
    answer: '11 string · false · null',
  },
  {
    code: `<script>
  const req = indexedDB.open('shop', 1)
  req.onupgradeneeded = () =>
    req.result.createObjectStore('carts')
  req.onsuccess = async () => {
    const tx = req.result.transaction('carts',
      'readwrite')
    const carts = tx.objectStore('carts')
    carts.put('pen', 1)
    console.log('first put ok')
    await new Promise((r) => setTimeout(r, 10))
    try {
      carts.put('ink', 2)
      console.log('second put ok')
    } catch (e) {
      console.log(e.name)
    }
    done()
  }
</script>`,
    answer: 'first put ok · TransactionInactiveError',
  },
  {
    code: `<script>
  const MB = 1024 * 1024
  for (const n of [4, 5]) {
    try {
      const big = 'x'.repeat(n * MB)
      localStorage.setItem('big', big)
      console.log(n, 'ok')
    } catch (e) {
      console.log(n, e.name)
    }
  }
</script>`,
    answer: '4 ok · 5 QuotaExceededError',
  },
]
