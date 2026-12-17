import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Federation in Vite". Technical terms (remote, host, entry, build, chunk, module, script,
 * runtime, global…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Eyni remote, Vite ilə build olunub',
    caption:
      'cart/ indi Vite app-dir. @module-federation/vite-dən gələn federation() webpack plugin-i ilə eyni option-ları alır: name, filename, exposes, shared.',
  },
  {
    title: 'Onun remoteEntry.js-i ES module-dur',
    caption:
      'Vite remoteEntry.js-i ES module kimi çıxarır: import sətirləri ilə başlayır, export { get, init } ilə bitir. Onu yalnız import() ilə yükləyən səhifə istifadə edə bilər.',
  },
  {
    title: 'varFilename: webpack host-ları üçün script',
    caption:
      'webpack host-ları remote-ları adi <script> tag-i ilə yükləyir və global oxuyur. varFilename ikinci, kiçik entry yaradır: o globalThis.cart-ı təyin edir, get və init-i import(remoteEntry.js)-ə ötürür.',
  },
  {
    title: 'Müqavilə dəyişməyib',
    caption:
      'Cart.js yenə mount(el) export edir. Onu hansı bundler-in build etdiyi cart komandasının işidir; host yalnız ./Cart-ı və onun mount function-ını görür.',
  },
  {
    title: 'webpack host-u varEntry.js-ə yönəlir',
    caption:
      'Host config-i webpack dərsindəkidir, bir fərqlə: URL varEntry.js-i göstərir. name@url remote-u həmişə klassik script kimi yüklənir, ona görə o, script entry olmalıdır.',
  },
  {
    title: 'Bir entry module-dur, digəri yox',
    caption:
      'Driver hər iki faylı fetch edib export sətri axtarır. remoteEntry.js-də var; varEntry.js-də yoxdur, çünki klassik script export edə bilməz.',
  },
  {
    title: 'Module import edən script',
    caption:
      'Səhifə varEntry.js-i script kimi işlədir. Host ./Cart istəyəndə o, remoteEntry.js-i import() edir, bu da Vite-ın chunk-larını gətirir: :3001-dən daha dörd fayl.',
  },
  {
    title: 'webpack host-u Vite-ın kodunu işlədir',
    caption:
      'bootstrap.js mount-u alıb çağırır, cart komandasının Cart.js-i paraqrafı çəkir. Heç bir tərəf digərinin hansı bundler-dən istifadə etdiyini bilmir.',
  },
  {
    title: 'İki entry, sonra chunk-lar',
    caption:
      'Cart server-indən: varEntry.js, sonra remoteEntry.js, sonra dörd chunk. Cart-ın öz main.jsx-i heç yüklənmir. Vite host-u varEntry.js-i atlayıb remoteEntry.js-i birbaşa import edərdi.',
  },
]

export const legend = ['indi işdədir', 'sakit duran fayl və ya ayar', 'yükləndi, işlədi, göründü', 'app-lar arasında keçir', 'build olunub, heç yüklənmir']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Module Federation webpack xüsusiyyəti yox, protokoldur: remote iki function-ı olan entry dərc edir,{' '}
          <Code>init</Code> və <Code>get</Code>, protokolu bilən istənilən host onları çağıra bilər.{' '}
          <Code>@module-federation/vite</Code> plugin-i Vite app-dan remote (və ya host) build edir. Fərqli olan{' '}
          <Term>entry-nin formatıdır</Term>. Vite ES module-lar çıxarır, ona görə onun <Code>remoteEntry.js</Code>-i{' '}
          <Code>import()</Code> ilə yüklənməlidir. webpack host-u <Code>name@url</Code> remote-unu klassik{' '}
          <Code>&lt;script&gt;</Code> ilə yükləyir və global oxuyur, ona görə ona script formatında entry lazımdır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="remoteEntry.js (ESM)">
            Vite-ın əsas entry-si: yuxarıda <Code>import</Code> sətirləri, sonda <Code>export {'{ get, init }'}</Code>.
            Vite host-ları onu <Code>type: 'module'</Code> ilə yükləyir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="varFilename">
            script formatında ikinci, kiçik entry. O <Code>globalThis.cart</Code>-ı təyin edir, <Code>get</Code> və{' '}
            <Code>init</Code>-i əsl entry-nin <Code>import()</Code>-una ötürür.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Host tərəfi">
            webpack: <Code>cart@…/varEntry.js</Code>. Vite: <Code>type: 'module'</Code>, <Code>name</Code> və{' '}
            <Code>remoteEntry.js</Code>-in <Code>entry</Code> URL-i olan obyekt.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Çoxlu kiçik fayl">
            Vite federation runtime-ı və shared xəritəni ayrı chunk-lara bölür: burada iki entry-dən sonra dörd fayl,
            webpack remote-unda isə bir chunk.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Komandalar arasında bundler-ləri qarışdırmaq">
        <p>
          Müqavilə protokol olduğu üçün hər komanda öz bundler-ini seçə bilər, komanda webpack-dən Vite-a host-un
          xəbəri olmadan keçə bilər: yetər ki, eyni <Code>name</Code>-i, eyni açılan path-ları və hər host-un yüklədiyi
          formatda entry-ni saxlasın.{' '}
          <LessonLink course="mfe" slug="webpack-federation">
            webpack dərsi
          </LessonLink>{' '}
          host tərəfini sətir-sətir göstərir; burada yalnız URL dəyişir. Paylaşılan library-lər bundler-lər arasında da
          eyni share scope ilə razılaşır, ona görə{' '}
          <LessonLink course="mfe" slug="shared-singletons">
            singleton qaydaları
          </LessonLink>{' '}
          dəyişmədən qüvvədədir.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            "Vite host-unda hər remote-a açıq type ver: Vite remote-ları üçün 'module', webpack remote-ları üçün 'var'.",
            'Vite remote-unu hansısa webpack host-u yükləyirsə, varFilename-i saxla və həmin host-u var faylına yönəlt.',
            'Entry fayllarının adlarını public API-nin hissəsi say: birinin adını dəyişmək və ya silmək sənin olmayan host-ları sındırır.',
            'Bundler dəyişəndə eyni federation name-i saxla: host container-i adla axtarır.',
            'Request-ləri say: Vite remote-u bir neçə kiçik chunk yükləyir, bu da yavaş şəbəkədə önəmlidir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyər tələlər">
        <Traps>
          <Trap title="type olmasa əvvəl xəbərdarlıq, sonra xəta">
            Vite host-unda <Code>type</Code>-sız remote obyekti <Code>'var'</Code>-a düşür. Build yalnız xəbərdarlıq
            çap edir; brauzerdə ES module entry script kimi işlədilir və quiz 1-dəki eyni <Code>SyntaxError</Code> ilə
            yıxılır.
          </Trap>
          <Trap title="var entry-yə script tag lazımdır">
            <Code>varEntry.js</Code> əsl entry-ni öz yanında <Code>document.currentScript</Code> ilə tapır. Onu başqa
            yolla yükləsən (module kimi və ya worker-dən), xəta log edir və entry-ni <Code>/</Code>-a görə həll edir.
          </Trap>
          <Trap title="Console nəyi göstərir">
            Cart real Vite 8 və <Code>@module-federation/vite</Code> ilə, host isə webpack 5 və{' '}
            <Code>@module-federation/enhanced</Code> ilə build olunub, hər biri kiçik statik server-lə verilir və headless
            Edge-də açılır. <Code>browser · </Code> ilə işarələnmiş sətirlər səhifədən gəlir; qalanını driver,{' '}
            <Code>run.js</Code> çap edir: o iki entry-ni fetch edir və cart server-inin request-lərini sayır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="webpack host-u birbaşa Vite remote-unun remoteEntry.js-inə yönəlib. Brauzer nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="webpack name@url remote-larını klassik script tag-i ilə yükləyir. remoteEntry.js import sətirləri ilə başlayır, klassik script onları parse edə bilmir, ona görə container global-ı yaranmır və runtime RUNTIME-001 ilə dayanır."
          />
          <Quiz
            filename="predict.js"
            question="Vite host-u eyni remote-u type: 'module' ilə yükləyir. Sonra window.cart global-ı varmı?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Xeyr. type: 'module' ilə runtime remoteEntry.js-i import() edir və module-un export-larını saxlayır; window-a heç nə yazılmır. Global-ı yalnız var entry yaradır, çünki script-in export-larını ötürməyə başqa yolu yoxdur."
          />
          <Quiz
            filename="predict.js"
            question="Bu PR-ı təsdiqləyərdinmi? Cart komandası öz host-ları Vite işlətdiyi üçün varFilename-i silir."
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Xeyr. webpack host-u hələ də varEntry.js-ə yönəlib, o isə indi 404 verir, ona görə script yüklənmir (RUNTIME-008) və cart heç mount olunmur. Entry faylı public API-dir: silməzdən əvvəl hər host-u yoxla."
          />
        </div>
      </Section>
    </Article>
  )
}
