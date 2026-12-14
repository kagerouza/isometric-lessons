import type { StepCopy } from '../../../components/LessonPlayer'
import {
  Article,
  Code,
  KeyItem,
  KeyList,
  LessonLink,
  Rules,
  Section,
  Term,
  Trap,
  Traps,
} from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Checking the sender". Technical terms (IPC, handler, channel, frame, iframe, preload, origin,
 * webContents, senderFrame, widget, URL…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Səhifənin içində widget',
    caption:
      'Səhifə başqa origin-dən serve olunan üçüncü tərəf widget-ini iframe-də yerləşdirir. Burada widget-i lokal server oynayır; real tətbiqdə bu help chat və ya ödəniş formasıdır.',
  },
  {
    title: 'Preload hər frame-də işləyir',
    caption:
      'nodeIntegrationInSubFrames preload-u iframe-lərdə də işlədir, ona görə widget səhifə ilə eyni api-ni alır. Kimsə öz frame-ini işlətmək üçün onu açıb.',
  },
  {
    title: 'Səhifə ödəyir',
    caption: 'Səhifə pay(450)-i çağırır. Main-in handler-i kimin soruşduğunu log edir və yoxlama olmadığı üçün ödəyir.',
  },
  {
    title: 'Widget də ödəyir',
    caption:
      'Widget-in script-i eyni channel-da pay(999)-u çağırır. Main tərəfdən bu eyni mesajdır və ödənilir. Widget-in heç nə ödəməsinə ehtiyac yox idi.',
  },
  {
    title: 'Main kimin göndərdiyini görə bilir',
    caption:
      'event.senderFrame mesajı göndərən frame-dir, event.sender.mainFrame isə pəncərənin üst səhifəsi. Onları müqayisə etmək səhifəni onun yerləşdirdiyi hər şeydən ayırır.',
  },
  {
    title: 'Yoxlama açıq',
    caption: 'Pəncərə yoxlama açıq olaraq yenidən yüklənir: pay üst frame olmayan hər şeyi rədd edir.',
  },
  {
    title: 'Səhifə hələ də ödəyir',
    caption: 'pay(450) üst frame-dən gəlir, ona görə səhifə üçün heç nə dəyişmir.',
  },
  {
    title: 'Widget rədd olunur',
    caption:
      'pay(999) iframe-dən gəlir və main yox deyir. Widget-in hələ də api-si var, ona görə hər handler-ə eyni yoxlama lazımdır.',
  },
  {
    title: 'Hər iki ucdan bağla',
    caption:
      'nodeIntegrationInSubFrames-i bağlı saxla ki, frame-lər api almasın (quiz 2), və sender yoxlamasını main-də saxla. Frame-ləri müqayisə et və ya URL-i parse edib origin-ini müqayisə et; URL-də heç vaxt string kimi axtarma (quiz 3).',
  },
]

export const legend = ['indi gəlir və ya yoxlanılır', 'sakit vəziyyətdə', 'nəzərdə tutulduğu kimi icazəli və ya rədd', 'keçə bilən frame', 'boş']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          IPC handler-i səhifəyə yox, channel-a cavab verir. O channel üçün <Code>ipcRenderer</Code>-ə çata bilən hər
          frame eyni cavabı alır: pəncərənin səhifəsi, onun yerləşdirdiyi iframe və ya başqa yerə naviqasiya etmiş
          səhifə. Main hər mesajla <Term>sender</Term>-i alır; onu yoxlamaq handler-in kimin soruşduğunu bilməsinin
          yoludur.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="event.sender">
            pəncərənin <Code>webContents</Code>-i. Pəncərədəki hər frame onu paylaşır, ona görə onu müqayisə etmək yalnız
            mesajın o pəncərədən gəldiyini sübut edir (quiz 1).
          </KeyItem>
          <KeyItem swatch="bg-micro" name="event.senderFrame">
            mesajı göndərən dəqiq frame. Onu <Code>event.sender.mainFrame</Code> ilə müqayisə et və ya{' '}
            <Code>url</Code>-ini parse edib origin-i müqayisə et.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="nodeIntegrationInSubFrames">
            preload-u hər iframe-də işlədir, ona görə yerləşdirilmiş məzmun sənin api-ni alır. Default olaraq bağlıdır.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Naviqasiya">
            üst səhifə özü başqa sayta naviqasiya edirsə, o yenə main frame-dir. Naviqasiyanı da blokla (növbəti dərs) və
            ya origin-i yoxla.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'nodeIntegrationInSubFrames-i bağlı saxla. Yerləşdirilmiş məzmun səhifənlə postMessage ilə danışır, nəyi ötürəcəyini isə səhifən həll edir.',
            'Vacib iş görən hər handler-də event.senderFrame-i yoxla: main frame və sənin serve etdiyin origin.',
            'Origin-ləri new URL(frame.url).origin və ya protocol ilə müqayisə et, heç vaxt bütün URL-də includes, startsWith və ya anchor-suz regex ilə yox.',
            'Yoxlamanı bir helper-ə qoy və hər handler-in əvvəlində çağır ki, yeni handler onu unuda bilməsin.',
            'Rəddi dəyər kimi qaytar və log et: rədd olunmuş sender barədə bilmək dəyərlidir.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="webContents-i müqayisə etmək">
            <Code>event.sender === win.webContents</Code> sender yoxlaması kimi oxunur, amma o pəncərədəki iframe ondan
            keçir. Frame-ləri müqayisə et.
          </Trap>
          <Trap title="URL-ləri string kimi uyğunlaşdırmaq">
            <Code>url.includes(&apos;index.html&apos;)</Code> və ya <Code>startsWith(&apos;https://app.example&apos;)</Code>{' '}
            <Code>https://app.example.evil.test</Code> kimi hücumçu URL-lərinə uyğun gəlir. URL-i parse et və bütöv
            hissələri müqayisə et.
          </Trap>
          <Trap title="file:// bir origin-dir">
            Bütün lokal fayllar bir origin-i paylaşır. Tətbiq nə vaxtsa göndərmədiyi faylı yükləsə, <Code>file:</Code>{' '}
            üzərində origin yoxlaması onu da buraxır. Custom protocol sənin fayllarına öz origin-ini verir.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə real Electron 39 tətbiqidir; “üçüncü tərəf widget-i” nümunənin içindəki 127.0.0.1 lokal server-inin
            serve etdiyi səhifədir. pay yalnız string qaytarır. Körpünün özü:{' '}
            <LessonLink course="electron" slug="exposing-too-much">
              Exposing too much
            </LessonLink>
            .
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu pull request-i approve edərdinmi? pay indi mesajın tətbiqin öz pəncərəsindən gəldiyini yoxlayır. iframe 999 ödəyir. Nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. event.sender pəncərənin webContents-idir və pəncərədəki hər frame onu paylaşır, ona görə iframe yoxlamadan keçir. Əvəzində event.senderFrame-i event.sender.mainFrame ilə müqayisə et."
          />
          <Quiz
            filename="predict.js"
            question="Eyni səhifə və widget, amma nodeIntegrationInSubFrames default-da qalıb. Səhifə və widget nə görür?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Default olaraq preload yalnız main frame-də işləyir, ona görə widget-in heç api-si yoxdur. Belə saxla, amma gələcək dəyişiklik flag-i açarsa deyə sender-i main-də yenə yoxla."
          />
          <Quiz
            filename="predict.js"
            question="pay URL-ində /index.html olan sender-lərə icazə verir. Widget-in öz səhifəsinin adı da index.html-dir. Widget nə alır?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Ödəniş alır: http://127.0.0.1:port/index.html də /index.html ehtiva edir. URL-də string kimi axtarmaq mətni ehtiva edən hər şeyə uyğun gəlir. Onu parse et və origin-i müqayisə et və ya frame-ləri müqayisə et."
          />
        </div>
      </Section>
    </Article>
  )
}
