import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Breakpoints that save hours". Technical terms (breakpoint, logpoint, scope, call stack, step,
 * resume, ignore list, condition…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Səhv çıxan total',
    caption: 'sum() üç qiyməti toplayır. Onlardan biri mənfidir, ona görə total səhvdir, amma çoxlu item-dən yalnız birinə görə. Loop-un hər keçidində dayanmaq onu tapana qədər Resume-a klik etmək deməkdir.',
  },
  {
    title: 'Şərtli breakpoint',
    caption: 'Sətir nömrəsinə sağ klik → Add conditional breakpoint. Condition sətrə hər çatanda işləyir və debugger yalnız o truthy olanda dayanır: burada yalnız səhv qiymət üçün.',
  },
  {
    title: 'Düzgün keçiddə dayandı',
    caption: 'Click sum()-ı işlədir və debugger item.price sıfırdan kiçik olan yeganə dəfə 9-cu sətirdə dayanır. Tea dayanmadan keçdi.',
  },
  {
    title: 'Scope: elə buradakı dəyərlər',
    caption: 'Scope bölməsi dayanma anındakı hər local-ı göstərir: item qiyməti −1 olan Milk-dir, total isə 3, indiyə qədərki cəm. console.log lazım deyil, editor-da istənilən dəyişənin üstünə mouse-u da gətirə bilərsən.',
  },
  {
    title: 'Bir sətir step over',
    caption: 'Step over (F10) 9-cu sətri işlədir və növbətidə, loop-un başında dayanır. total 3-dən 2-yə düşdü: səhv qiymət artıq cəmin içindədir.',
  },
  {
    title: 'Resume',
    caption: 'Resume (F8) handler-in işini bitirməyə imkan verir və səhifə total-ı log edir. Sonra növbəti təcrübədən əvvəl bütün breakpoint-lər silinir.',
  },
  {
    title: 'Logpoint heç vaxt dayanmır',
    caption: 'Logpoint faylı dəyişmədən, sətir hər işləyəndə bir ifadəni çap edir. Əslində o, condition-u console.log(…), false olan breakpoint-dir: log edir, sonra “dayanma” deyir.',
  },
  {
    title: 'DOM dəyişikliyində dayan',
    caption: 'Nəyin dəyişdiyini bilirsən (siyahı), amma kimin dəyişdiyini yox. Elements-də <ul>-a sağ klik → Break on → subtree modifications, ona növbəti yazı onu edən script-i dayandırır.',
  },
  {
    title: 'Call stack günahkarı adlandırır',
    caption: 'Dayanma render()-in, bir helper-in içindədir. Call Stack bölməsi onu kimin çağırdığını göstərir: app.js-in 14-cü sətrində onAdd. Frame-ə klik et, scope-una bax; adətən axtardığın sətir odur.',
  },
]

export const legend = ['indi işdədir', 'sakit duran sətir və ya dəyər', 'dayandığı yer, cavab', 'səhv dəyər', 'heç vaxt dayanmır']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Breakpoint proqrama verdiyin sualdır: “burada dayan və mənə hər şeyi göstər”. Adi breakpoint sətir hər
          işləyəndə dayanır, bu da loop-da və ya tez-tez çağırılan handler-də faydalı olmaq üçün çox tezdir. Variantların
          hamısı eyni ehtiyaca cavab verir, yalnız vacib anda dayanmaq: condition doğru olanda, event baş verəndə, request
          gedəndə və ya DOM node dəyişəndə. Dayandıqdan sonra <Term>Scope</Term> və <Term>Call Stack</Term> bölmələri
          sənə əks halda log-larla təxmin edəcəyin şeyi deyir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Conditional breakpoint">
            yalnız ifadəsi truthy olanda dayanır. Sətir nömrəsinə sağ klik → Add conditional breakpoint.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Logpoint">
            log edən və heç vaxt dayanmayan breakpoint. Fayl dəyişikliyi yox, reload yox, silməyi unutmalı heç nə yox.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="DOM, event və fetch breakpoint-ləri">
            node-u dəyişən (Elements → sağ klik → Break on), click-i emal edən (Event Listener Breakpoints) və ya URL-ə
            request göndərən (XHR/fetch Breakpoints) kodda dayanır, sətri hələ bilmədiyin vaxt üçün.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Scope və Call Stack">
            dayanma anındakı hər dəyişən və bura gətirən çağırışlar zənciri. Scope-unu görmək üçün frame-ə klik et.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Dayanmanı oxumaq">
        <p>
          Sources paneli indicə işləmiş sətri yox, işləmək üzrə olanı vurğulayır: dərs <Code>total += item.price</Code>{' '}
          üzərində dayananda total hələ 3-dür. Scope bölməsi dəyişənləri Block, Local, Closure, Script və Global-a ayırır;
          Script <Code>items</Code> kimi yuxarı səviyyəli <Code>const</Code>-ları saxlayır. Step düymələri: Step over (F10,
          bu sətri işlət), Step into (F11, çağırdığı funksiyaya gir), Step out (Shift+F11, bu funksiyanı bitir) və Resume
          (F8). Call Stack frame-lərini ən yenisindən başlayaraq siyahıya alır; ən yuxarıdakı çox vaxt helper-dir, ondan
          aşağıdakı isə vacib sətirdir. Kitabxana və ya framework stack-i doldurursa, onu <Term>ignore list</Term>-ə əlavə
          et (frame-ə sağ klik → Add script to ignore list və ya artıq <Code>node_modules</Code>-u saxlayan Settings →
          Ignore list): step onu ötür, stack isə gizlədir. Stack trace-ləri debugger-siz oxumaq{' '}
          <LessonLink course="debug" slug="stack-traces">
            Debugging kursunda
          </LessonLink>{' '}
          izah olunur.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Loop-da və ya tez-tez çağırılan handler-də səhv hal gələnə qədər Resume-a klik etmək əvəzinə şərtli breakpoint işlət.',
            'Condition-ları yan təsirsiz saxla: = yox, === yaz və state dəyişən heç nəyi çağırma.',
            'Fayla console.log əlavə etməzdən əvvəl logpoint-ə müraciət et: commit ediləcək və təmizlənəcək heç nə yoxdur.',
            'Nəyin dəyişdiyini bilib kimin dəyişdiyini bilməyəndə DOM node-unda, event-də və ya fetch-də dayan, sonra Call Stack-i oxu.',
            'Kitabxanaları ignore list-ə sal ki, Step into və Call Stack öz kodunun içində qalsın.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Data-nı dəyişən condition">
            Condition əsl JavaScript-dir və səhifədə işləyir. Quiz 1-də <Code>===</Code> əvəzinə <Code>=</Code> yazılıb:
            breakpoint heç vaxt dayanmır (mənimsətmə 0 qaytarır, bu da falsy-dir) və hər qiymət səssizcə 0 olur. Qovduğun
            bug indi başqa bug-dır.
          </Trap>
          <Trap title="debugger statement-ləri ship olunur">
            <Code>debugger</Code> sətri fayla yazılmış breakpoint-dir. DevTools-u olmayan istifadəçilər üçün heç nə etmir,
            DevTools-u açıq olan hər həmkar, tester və support işçisi üçün isə səhifəni dondurur. Onu lint ilə çıxar
            (<Code>no-debugger</Code>) və əvəzinə breakpoint işlət.
          </Trap>
          <Trap title="Console-un göstərdiyi">
            Nümunə localhost:5300-də xidmət olunan kiçik saytdır və headless Edge-də açılır. <Code>run.js</Code> onu
            DevTools pəncərəsinin işlətdiyi Chrome DevTools Protocol üzərindən idarə edir: <Code>page.pause()</Code>{' '}
            condition ilə <Code>Debugger.setBreakpointByUrl</Code>-dur, <Code>page.log()</Code> condition kimi{' '}
            <Code>console.log(…), false</Code> verilmiş eyni çağırışdır, <Code>page.breakOn()</Code>{' '}
            <Code>DOMDebugger.setDOMBreakpoint</Code>-dur, <Code>page.paused()</Code> isə <Code>Debugger.paused</Code>{' '}
            event-ini və hər scope-un property-lərini oxuyur. <Code>browser ·</Code> ilə başlayan sətirlər səhifənin öz
            console mesajlarıdır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Condition mənfi qiyməti tutmaq üçün yazılıb. Səhifə nə log edir və harada dayanır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="prices[i] = 0 mənimsətmədir. Hər keçiddən əvvəl işləyir, qiyməti 0 edir və 0 qaytarır, bu da falsy-dir, ona görə debugger heç vaxt dayanmır (paused() gözləməni dayandırıb null qaytarır) və total 0 çıxır."
          />
          <Quiz
            filename="predict.js"
            question="lib.js ignore list-dədir. render() çağırışında dayanıb Step into basırsan. Harada düşürsən?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Step into ignore list-dəki script-lərin frame-lərini ötür: render() tam işləyir və debugger öz kodunun növbəti sətrində, onAdd-in 3-cü sətrində dayanır. Ignore list olmasaydı lib.js-in içində dayanardı."
          />
          <Quiz
            filename="predict.js"
            question="Bu PR-ı təsdiq edərdinmi? sum()-ın içində debugger statement saxlayır və yalnız DevTools açıq olanda dayandığını iddia edir."
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Xeyr. Debugger qoşulmuş hər səhifə total log olunmazdan əvvəl həmin sətirdə donur. Bu, DevTools-u açıq olan hər komanda üzvü və tester deməkdir. Bundle-da yox, DevTools-unda yaşayan breakpoint işlət."
          />
        </div>
      </Section>
    </Article>
  )
}
