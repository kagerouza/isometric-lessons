import { useLayoutEffect, useState, type RefObject } from 'react'

/**
 * Crops the empty floor above and below a lesson's scene. Scenes set their viewBox from the whole floor plus room for
 * tall blocks, but most steps use a band across the middle, so the frame was up to twice as tall as its content.
 *
 * On mount the player renders every step once, hidden, into `probe`; this hook measures the union of what they draw
 * (everything but the floor grid, marked `data-iso-floor`) and returns a viewBox with the same x range, cropped
 * vertically to that union plus `pad`. The crop is the same for every step, so the frame never changes height while
 * stepping. Until measured (and if measuring fails) box is null and the scene keeps its own viewBox.
 */
export function useSceneCrop(
  probe: RefObject<HTMLElement | null>,
  key: string,
  pad = 28,
): { measured: boolean; box: string | null } {
  const [crop, setCrop] = useState<{ key: string; box: string | null } | null>(null)
  const done = crop?.key === key

  useLayoutEffect(() => {
    if (done) return
    const svgs = probe.current?.querySelectorAll<SVGSVGElement>('svg[viewBox]') ?? []
    let base: number[] | null = null
    let top = Infinity
    let bottom = -Infinity
    for (const svg of svgs) {
      const vb = svg
        .getAttribute('viewBox')!
        .split(/[\s,]+/)
        .map(Number)
      if (vb.length !== 4 || vb.some((n) => !Number.isFinite(n))) continue
      if (!base) base = vb
      else if (vb.some((n, i) => n !== base![i])) {
        // Steps use different viewBoxes: the scene manages its own framing, leave it alone.
        base = null
        break
      }
      for (const el of svg.children) {
        if (!(el instanceof SVGGraphicsElement) || el.hasAttribute('data-iso-floor') || el.tagName === 'defs') continue
        const b = el.getBBox()
        if (!b.width && !b.height) continue
        // getBBox ignores the element's own transform (IsoBlock moves its group with one), so map the box into the
        // svg's user space through the element's matrix relative to the svg.
        const svgM = svg.getScreenCTM()
        const elM = el.getScreenCTM()
        const m = svgM && elM ? svgM.inverse().multiply(elM) : null
        const ys = m
          ? [b.y, b.y + b.height].flatMap((y) => [b.x, b.x + b.width].map((x) => m.b * x + m.d * y + m.f))
          : [b.y, b.y + b.height]
        top = Math.min(top, ...ys)
        bottom = Math.max(bottom, ...ys)
      }
    }
    let box: string | null = null
    if (base && Number.isFinite(top)) {
      const [x, y, w, h] = base
      const y0 = Math.max(y, top - pad)
      const y1 = Math.min(y + h, bottom + pad)
      // Only worth it when it removes at least a tenth of the height.
      if (y1 - y0 < h * 0.9) box = `${x} ${round(y0)} ${w} ${round(y1 - y0)}`
    }
    // Measured from the DOM after layout, so it can only be set here.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCrop({ key, box })
  }, [done, key, pad, probe])

  return { measured: done, box: done ? crop.box : null }
}

function round(n: number) {
  return Math.round(n * 100) / 100
}
