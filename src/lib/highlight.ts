import type { HighlighterCore } from 'shiki/core'

export type CodeLang = 'javascript' | 'html' | 'css' | 'sql' | 'shellscript'

let highlighter: Promise<HighlighterCore> | null = null
const loaded = new Set<CodeLang>()

/** Lazily builds one small highlighter (one theme, JS regex engine: no wasm). HTML, CSS, SQL and shell load on first use. */
function getHighlighter() {
  highlighter ??= (async () => {
    const [{ createHighlighterCore }, { createJavaScriptRegexEngine }] = await Promise.all([
      import('shiki/core'),
      import('shiki/engine/javascript'),
    ])
    loaded.add('javascript')
    return createHighlighterCore({
      themes: [import('shiki/themes/vitesse-dark.mjs')],
      langs: [import('shiki/langs/javascript.mjs')],
      engine: createJavaScriptRegexEngine(),
    })
  })()
  return highlighter
}

/** The language a code panel title implies: page.html → html, site.css → css, query.sql → sql, repo.sh → shellscript, else javascript. */
export function langFor(filename: string | undefined): CodeLang {
  if (filename?.endsWith('.html')) return 'html'
  if (filename?.endsWith('.css')) return 'css'
  if (filename?.endsWith('.sql')) return 'sql'
  if (filename?.endsWith('.sh')) return 'shellscript'
  return 'javascript'
}

export async function highlight(code: string, lang: CodeLang = 'javascript'): Promise<string> {
  const h = await getHighlighter()
  if (!loaded.has(lang)) {
    // html embeds css and javascript, so it pulls both in.
    await h.loadLanguage(
      lang === 'html'
        ? import('shiki/langs/html.mjs')
        : lang === 'sql'
          ? import('shiki/langs/sql.mjs')
          : lang === 'shellscript'
            ? import('shiki/langs/shellscript.mjs')
            : import('shiki/langs/css.mjs'),
    )
    loaded.add(lang)
    if (lang === 'html') loaded.add('css')
  }
  return h.codeToHtml(code, { lang, theme: 'vitesse-dark' })
}

export const highlightJs = (code: string) => highlight(code, 'javascript')
