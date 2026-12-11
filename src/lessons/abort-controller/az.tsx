import type { StepCopy } from '../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../components/Prose'
import { Quiz } from '../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for the abort-controller lesson. Technical terms (AbortController, signal,
 * listener, abort, timer, promise, microtask, AbortError…) stay in English, as do code and scene labels.
 */

export const steps: StepCopy = [
  {
    title: 'Bir controller, bir signal',
    caption:
      'Controller ləğv edən tərəfdir; onun signal-ı isə başqalarına verdiyin tərəfdir. Signal-ı alan kod onu izləyə bilər, amma abort edə bilməz.',
  },
  {
    title: 'fakeFetch abunə olur',
    caption:
      "fakeFetch saxta şəbəkə sorğusu kimi 1000 ms-lik timer başladır, sonra signal-a onu necə geri qaytarmağı bilən 'abort' listener-i əlavə edir.",
  },
  {
    title: 'work() dinləmək əvəzinə yoxlayır',
    caption:
      'work() heç nə qeydə almır. İlk await-ə qədər işləyir və 100 ms yatır; hər oyananda signal-a baxacaq.',
  },
  {
    title: 'abort planlaşdırılır',
    caption: 'Son sətir host-dan 250 ms sonra ac.abort()-u çağırmağı istəyir. Üç timer gözləmədədir və script bitir.',
  },
  {
    title: 't = 100: tick 1',
    caption:
      'work() oyanır. aborted false olduqca signal.throwIfAborted() heç nə etmir, ona görə tick 1 çap edir və yenə yatır.',
  },
  {
    title: 't = 200: tick 2',
    caption:
      'Yenə eyni. Polling ucuzdur, amma work() abort-u yalnız bu yoxlama nöqtələrində görür, aralarında heç vaxt.',
  },
  {
    title: 't = 250: ac.abort()',
    caption:
      "abort() signal.aborted-i true edir və signal.reason-a 'AbortError' adlı DOMException yazır. Sonra 'abort' event-ini göndərir.",
  },
  {
    title: 'Listener abort()-un içində işləyir',
    caption:
      "Listener-lər sinxron, abort() çağırışı zamanı işləyir. fakeFetch-in listener-i timer-ini silir və signal.reason ilə reject edir. { once: true } onu sonra silir.",
  },
  {
    title: 'fetch: AbortError',
    caption:
      "Rejection microtask-da .catch-ə çatır. e.name 'AbortError'-dur; çağıranlar ləğvi əsl xətadan məhz belə ayırır.",
  },
  {
    title: 't = 300: work() xəbər tutur',
    caption:
      'work() abort zamanı yatırdı. Timer-i işə düşəndə throwIfAborted()-a çatır, o da indi signal.reason-ı throw edir və dövr bitir.',
  },
  {
    title: 'work: AbortError',
    caption:
      "throw work()-un promise-ini reject edir və onun .catch-i eyni error adını çap edir. Polling listener-dən 50 ms gec reaksiya verdi.",
  },
  {
    title: 'Hazırdır',
    caption:
      'Nə timer, nə listener, nə də gözləyən bir şey qalıb: process çıxa bilər. Bir abort() iki fərqli iş növünü dayandırdı və hər biri özündən sonra təmizlədi.',
  },
]

export const legend = ['işləyən', 'listener', 'host timer', 'aborted']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Promise-ləri kənardan ləğv etmək olmur və event loop-da artıq növbəyə qoyulmuş callback-i heç nə dayandırmır.
          Ləğvetmə əvəzində razılaşmadır: işə <Term>AbortSignal</Term> ötürürsən, iş də signal deyəndə dayanacağına söz
          verir. <Term>AbortController</Term> həmin signal-ın sahibidir və onu işə sala bilən yeganə şeydir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="AbortController">
            <Code>new AbortController()</Code> sənə <Code>.signal</Code> və <Code>.abort(reason?)</Code> verir.
            Controller-i özündə saxla, signal-ı başqalarına ver.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="AbortSignal">
            <Code>aborted</Code> (false, sonra birdəfəlik true), <Code>reason</Code> (öz dəyərini ötürməmisənsə,{' '}
            <Code>AbortError</Code> adlı DOMException), <Code>throwIfAborted()</Code> və <Code>abort</Code> event-i.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Listener-lər">
            dərhal reaksiya verməli olan kod (timer-i silmək, socket-i bağlamaq, promise-i reject etmək){' '}
            <Code>abort</Code>-a abunə olur. Addım-addım işləyən kod isə addımlar arasında sadəcə{' '}
            <Code>throwIfAborted()</Code> çağıra bilər.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Özü-özünü abort edən signal-lar">
        <p>
          <Code>AbortSignal.timeout(ms)</Code> <Code>ms</Code> keçəndən sonra <Code>TimeoutError</Code> reason-ı ilə
          abort olan signal qaytarır, ona görə timeout-u istifadəçinin ləğvindən <Code>e.name</Code> ilə ayıra bilərsən.
          Node-da onun timer-i process-i açıq saxlamır.
        </p>
        <p className="mt-4">
          <Code>AbortSignal.any([a, b])</Code> input-lardan hər hansı biri abort olan kimi, həmin input-un reason-ı ilə
          abort olan signal qaytarır. Ən çox rast gəlinən cüt istifadəçinin ləğv düyməsi üstəgəl son müddətdir:{' '}
          <Code>AbortSignal.any([controller.signal, AbortSignal.timeout(5000)])</Code>. <Code>fetch</Code> bunların
          istənilənini <Code>signal</Code> parametri kimi qəbul edir və signal-ın reason-ı ilə reject olur.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            <>
              <Code>abort()</Code> sinxrondur: <Code>aborted</Code> və <Code>reason</Code>-u təyin edir, sonra qayıtmazdan
              əvvəl hər <Code>abort</Code> listener-ini işlədir. Həmin listener-lərin promise-lərlə etdikləri isə yenə
              sonra, microtask-larda settle olur.
            </>,
            'Signal bir dəfə abort olur. Sonrakı abort() çağırışları heç nə etmir və ilk reason qalır.',
            <>
              Abort-dan sonra əlavə olunan listener-lər heç vaxt işə düşmür. Abunə olmamışdan əvvəl{' '}
              <Code>signal.aborted</Code>-i yoxla (və ya <Code>throwIfAborted()</Code> çağır).
            </>,
            <>
              Yeni error ilə yox, <Code>signal.reason</Code> ilə reject et ki, çağıranlar <Code>e.name</Code>-i{' '}
              <Code>'AbortError'</Code> və ya <Code>'TimeoutError'</Code> ilə müqayisə edib ləğvi normal hal kimi qəbul
              edə bilsinlər.
            </>,
            <>
              İş birinci bitəndə listener-i sil (<Code>removeEventListener</Code> ilə və ya{' '}
              <Code>addEventListener</Code>-ə öz <Code>signal</Code>-ını ötürməklə). <Code>{'{ once: true }'}</Code> onu
              yalnız işə düşəndən sonra silir.
            </>,
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Uzunömürlü signal-lar listener yığır">
            Çox sorğu üçün təkrar istifadə olunan bir signal hər sorğuda bir listener qazanır. Bitmiş sorğular
            özününkünü silməsə, yaddaş böyüyür və Node mümkün listener sızması barədə xəbərdarlıq edir.
          </Trap>
          <Trap title="Polling yalnız yoxlama nöqtələrini görür">
            <Code>throwIfAborted()</Code> abort-u yalnız kod ona çatanda görür. Yoxlamalar arasındakı uzun{' '}
            <Code>await</Code> ləğvi elə o qədər gecikdirir, work()-da gördüyün kimi: fakeFetch-dən 50 ms sonra.
          </Trap>
          <Trap title="AbortError-u udmaq">
            Hər error-u uğursuzluq kimi log edən <Code>catch</Code> hər ləğvi də uğursuzluq kimi bildirəcək. Əvvəlcə{' '}
            <Code>e.name</Code>-i yoxla və <Code>AbortError</Code> üçün səssizcə qayıt.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Son müddəti olan signal: nə, hansı sıra ilə çap olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Signal 50 ms-ə qədər toxunulmaz qalır, sonra AbortError yox, TimeoutError adlı reason ilə abort olur."
          />
          <Quiz
            question="Signal-ları birləşdirmək: nə, hansı sıra ilə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Birləşmiş signal birinci abort olan input-un reason-ını, məhz həmin obyekti götürür. Onun listener-i user.abort()-un içində işləyir, ona görə növbəti sətirdən əvvəl çap olunur."
          />
          <Quiz
            question="İki dəfə abort, gec dinləmə: nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="İkinci abort() nəzərə alınmır, ona görə reason 'first' olaraq qalır. Gec gələn listener heç vaxt işə düşmür. throwIfAborted() reason-ın özünü, nə olursa olsun, throw edir; burada adi string-dir."
          />
        </div>
      </Section>
    </Article>
  )
}
