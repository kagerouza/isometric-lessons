import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "ESM and CommonJS together". Technical terms (ESM, CommonJS, module, loader,
 * require, import, namespace, default export, named export, cache, package.json, exports map…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Giriş faylı CommonJS-dir',
    caption:
      '.js faylı ən yaxın package.json-un "type" field-inə baxır. Burada package.json yoxdur, ona görə .js CommonJS deməkdir. "type" nə desə də, .cjs həmişə CommonJS, .mjs isə həmişə ESM-dir.',
  },
  {
    title: 'ESM-in require()-ı: rədd',
    caption:
      'require synchronous-dur, ES module isə top-level await gözləyə bilər. Ona görə Node 20 app.mjs-in bir sətrini belə işlətmədən rədd edir: ERR_REQUIRE_ESM. Node 22.12 və sonrakılar top-level await-i olmayan ES module-u require edə bilir.',
  },
  {
    title: 'import() CommonJS-dən işləyir',
    caption:
      'Dynamic import() istənilən CommonJS faylında icazəlidir. O promise qaytarır, ona görə ES loader tələsmir: app.mjs-i parse edir, import-larını tapır, onları yükləyir, sonra işlədir.',
  },
  {
    title: 'ESM .cjs faylını import edir',
    caption:
      'old.cjs CommonJS kimi, require.cache-də işləyir. Named export-lar vermək üçün Node onun mətnini işlətmədən skan edir. exports.hits-i tapır; Object.assign-in əlavə etdiyini görə bilmir.',
  },
  {
    title: 'default module.exports-dur',
    caption:
      'Namespace-də default var, o bütöv module.exports obyektidir, bir də hits, skanın tapdığı yeganə ad. late həqiqətən var, amma ona yalnız default import ilə çatmaq olur.',
  },
  {
    title: 'ESM-də __dirname yoxdur',
    caption:
      'ES module funksiyaya bükülmür, ona görə require, module, exports, __filename və __dirname orada yoxdur. typeof throw etmək əvəzinə sadəcə undefined deyir.',
  },
  {
    title: 'import.meta.dirname',
    caption:
      'ESM hər module-a aid məlumatları import.meta-da saxlayır. import.meta.url həmişə var; import.meta.dirname və .filename Node 20.11 və 21.2-də gəldi. Köhnə kod fileURLToPath(import.meta.url) işlədir.',
  },
  {
    title: 'Promise resolve olur',
    caption:
      'app.mjs bitdi, ona görə import() onun namespace obyekti ilə resolve olur. CommonJS callback-inə qayıdırıq, app.hello export olunmuş string-dir.',
  },
  {
    title: 'Bir paket, iki giriş nöqtəsi',
    caption:
      'dual-ın "exports" map-ində şərtlər var: require r.cjs-i, import isə i.mjs-i alır. Hər loader öz cache-ini saxlayır, ona görə paket indi iki dəfə var, hər nüsxənin öz n-i ilə.',
  },
  {
    title: 'Dual package hazard',
    caption:
      'Hər inc() öz nüsxəsini artırır: 1 və 1, halbuki tək ortaq sayğac 1 və 2 verərdi. İstənilən state, cache, singleton və ya instanceof yoxlaması eyni cür bölünür.',
  },
]

export const legend = ['indi işləyir və ya keçir', 'yüklənib, loader-in cache-ində', 'bitib, təhvil verilib', 'rədd edilib və ya ikinci nüsxə']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Node-da yan-yana iki module loader var. <Term>CommonJS loader</Term> (bax:{' '}
          <LessonLink course="node" slug="commonjs">CommonJS içəridən</LessonLink>) faylı funksiyaya bükür və{' '}
          <Code>require</Code> çağırdığın anda, synchronous işlədir, nəticəni <Code>require.cache</Code>-də saxlayır.{' '}
          <Term>ESM loader</Term> isə əvvəlcə faylı parse edir, bütün graph-ı qurmaq üçün hər <Code>import</Code>-un
          arxasınca gedir, adları bir-birinə bağlayır və yalnız sonra işlədir; yolda gözləyə bilər, ona görə
          asynchronous-dur. Hər loader-in öz cache-i var. Interop-un bütün qaydaları buradan çıxır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Hansı loader?">
            <Code>.mjs</Code> həmişə ESM, <Code>.cjs</Code> həmişə CommonJS-dir. <Code>.js</Code> faylı ən yaxın{' '}
            <Code>package.json</Code>-dakı <Code>"type"</Code>-a baxır: <Code>"module"</Code> ESM deməkdir; yoxdursa və ya{' '}
            <Code>"commonjs"</Code>-dirsə, CommonJS.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="ESM → CommonJS">
            CommonJS faylının <Code>import</Code>-u işləyir. Onun default export-u <Code>module.exports</Code>-dur;
            named export-lar mətni skan edərək təxmin edilir, ona görə yalnız sadə yazılanlar görünür.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="CommonJS → ESM">
            <Code>import()</Code> həmişə işləyir və namespace obyektinin promise-ini qaytarır. Node 20-də ES module-un{' '}
            <Code>require()</Code>-ı <Code>ERR_REQUIRE_ESM</Code> throw edir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="İki nüsxə">
            hər iki build-i olan paket hər loader tərəfindən bir dəfə yüklənə bilər və iki ayrı state yaranır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Loader-i faylın içindəki sintaksis yox, faylın uzantısı və ən yaxın package.json-un "type"-ı seçir.',
            'CommonJS faylından import x sənə module.exports-u verir. import * as ns statik skanın tapdığı adları da əlavə edir.',
            'exports.x = … kimi, və ya sadə identifier-lərlə module.exports = { x, y } kimi yazılan adlar tapılır. Runtime-da hesablanan heç nə tapılmır.',
            'CommonJS-dən ESM-i await import() ilə yüklə. Node 20-də ESM-in require()-ı ERR_REQUIRE_ESM throw edir.',
            'ESM-də require, module, exports, __filename və __dirname yoxdur. import.meta.url, import.meta.dirname (Node 20.11+) və ya createRequire(import.meta.url) işlət.',
            '"exports" map-i require və import-u fərqli fayllara göndərən paket ikisi də istifadə olunanda iki dəfə yüklənir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="require(esm) Node versiyasından asılıdır">
            Bu dərs Node 20.11-də işləyir, orada ES module-un <Code>require()</Code>-ı həmişə throw edir. Node 22.12{' '}
            <Code>require(esm)</Code>-i default olaraq işə saldı (sonra Node 20.19-a da gətirildi): ES module və onun
            import etdiyi hər şeydə top-level <Code>await</Code> yoxdursa, işləyir və namespace obyektini qaytarır.
            Top-level await varsa, <Code>ERR_REQUIRE_ASYNC_MODULE</Code> throw edir. Köhnə Node-u hələ dəstəkləyən
            kitabxanada buna güvənmə.
          </Trap>
          <Trap title="Olmayan named import bütün graph-ı yıxır">
            <Code>{"import { late } from './old.cjs'"}</Code> link zamanı, heç bir kod işləməmiş yoxlanır:{' '}
            <Code>SyntaxError</Code> (“Named export 'late' not found”) throw edir və graph-da heç nə işləmir. Default-u
            import et və property-ni ondan oxu.
          </Trap>
          <Trap title="Dual package hazard səssizdir">
            İki nüsxə çökmür. Onlarda iki cache, iki connection pool, iki registry olur; <Code>instanceof</Code> onlar
            arasında alınmır. Bundan qaçmaq üçün bir format göndər (yalnız ESM, indi ki yeni Node onu require edə bilir),
            və ya bir build-i digərini re-export edən nazik wrapper et ki, state-in bir nüsxəsi olsun.
          </Trap>
          <Trap title="import()-un nəticəsi module-un default-u deyil">
            <Code>{"const m = await import('./x.mjs')"}</Code> namespace obyektini verir. Default export{' '}
            <Code>m.default</Code>-dadır; ikinci quiz məhz buna ilişir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Eyni export-lu iki CommonJS faylı: ESM hansı adları görür?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Node named export-ları mətni skan edərək tapır, heç vaxt işlədərək yox. module.exports = { x, y } oxuya bildiyi object literal-dır. make() istənilən şeyi qaytara bilər, ona görə b yalnız default alır; b.default.x yenə işləyir."
          />
          <Quiz
            question="CommonJS-dən import(): nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="import() default export ilə yox, module namespace obyekti ilə resolve olur. Funksiya greet.default-dadır, ona görə greet('Ana') TypeError throw edir və catch onu çap edir."
          />
          <Quiz
            question="exports işlədən .js faylı: Node 20-də nə olur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Uzantı .js-dir və ən yaxın package.json, yəni lib/package.json, type module deyir, ona görə util.js içindəki sintaksisdən asılı olmayaraq ES module-dur. Node 20 ES module-u require etməkdən imtina edir. Onu util.cjs adlandır və ya type field-ini sil."
          />
        </div>
      </Section>
    </Article>
  )
}
