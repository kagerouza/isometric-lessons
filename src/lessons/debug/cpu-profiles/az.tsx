import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "CPU profiles and flame graphs". Technical terms (profiler, profile, sample, stack, frame,
 * flame graph, self time, total time, comparator, built-in…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Hansı hissə yavaşdır?',
    caption:
      'handle request body-ni parse edir, 2000 sətri ada görə sort edir və onları escape olunmuş HTML kimi render edir. Hər addım bir helper-dir. Hansının yavaş olduğunu təxmin etmək səhv şeyi optimize etməyin yoludur.',
  },
  {
    title: 'Profiler sample götürür',
    caption:
      'Profiler.start V8-ə proqramı hər 0.1 ms-dən bir dayandırıb həmin anın stack-ini yazmağı deyir. Bir sample bir stack-dir: burada handle sortRows-u, o da byName-i çağırıb.',
  },
  {
    title: 'Çoxlu sample, heç bir ölçmə',
    caption:
      'handle 300 dəfə işləyərkən təxminən 1 500 sample yığılır. Heç bir funksiya ölçülmür: daha uzun işləyən funksiya sadəcə daha çox sample-da stack-də olur.',
  },
  {
    title: 'Onları flame graph-a birləşdir',
    caption:
      'Eyni frame-ləri birləşdir və yan-yana qoy: hər blokun eni onun olduğu sample-ların payıdır. handle demək olar ki, hər birinin altındadır, ona görə demək olar ki, bütün enidir.',
  },
  {
    title: 'Total time və self time',
    caption:
      'Blokun eni onun total time-ıdır: funksiyanın özü və çağırdığı hər şey. Self time isə yuxarı kənarının üstündə heç nə olmayan hissəsidir: işləyən frame-in məhz o olduğu sample-lar.',
  },
  {
    title: 'sortRows: enli, amma məşğul deyil',
    caption:
      'sortRows sample-ların təxminən 70%-ində var, amma onun çox hissəsini byName örtür. Yalnız təxminən 10%-i özününküdür: sort alqoritminin özü. sortRows-u sürətləndirmək byName-i sürətləndirmək deməkdir.',
  },
  {
    title: 'byName: ən enli plato',
    caption:
      'byName-in üstündə heç nə yoxdur: onun ~60%-inin hamısı self time-dır. Bu comparator-dur, hər sort-da təxminən 19 000 dəfə çağırılır və hər çağırış localeCompare-dən locale qaydalarını axtarmağı istəyir. Hot spot budur.',
  },
  {
    title: 'render işi ötürür',
    caption:
      'render təxminən 20% enindədir, amma öz payı 0%-ə yuvarlanır. Onun demək olar ki, bütün vaxtı üstündə dayanan escape-dədir.',
  },
  {
    title: 'escape və parse',
    caption:
      'escape ~20% ilə ikinci platodur: hər ad üçün üç replaceAll çağırışı. parse ~10%-dir, hamısı JSON.parse. Built-in-lər burada ayrıca blok almır; onların vaxtı çağıranın self time-ı sayılır.',
  },
  {
    title: 'Platoları oxu',
    caption:
      'Üstündə heç nə olmayan enli bloklara bax. byName vaxtın 60%-idir; onu iki dəfə sürətləndir, request təxminən 40% sürətlənir. Mükəmməl escape ən çoxu beşdə birə qənaət edərdi.',
  },
]

export const legend = ['sample-ın üstü / indi oxunur', 'stack-də / graph-da', 'hot spot: ən çox self time', 'bu addıma aid deyil']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Sampling profiler</Term> funksiyaları ölçmür. O, proqramı sabit intervalla dayandırır və bütün call
          stack-i yazır. Daha uzun işləyən funksiya daha çox sample-da stack-də olur, ona görə sample-ları saymaq hər
          çağırışı yavaşlatmadan vaxtı verir. <Term>Flame graph</Term> həmin stack-ləri birləşdirir: çağıranlar altda,
          çağırılanlar üstdə, hər blok olduğu sample-ların payı qədər enli. x oxu vaxt deyil; yan-yana blokların sırası
          heç nə demir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Total time">
            blokun eni: funksiya və onun çağırdığı hər şey. Bir alt sistemin request-in hansı hissəsini tutduğunu görmək
            üçün faydalıdır.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Self time">
            blokun yuxarı kənarının üstündə heç nə olmayan hissəsi: işləyənin məhz həmin funksiya olduğu sample-lar.
            Enli platolar CPU-nun əslində getdiyi yerdir və optimizasiya orada bəhrə verir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Built-in-lər">
            <Code>JSON.parse</Code> və ya <Code>replaceAll</Code> kimi V8 built-in-lərinin adətən öz blokları olmur;
            onların vaxtı çağıranın self time-ıdır. Garbage collection və ya regular expression kimi bəziləri ayrıca
            node kimi görünür.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Nəyisə dəyişməzdən əvvəl real iş yükünü real data ilə profile et.',
            'Hot spot-u tapmaq üçün self time-ı, onun nəyə aid olduğunu görmək üçün total time-ı oxu.',
            'Ən yaxşı düzəliş çox vaxt çağırandadır: isti funksiyanı daha az və ya daha az işlə çağır, onu sürətləndirmək əvəzinə.',
            'Funksiyalarına və callback-lərinə ad ver: inline arrow "(anonymous)" kimi görünür.',
            'Düzəlişdən sonra yenidən profile et: dəyişmiş pay sübutdur, təxmin isə yox.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Enli olmaq yavaş olmaq demək deyil">
            handle demək olar ki, hər sample-ın altındadır, amma öz payı sıfıra yaxındır. Platosu olmayan enli
            funksiyanı optimize etmək heç nəyi dəyişmir.
          </Trap>
          <Trap title="Sample-lar statistikadır">
            Qısa run az sample və səs-küylü paylar verir. Minlərlə sample olacaq qədər uzun işlət və bir neçə faizlik
            fərqləri səs-küy say.
          </Trap>
          <Trap title="Profile necə alınır">
            <Code>node --cpu-prof app.js</Code> Chrome DevTools-un Performance panelində açılan{' '}
            <Code>.cpuprofile</Code> faylı yazır; <Code>node --inspect</Code> DevTools-a canlı yazmağa imkan verir.
            Brauzerdə Performance panelindən istifadə et və self time üçün bottom-up tab-ı oxu.
          </Trap>
          <Trap title="Console nə göstərir">
            Paylar ən yaxın 10%-ə yuvarlaqlaşdırılır ki, hər run-da eyni oxunsun. Bir laptop-da 15 run-un xam
            dəyərləri: sortRows 9–12% self / 69–73% total, byName 57–62%, render 1–2% / 18–21%, escape 17–20%, parse
            6–8%. Node 26 ilə işlət.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Beş sample, hər biri bir stack. main, load və parse-ın self və total sayları nədir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Self funksiyanın son frame olduğu sample-ları, total isə onun ümumiyyətlə göründüyü sample-ları sayır. main beşinin hamısındadır, amma heç vaxt üstdə deyil. parse öz üç sample-ının üçündə də üstdədir, draw-un altındakı da daxil, ona görə flame graph onu cəmi 3 edən iki yerdə göstərir."
          />
          <Quiz
            filename="predict.js"
            question="Comparator inline arrow-dur. Profile-dakı ən isti node-un adı nədir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Birbaşa sort-a ötürülən arrow function-un adı yoxdur, ona görə profiler boş functionName verir, DevTools isə onu (anonymous) kimi göstərir. Hansı olduğunu yalnız sətir nömrəsi deyir. Ona ad ver (const byName = …), profile özü oxunacaq."
          />
          <Quiz
            filename="predict.js"
            question="PR handle()-ı sürətləndirmək üçün escape-i iki dəfə sürətləndirir. Bunu düzəliş kimi təsdiqləyərdinmi? Bütün request nə qədər sürətlənir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Bir hissəni sürətləndirmək yalnız həmin hissənin payına qənaət edir. escape vaxtın 20%-idir, ona görə onu iki dəfə sürətləndirmək 10%-ə qənaət edir və request 11% sürətlənir. byName üzərində eyni iş, 60%-də, 43% verir. Ucuzdursa təsdiqlə, amma daha böyük platonu göstər."
          />
        </div>
      </Section>
    </Article>
  )
}
