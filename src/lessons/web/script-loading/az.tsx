import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Loading scripts". Technical terms (parser, script, inline, async, defer, module, readyState,
 * DOMContentLoaded, load, DOM, task…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Inline script dərhal işləyir',
    caption:
      'Parser HTML-i yuxarıdan aşağı oxuyur. Inline <script>-in kodu elə oradadır, ona görə parser dayanır, onu işlədir və davam edir. document.readyState "loading"-dir.',
  },
  {
    title: 'Adi script parser-i bloklayır',
    caption:
      '<script src="/a.js">-də async və ya defer yoxdur. Parser başqa tag oxumazdan əvvəl onu yükləməli və işlətməlidir, server isə 200 ms çəkir. Ondan aşağıdakı heç nə hələ yoxdur.',
  },
  {
    title: 'a.js gəlir və işləyir',
    caption: 'a.js yalnız indi, hələ "loading" vəziyyətində işləyir. <body>-nin yuxarısındakı yavaş script klassik boş səhifədir.',
  },
  {
    title: 'async, defer və module gözləmir',
    caption:
      'Parser növbəti üç tag-ə çatır və üçünün də yüklənməsini başladır, amma heç biri üçün dayanmır. Birbaşa növbəti tag-ə keçir.',
  },
  {
    title: 'inline 2 b-dən əvvəl işləyir',
    caption:
      'b.js dərhal qayıdır, amma async script öz task-ında, parser-in cari iş hissəsindən sonra işləyir. Parser əvvəlcə inline 2-yə çatır.',
  },
  {
    title: 'async imkan tapan kimi işləyir',
    caption:
      'b səhifə hələ yüklənərkən, parsing-in ortasında işləyir. async script-lər yüklənmə bitmə sırası ilə işləyir, ona görə onları yalnız heç nədən asılı olmayan kod üçün istifadə et.',
  },
  {
    title: 'Parsing bitir: interactive',
    caption:
      'Parser HTML-in sonuna çatır. readyState "interactive" olur: bütün DOM mövcuddur. c və m yüklənib və hələ gözləyir.',
  },
  {
    title: 'defer parsing-dən sonra işləyir',
    caption: 'Defer olunmuş script-lər indi, sənəd sırası ilə, tam DOM əlçatan olanda işləyir. c "interactive" görür.',
  },
  {
    title: 'Module-lar default olaraq defer olunur',
    caption:
      'type="module" bunu demədən defer kimi davranır: parsing-i gözləyir və sırada c-dən sonrakı yerini saxlayır. Module-a async əlavə et ki, yüklənən kimi işləsin.',
  },
  {
    title: 'DOMContentLoaded',
    caption: 'Defer olunmuş script-lər işləyəndən sonra DOMContentLoaded baş verir. O, defer və module script-ləri gözləyir, async-ləri isə yox.',
  },
  {
    title: 'load',
    caption: 'load hər şeyi gözləyir, şəkillər və async script-lər də daxil. readyState indi "complete"-dir.',
  },
  {
    title: 'Hansını istifadə etməli',
    caption:
      'DOM və sıra lazım olan app kodu üçün defer; analytics kimi müstəqil script-lər üçün async; adi script-ləri isə yalnız sonrakı HTML həqiqətən onlardan asılı olanda.',
  },
]

export const legend = ['diqqətdə', 'yüklənir / işləməyi gözləyir', 'işlədi / parse olundu', 'parser bloklanıb']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          HTML <Term>parser</Term>-i DOM-u tag-tag qurur. <Code>&lt;script&gt;</Code> sonra gələni dəyişə bilər (o,{' '}
          <Code>document.write</Code> çağıra bilər), ona görə default olaraq parser onun yanında dayanır, ta ki script
          yüklənib işləyənə qədər. <Code>async</Code>, <Code>defer</Code> və <Code>type="module"</Code> bunu etməyəcəyinə
          söz verir və fayl yüklənərkən parser-in davam etməsinə icazə verir. Onlar script-in sonra nə vaxt işləməsi ilə
          fərqlənir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Adi script">
            yüklənib işləyənə qədər parsing-i bloklayır. Digər adi script-lərlə sənəd sırası ilə işləyir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="defer və module">
            paralel yüklənir, parsing bitəndən sonra, sənəd sırası ilə, <Code>DOMContentLoaded</Code>-dən əvvəl işləyir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="async">
            paralel yüklənir və gələn kimi, istənilən sıra ilə, <Code>DOMContentLoaded</Code>-dən əvvəl və ya sonra
            işləyir. <Code>load</Code>-u gecikdirir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'document.readyState parsing zamanı "loading", DOM tamamlananda "interactive", load-da isə "complete"-dir.',
            'DOMContentLoaded defer və module script-ləri gözləyir; async script-ləri, şəkilləri və stylesheet-ləri gözləmir (script-in gözlədiyi stylesheet-lər istisna olmaqla).',
            'defer və async yalnız src-li script-lərə aiddir. Inline klassik script-də nəzərə alınmır; type="module" inline script-lər onsuz da defer olunur.',
            'JavaScript ilə əlavə olunan script-lər (createElement + append) default olaraq async-dir. Onları əlavə olunma sırasında saxlamaq üçün s.async = false təyin et.',
            'Adi script-dən əvvəlki stylesheet həmin script-i də gecikdirir: script stilləri oxuya bilər, ona görə CSS-i gözləyir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Asılılıqları olan async kitabxanalar">
            Biri digərinə ehtiyacı olan iki async script ikincisi əvvəl gələndə sınır. defer (sıra saxlanır) və ya{' '}
            <Code>import</Code> ilə module-lar istifadə et.
          </Trap>
          <Trap title="Adi script növbəti tag-ləri də gizlədir">
            Bu nümunədə async script, faylı dərhal hazır olsa da, inline 2-dən sonra işləyir: parser onun tag-i ilə
            yalnız a.js bitəndən sonra qarşılaşır. Adi script ondan aşağı yazılan hər şeyi gecikdirir.
          </Trap>
          <Trap title="Defer olunmuş script-də DOMContentLoaded-i gözləmək">
            Defer olunmuş script onsuz da parsing-dən sonra işləyir; onun içində əlavə olunan{' '}
            <Code>DOMContentLoaded</Code> listener-i yenə də işləyir, çünki event defer olunmuş script-lərdən sonra gəlir.
            Event baş verəndən sonra əlavə olunan listener isə heç vaxt işləmir: əvvəlcə{' '}
            <Code>document.readyState</Code>-i yoxla.
          </Trap>
          <Trap title="Konsol nəyi göstərir">
            Server <Code>a.js</Code>-i 200 ms saxlayır, qalanlarına isə dərhal cavab verir, ona görə sıra hər işə
            salmada eynidir. Hər script işlədiyi anda <Code>document.readyState</Code>-i log edir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Async script 300 ms çəkir, defer olunan isə dərhal gəlir. Hadisələr hansı sıra ilə baş verir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="c defer olunub: parsing bitən kimi işləyir, sonra DOMContentLoaded async b-ni gözləmədən baş verir. b sonra gəlir və interactive vəziyyətində işləyir, load isə onu gözləyir."
          />
          <Quiz
            filename="predict.js"
            question="1-ci script 200 ms çəkir, 2-ci dərhal gəlir. Hər biri bir dəfə defer, bir dəfə async ilə yüklənir."
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="async əvvəl gələni işlədir, ona görə async 2 dərhal işləyir. Defer olunmuş cüt parsing-i gözləyir və sənəd sırasını saxlayır, ona görə 2 əvvəl gəlsə də, defer 1 defer 2-dən əvvəl işləyir. async 1 sonuncudur, çünki onun faylı ən yavaşdır."
          />
          <Quiz
            filename="predict.js"
            question="JavaScript-dən əlavə olunan script-lər: əvvəl adi, sonra s.async = false ilə. Nə log olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Əlavə olunan script-lər default olaraq async-dir, ona görə sürətli olan əvvəl işləyir. async = false ilə onlar əlavə olunma sırası ilə işləyir, ona görə slow öz yüklənməsini gözləyir, fast isə ondan sonra işləyir."
          />
        </div>
      </Section>
    </Article>
  )
}
