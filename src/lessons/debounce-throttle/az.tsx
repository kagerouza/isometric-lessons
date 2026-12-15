import type { StepCopy } from '../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../components/Prose'
import { Quiz } from '../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for the debounce and throttle lesson. Technical terms (debounce, throttle, timer, callback,
 * leading/trailing edge…), code and scene labels stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Əllə irəlilədilən saat',
    caption:
      'setTimeout { at, fn } siyahısı ilə əvəz olunub. advance(to) vaxtı çatmış timer-ləri vaxt sırası ilə işlədənə qədər heç nə baş vermir. Real timer-lərlə eyni kod eyni cür işləyir, sadəcə sən istəyəndə yox.',
  },
  {
    title: 'debounce: sakit fasiləni gözlə',
    caption:
      'Hər çağırış gözləyən timer-i ləğv edib yenisini başladır. fn yalnız ms ərzində yeni çağırış gəlməyəndə, son çağırışın this-i və arqumentləri ilə işləyir. Ondan əvvəlki çağırışlar atılır.',
  },
  {
    title: 'throttle: hər pəncərədə ən çoxu bir dəfə',
    caption:
      'İlk çağırış dərhal işləyir və ms uzunluğunda pəncərə açır. Pəncərənin içindəki çağırışlar atılır. Bu versiya yalnız leading edge-dir: pəncərə bağlananda heç nə işləmir.',
  },
  {
    title: 't=0: a event-i',
    caption:
      'throttle-ın açıq pəncərəsi yoxdur, ona görə a dərhal işləyir və pəncərə 100-ə qədər bağlanır. debounce hələ heç nə işlətmir: t=100 üçün timer qurur və gözləyir.',
  },
  {
    title: 't=30: b event-i',
    caption:
      "debounce a-nın timer-ini silir, yəni a heç vaxt işləməyəcək, və 130 üçün yenisini başladır. throttle-ın pəncərəsi hələ bağlıdır: b atılır.",
  },
  {
    title: 't=60 və t=90: c və d',
    caption:
      'Eyni şey iki dəfə də. debounce timer-ini daha da geri çəkir, indi 190-a. throttle c və d-ni atır. İndiyə qədər dörd event, bir çağırış.',
  },
  {
    title: 't=190: sakit fasilə bitdi',
    caption:
      "advance(200) d-nin 190-da vaxtı çatan timer-ini tapır, now-u 190 edir və onu işlədir. debounce nəhayət fn-i çağırır, d ilə: burst-ün son event-i, ondan 100 ms sonra.",
  },
  {
    title: 't=200: e event-i',
    caption:
      'throttle-ın pəncərəsi 100-də bağlanıb, ona görə e dərhal işləyir və yeni pəncərə açılır. debounce 300 üçün təzə timer başladır.',
  },
  {
    title: 't=300: son timer',
    caption:
      'advance(1000) qalan yeganə timer-i işlədir. Debounce olunmuş çağırış həmişə son event-dən ms sonra gəlir, yəni qəsdən gecikir. Son advance olmasaydı, e heç vaxt işləməzdi.',
  },
  {
    title: 'Eyni burst, fərqli çağırışlar',
    caption:
      'Beş event, hər birində iki çağırış. debounce hər burst-ün sonuncusunu gec işlətdi (trailing edge). throttle birincisini dərhal işlətdi (leading edge) və sonuncunu itirdi: d ona çatmadı.',
  },
]

export const legend = ['indi gələn / gözləyən', 'timer və ya bağlı pəncərə', 'fn işlədi', 'atıldı']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Hər ikisi funksiyanı elə bükür ki, event burst-ü (klaviş basmaları, scroll, resize) daha az çağırış yaratsın.
          Fərq <Term>hansı</Term> çağırışların sağ qalmasındadır. Nümunədə <Code>setTimeout</Code> saxta saatla əvəz
          olunub: timer-lər siyahıda durur və yalnız <Code>advance()</Code> vaxtı irəli çəkəndə işləyir, ona görə hər
          dəfə eyni nəticə çap olunur. Real timer-lər də eyni cür işləyir, sadəcə real millisaniyələrlə. Test-lər bunu
          fake timer-lərlə edir (<Code>jest.useFakeTimers()</Code>, <Code>vi.useFakeTimers()</Code>,{' '}
          <Code>node:test</Code>-in <Code>mock.timers</Code>-i).
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="debounce (trailing edge)">
            hər çağırış tək bir timer-i yenidən başladır. fn event-lər <Code>ms</Code> qədər dayananda, son arqumentlərlə
            işləyir. Yazdıqca axtarış və autosave üçün yaxşıdır.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="throttle (leading edge)">
            ilk çağırış işləyir və pəncərə açır; içindəki çağırışlar atılır. Dərhal cavab verməli, amma saniyədə 100 dəfə
            yox, işləməli olan scroll və pointer handler-ləri üçün yaxşıdır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="edge-lər">
            leading burst-ün əvvəlində, trailing sonunda işləyir. Debounce leading ola bilər, throttle-a trailing çağırış
            əlavə etmək olar; lodash-ın <Code>debounce</Code> və <Code>throttle</Code>-ı bunun üçün{' '}
            <Code>{'{ leading, trailing }'}</Code> qəbul edir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            "Wrapper-i bir dəfə yarat və təkrar işlət. Hər event üçün (və ya hər React render-ində) yeni debounce hər dəfə təzə timer alır və heç nəyi debounce etmir.",
            'Bükülən funksiya metod olanda fn() çağıran arrow yox, function və fn.apply(this, args) işlət: yoxsa this itir.',
            'Debounce olunmuş çağırış həmişə son event-dən ms sonra işləyir. İstifadəçi ondan əvvəl çıxsa, flush etməsən, heç vaxt işləmir.',
            'Yalnız leading olan throttle burst-ün son event-ini itirir. Son vəziyyət vacib olanda (son scroll mövqeyi) trailing çağırış əlavə et.',
            'Wrapper-ə cancel() və flush() ver ki, sahibi unmount-da təmizləyə, çıxışda isə saxlaya bilsin.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Gözləyən iş səhifə ilə birlikdə ölür">
            Saxlamağı gözləyən timer tab bağlananda itir. <Code>pagehide</Code> və ya <Code>visibilitychange</Code>-də
            flush et (<Code>navigator.sendBeacon</Code> və ya <Code>keepalive</Code> ilə <Code>fetch</Code>), unmount-da
            isə cancel et ki, gec gələn çağırış artıq olmayan bir şeyə yazmasın.
          </Trap>
          <Trap title="Debounce ləğvetmə deyil">
            Debounce sorğuları nə qədər tez-tez başlatdığını məhdudlaşdırır; yavaş köhnə cavabın yenisindən sonra
            gəlməsinin qarşısını almır. Köhnə sorğunu da abort et: bax{' '}
            <LessonLink course="js" slug="abort-controller">AbortController ilə ləğvetmə</LessonLink>.
          </Trap>
          <Trap title="Date.now() ilə ölçən throttle-ı test etmək çətindir">
            Nümunədəki throttle saxta <Code>now</Code>-u oxuyur. <Code>Date.now()</Code> oxuyan koda da idarə edə
            biləcəyin saat lazımdır: test runner-lərin fake timer-ləri hər ikisini mock edir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Eyni burst-də leading-edge debounce: nə çap olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Gözləyən timer olmadığı üçün a dərhal işləyir. b, c və d sakit timer-i hər dəfə geri çəkir, 190-a qədər. 200-də timer artıq bitib, ona görə e də dərhal işləyir. Bu, d və e-ni işlədən trailing debounce-un güzgü əksidir."
          />
          <Quiz
            question="Trailing çağırışı olan throttle: nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="a 0-da işləyir. b pəncərə bitəndə (100) bir çağırış planlayır; c və d yalnız saxlanmış arqumentləri dəyişir, ona görə 100-də d işləyir. 200-də 100-dən başlayan pəncərə bitib, ona görə e dərhal işləyir."
          />
          <Quiz
            question="Bu autosave-i təsdiqləyərdinmi? İstifadəçi yazır, dayanır, bir dəfə də yazır və t=1200-də tab-ı bağlayır."
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Yox. 'hi' 600-də saxlanıb, amma 'hi!' 1500-də vaxtı çatan timer-i gözləyir. Tab 1200-də bağlanır, timer hələ gözləyir, son dəyişiklik itir. Gözləyən çağırışı pagehide və ya visibilitychange-də flush et."
          />
        </div>
      </Section>
    </Article>
  )
}
