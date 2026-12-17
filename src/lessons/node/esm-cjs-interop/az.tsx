import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "ESM and CommonJS together" (Node 26.15). Technical terms (ESM, CommonJS, module, loader,
 * require, import, namespace, default export, named export, cache, package.json, exports map, top-level await…)
 * stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Giriş faylı CommonJS-dir',
    caption:
      '.js faylı ən yaxın package.json-un "type" field-inə baxır. Burada package.json yoxdur, ona görə .js CommonJS deməkdir. "type" nə desə də, .cjs həmişə CommonJS, .mjs isə həmişə ESM-dir.',
  },
  {
    title: 'ESM-in require()-ı: icazəlidir',
    caption:
      'require synchronous-dur, amma Node 26 ona yenə də ES module verə bilir: ES loader app.mjs-i parse edir, import-larını yükləyir və require qayıtmazdan əvvəl bütün graph-ı işlədir. Həmin graph-da heç nə top-level await gözləməməlidir.',
  },
  {
    title: 'ESM .cjs faylını import edir',
    caption:
      'old.cjs CommonJS kimi, require.cache-də işləyir. Named export-lar vermək üçün Node onun mətnini işlətmədən skan edir. exports.hits-i tapır; Object.assign-in əlavə etdiyini görə bilmir.',
  },
  {
    title: 'default module.exports-dur',
    caption:
      "Namespace-də default var, o bütöv module.exports obyektidir; hits, skanın tapdığı yeganə ad; bir də üçüncü ad, 'module.exports'. late həqiqətən var, amma ona yalnız default import ilə çatmaq olur.",
  },
  {
    title: "'module.exports' adı",
    caption:
      "'module.exports' identifier deyil, ona görə ona string key ilə çatırsan: ns['module.exports']. O, default ilə eyni obyektdir: true. Burada import olunan hər CommonJS faylı default-un yanında bu adı da alır.",
  },
  {
    title: 'ESM-də __dirname yoxdur',
    caption:
      'ES module funksiyaya bükülmür, ona görə require, module, exports, __filename və __dirname orada yoxdur. typeof throw etmək əvəzinə sadəcə undefined deyir.',
  },
  {
    title: 'import.meta.dirname',
    caption:
      'ESM hər module-a aid məlumatları import.meta-da saxlayır: url file:// URL-dir, dirname və filename isə adi path-lardır. require-ın özü lazımdırsa, createRequire(import.meta.url) onu düzəldir.',
  },
  {
    title: 'require() namespace qaytarır',
    caption:
      'app.mjs bitdi, ona görə require onun namespace obyektini dərhal qaytarır, promise-siz. app.hello export olunmuş string-dir. app.mjs-in çap etdiyi hər şey əvvəl gəldi, çünki o, require çağırışının içində işlədi.',
  },
  {
    title: 'Top-level await: rədd',
    caption:
      "tla.mjs await gözləyir, require isə gözləyə bilmir. Node onun bir sətrini belə işlətmədən rədd edir, ona görə 'tla.mjs runs' heç vaxt çap olunmur: ERR_REQUIRE_ASYNC_MODULE. import() onu problemsiz yükləyərdi.",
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
          arxasınca gedir, adları bir-birinə bağlayır və yalnız sonra işlədir. Hər loader-in öz cache-i var. Node 26-da
          onlar bir-birini hər iki istiqamətdə çağıra bilir; hələ də görüşə bilmədikləri yeganə yer{' '}
          <Term>top-level await</Term>-dir, çünki <Code>require</Code>-ın gözləmək imkanı yoxdur.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Hansı loader?">
            <Code>.mjs</Code> həmişə ESM, <Code>.cjs</Code> həmişə CommonJS-dir. <Code>.js</Code> faylı ən yaxın{' '}
            <Code>package.json</Code>-dakı <Code>"type"</Code>-a baxır: <Code>"module"</Code> ESM deməkdir; yoxdursa və ya{' '}
            <Code>"commonjs"</Code>-dirsə, CommonJS.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="ESM → CommonJS">
            CommonJS faylının <Code>import</Code>-u işləyir. Onun default export-u <Code>module.exports</Code>-dur, o
            həm də <Code>'module.exports'</Code> adı ilə siyahıdadır; qalan named export-lar mətni skan edərək təxmin
            edilir, ona görə yalnız sadə yazılanlar görünür.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="CommonJS → ESM">
            ES module-un <Code>require()</Code>-ı onun graph-ını synchronous işlədir və namespace obyektini qaytarır,
            graph-da top-level await yoxdursa; varsa, <Code>ERR_REQUIRE_ASYNC_MODULE</Code> throw edir.{' '}
            <Code>import()</Code> həmişə işləyir və promise qaytarır.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="İki nüsxə">
            <Code>"exports"</Code> map-i <Code>require</Code> və <Code>import</Code>-u fərqli fayllara göndərən paket hər
            loader tərəfindən bir dəfə yüklənə bilər və iki ayrı state yaranır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Loader-i faylın içindəki sintaksis yox, faylın uzantısı və ən yaxın package.json-un "type"-ı seçir.',
            "CommonJS faylından import x sənə module.exports-u verir. import * as ns 'module.exports'-u (eyni obyekt) və statik skanın tapdığı adları da əlavə edir.",
            'exports.x = … kimi, və ya sadə identifier-lərlə module.exports = { x, y } kimi yazılan adlar tapılır. Runtime-da hesablanan heç nə tapılmır.',
            'CommonJS-dən ES module-un require()-ı onun namespace obyektini synchronous qaytarır. Module-un özü və ya import etdiyi hər hansı fayl top-level await işlədirsə, ERR_REQUIRE_ASYNC_MODULE throw edir; orada await import() işlət.',
            'ESM-də require, module, exports, __filename və __dirname yoxdur. import.meta.dirname, import.meta.filename, import.meta.url və ya createRequire(import.meta.url) işlət.',
            '"exports" map-i require və import-u fərqli fayllara göndərən paket ikisi də istifadə olunanda iki dəfə yüklənir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="require(esm) default-u yox, namespace-i verir">
            <Code>export default 'def'</Code> və <Code>export const x = 1</Code> olan module üçün <Code>require()</Code>{' '}
            <Code>{"[Module: null prototype] { __esModule: true, default: 'def', x: 1 }"}</Code> qaytarır: default{' '}
            <Code>.default</Code>-dadır və Node <Code>__esModule: true</Code> əlavə edir. ES module{' '}
            <Code>require</Code>-ın nə qaytaracağını adı özü export edərək seçə bilər:{' '}
            <Code>{"export { fn as 'module.exports' }"}</Code> olanda <Code>require()</Code> <Code>fn</Code>-i qaytarır.
          </Trap>
          <Trap title="Graph-ın istənilən yerində top-level await">
            Yoxlama yalnız require etdiyin faylı yox, bütün graph-ı əhatə edir: <Code>a.mjs</Code>{' '}
            <Code>b.mjs</Code>-i import edirsə və <Code>await</Code> yalnız <Code>b.mjs</Code>-dədirsə,{' '}
            <Code>require('./a.mjs')</Code> yenə throw edir və heç bir fayl işləmir. Mesaj “require() cannot be used on
            an ESM graph with top-level await. Use import() instead.” deyir və await-i tapmaq üçün{' '}
            <Code>--experimental-print-required-tla</Code> flag-ini göstərir. require(esm) olmamışdan əvvəl (bu dərs
            əvvəllər Node 26.15-də işləyirdi) ES module-un hər <Code>require()</Code>-ı <Code>ERR_REQUIRE_ESM</Code>{' '}
            throw edirdi, ona görə köhnə Node-u hələ dəstəkləyən kitabxana buna güvənə bilməz.
          </Trap>
          <Trap title="Olmayan named import bütün graph-ı yıxır">
            <Code>{"import { late } from './old.cjs'"}</Code> link zamanı, heç bir kod işləməmiş yoxlanır:{' '}
            <Code>SyntaxError</Code> (“Named export 'late' not found”) throw edir və graph-da heç nə işləmir. Default-u
            import et və property-ni ondan oxu.
          </Trap>
          <Trap title="Dual package hazard səssizdir">
            İki nüsxə çökmür. Onlarda iki cache, iki connection pool, iki registry olur; <Code>instanceof</Code> onlar
            arasında alınmır. Bir format göndər (yalnız ESM, indi ki <Code>require</Code> onu yükləyə bilir), və ya{' '}
            <Code>"exports"</Code> map-ində birinci yerə ESM faylına baxan <Code>"module-sync"</Code> şərti qoy: o zaman
            Node 26 həmin bir faylı həm <Code>require</Code>-a, həm <Code>import</Code>-a verir, sayğac 1 və 2 olur və
            ikisi də eyni namespace obyektini alır.
          </Trap>
          <Trap title="import()-un nəticəsi default export deyil">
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
            explanation="İkisi də default və 'module.exports' alır, bunlar bütöv module.exports obyektidir. Qalan adlar mətni skan etməkdən gəlir, heç vaxt işlətməkdən yox: module.exports = { x, y } Node-un oxuya bildiyi object literal-dır; make() istənilən şeyi qaytara bilər, ona görə b x və y almır. b.default.x yenə işləyir."
          />
          <Quiz
            question="CommonJS-dən import(): nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="import() default export ilə yox, module namespace obyekti ilə resolve olur. Funksiya greet.default-dadır, ona görə greet('Ana') TypeError throw edir və catch onu çap edir."
          />
          <Quiz
            question="type module altında exports işlədən .js faylı: Node 26-da nə olur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Ən yaxın package.json, yəni lib/package.json, type module deyir, ona görə util.js içindəki sintaksisdən asılı olmayaraq ES module-dur. require() artıq ES module-ları rədd etmir, ona görə Node onu ES module kimi işlədir, ES module-da isə exports yoxdur. Node-un mesajı lib/package.json-u göstərir və faylı util.cjs adlandırmağı təklif edir; type field-ini silmək də işləyir."
          />
        </div>
      </Section>
    </Article>
  )
}
