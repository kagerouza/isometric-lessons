/**
 * Quiz code and answers: language-neutral. Each was run in headless Edge with
 * `node scripts/check-css.mjs predict.html --trace` (800 × 600, DPR 1) at least five times; the output held in
 * every run (see the note in steps.ts about the 2 s wait). Answers are the logged lines, verbatim.
 */
export const quizzes = [
  {
    code: `<style>
  .box {
    width: 100px; height: 100px;
    background: teal;
  }
</style>
<div class="box"></div>
<script>
  const box = document.querySelector('.box')
  const raf = () => new Promise(requestAnimationFrame)
  onload = () => setTimeout(async () => {
    await raf(); await raf()
    performance.mark('start')
    box.style.background = 'tomato'
    await raf(); await raf()
    performance.mark('end')
    console.log(getComputedStyle(box).backgroundColor)
    done()
  }, 2000)
</script>`,
    answer: 'rgb(255, 99, 71), then trace · RecalcStyle ×1 · PrePaint ×2 · Paint ×2 · Layerize ×2',
    flags: ['--trace'],
  },
  {
    code: `<style>
  .box {
    width: 100px; height: 100px;
    background: teal;
    transform: translateX(0);
  }
</style>
<div class="box"></div>
<script>
  const box = document.querySelector('.box')
  const raf = () => new Promise(requestAnimationFrame)
  onload = () => setTimeout(async () => {
    await raf(); await raf()
    performance.mark('start')
    box.style.transform = 'translateX(50px)'
    await raf(); await raf()
    performance.mark('end')
    console.log('x:', box.getBoundingClientRect().x)
    done()
  }, 2000)
</script>`,
    answer: 'x: 58, then trace · RecalcStyle ×1 · PrePaint ×2 · Layerize ×2',
    flags: ['--trace'],
  },
  {
    code: `<style>
  .box {
    width: 100px; height: 100px;
    background: teal;
    position: relative; left: 0;
  }
</style>
<div class="box"></div>
<script>
  const box = document.querySelector('.box')
  const raf = () => new Promise(requestAnimationFrame)
  onload = () => setTimeout(async () => {
    await raf(); await raf()
    performance.mark('start')
    box.style.left = '50px'
    await raf(); await raf()
    performance.mark('end')
    console.log('x:', box.getBoundingClientRect().x)
    done()
  }, 2000)
</script>`,
    answer: 'x: 58, then trace · RecalcStyle ×1 · Layout ×1 · PrePaint ×2 · Paint ×2 · Layerize ×2',
    flags: ['--trace'],
  },
]
