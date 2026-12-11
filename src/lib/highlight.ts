import type { HighlighterCore } from 'shiki/core'

let highlighter: Promise<HighlighterCore> | null = null

/** Lazily builds one small highlighter (JS only, one theme, JS regex engine: no wasm). */
function getHighlighter() {
  highlighter ??= (async () => {
    const [{ createHighlighterCore }, { createJavaScriptRegexEngine }] = await Promise.all([
      import('shiki/core'),
      import('shiki/engine/javascript'),
    ])
    return createHighlighterCore({
      themes: [import('shiki/themes/vitesse-dark.mjs')],
      langs: [import('shiki/langs/javascript.mjs')],
      engine: createJavaScriptRegexEngine(),
    })
  })()
  return highlighter
}

export async function highlightJs(code: string): Promise<string> {
  const h = await getHighlighter()
  return h.codeToHtml(code, { lang: 'javascript', theme: 'vitesse-dark' })
}
