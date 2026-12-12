import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "HTTP/1.1, 2 and 3". Technical terms (request, response, connection, socket, stream, frame,
 * head-of-line blocking, keepAlive, TCP, UDP, QUIC, TLS, header…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Üç request, biri yavaş',
    caption:
      'Client /slow, /a və /b-ni bu sıra ilə istəyir. Server /slow-a 300 ms-dən, digər ikisinə 10 ms-dən sonra cavab verir. Əvvəlcə HTTP/1.1 üzərindən, sonra HTTP/2 üzərindən.',
  },
  {
    title: 'HTTP/1.1: bir connection-da bir anda bir request',
    caption:
      'Agent bir connection-u açıq saxlayır (keepAlive) və yalnız birinə icazə verir (maxSockets: 1). HTTP/1.1 connection-unda request növbəti request getməzdən əvvəl tam response-unu almalıdır.',
  },
  {
    title: 'Digərləri onun arxasında gözləyir',
    caption:
      '/slow server-ə çatır və 300 ms çəkir. /a və /b getməyə hazırdır, amma agent-in növbəsində otururlar. Bu, head-of-line blocking-dir: növbədə birinci olan hamını saxlayır.',
  },
  {
    title: '/slow cavab verir, sonra /a gedir',
    caption: 'Connection /a-nı yalnız /slow-un response-u tamamlananda aparır. Onun 10 ms-lik işi 300 ms gec başladı.',
  },
  {
    title: 'Ciddi sıra ilə',
    caption:
      '/a, sonra /b, hər biri özündən əvvəlkini gözləyir. Brauzerlər bunu host başına altıya qədər connection açaraq aşırdı, hər biri isə bir handshake-ə başa gəlir.',
  },
  {
    title: 'Hamısı bir socket-də',
    caption: 'totalSocketCount 1-dir: keep-alive eyni TCP connection-u hər üçü üçün, biri digərinin ardınca istifadə etdi.',
  },
  {
    title: 'HTTP/2: bir connection, çoxlu stream',
    caption:
      'http2.connect də bir connection açır. Amma HTTP/2 hər mesajı stream id ilə işarələnmiş binary frame-lərə bölür, ona görə müxtəlif request-lərin frame-ləri connection-u paylaşa bilir.',
  },
  {
    title: 'Üçü də birdən gedir',
    caption:
      'Hər s.request() dərhal yeni stream açır: 1, 3 və 5. Client-in açdığı stream-lər tək id, server-inkilər cüt id alır. Heç nə növbəyə durmur.',
  },
  {
    title: '/a birinci qayıdır',
    caption: '/a-ya 10 ms lazımdır və qarşısında heç nə yoxdur, ona görə /slow birinci göndərilsə də, stream 3 birinci cavab verir.',
  },
  {
    title: 'Sonra /b, ən sonda /slow',
    caption:
      'Response-lar göndərildikləri sıra ilə yox, bitdikləri sıra ilə gəlir: 3, 5, sonra 1. Yavaş request artıq sürətliləri bloklamır.',
  },
  {
    title: 'TCP-nin hələ də bir növbəsi var',
    caption:
      'HTTP/2 request-lər arasındakı bloklamanı həll etdi, TCP-nin içindəkini yox. TCP byte-ları sıra ilə çatdırır, ona görə bir itmiş paket yenidən göndərilənə qədər connection-dakı hər stream-i dayandırır.',
  },
  {
    title: 'HTTP/3 stream-ləri QUIC-ə köçürür',
    caption:
      'HTTP/3 UDP üzərində QUIC-də işləyir. QUIC data-nı hər stream üçün ayrıca sıralayır, ona görə itmiş paket yalnız aid olduğu stream-i dayandırır. Node hələ onu işlədə bilmir, ona görə bu addım nümunədə yoxdur.',
  },
  {
    title: 'Eyni HTTP, fərqli transport',
    caption:
      'Method-lar, status code-lar və header-lər hər üç versiyada eynidir. Dəyişən mesajların connection-u necə paylaşmasıdır: bir-bir, TCP üzərində növbələşərək və ya QUIC üzərində müstəqil stream-lər kimi.',
  },
]

export const legend = [
  'server tərəfindən emal olunur',
  'connection üzərində',
  'cavab verildi',
  'itmiş paket tərəfindən dayandırıldı',
  'client-də gözləyir',
  'itmiş TCP və ya QUIC paketi',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Hər üç versiya eyni HTTP-ni daşıyır: method-lar, status code-lar, header-lər, body-lər. Onlar eyni anda bir
          connection-u neçə mesajın paylaşa bilməsi ilə fərqlənir. <Term>HTTP/1.1</Term> bir request göndərir və onun bütün
          response-unu gözləyir. <Term>HTTP/2</Term> mesajları <Term>stream</Term> id ilə işarələnmiş frame-lərə bölür və
          onları bir TCP connection-da növbələşdirir. <Term>HTTP/3</Term> stream-ləri saxlayır, amma onları UDP üzərində
          işləyən və data-nı connection başına yox, stream başına sıralayan <Term>QUIC</Term>-ə köçürür.
        </p>
        <KeyList>
          <KeyItem swatch="bg-neutral" name="HTTP/1.1">
            connection başına bir request yolda. Brauzerlər paralellik üçün host başına altıya qədər connection açır və
            hər biri öz TCP və TLS handshake-ini ödəyir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="HTTP/2">
            origin başına bir connection, çoxlu paralel stream, binary frame-lər, sıxılmış header-lər (HPACK). İtmiş TCP
            paketi yenə də hər stream-i dayandırır, çünki TCP byte-ları ciddi sıra ilə ötürür.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="HTTP/3">
            QUIC üzərində stream-lər. İtki yalnız təsirlənən stream-i dayandırır, handshake TLS 1.3-ü içinə alır, connection
            isə şəbəkə dəyişəndə (Wi-Fi-dan mobilə) yaşamağa davam edir, çünki IP və port ilə yox, id ilə tanınır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Bir HTTP/1.1 connection-unda response-lar request sırası ilə qayıdır. Yavaş response arxasında növbəyə duran hər şeyi gecikdirir.',
            'HTTP/2 response-ları bitdikləri sıra ilə gəlir. Client-in açdığı stream-lərin id-ləri təkdir (1, 3, 5…), server-in push etdikləri cüt.',
            'HTTP/2 header-ləri kiçik hərflədir, request sətri isə pseudo-header-lərə çevrilir: :method, :path, :scheme, :authority.',
            'Brauzerlər HTTP/2 və HTTP/3-ü yalnız TLS üzərindən danışır. Bu nümunədəki kimi şifrəsiz HTTP/2 server-lər və alətlər arasında işləyir.',
            'Server HTTP/3-ü Alt-Svc header-i (və ya DNS HTTPS record-u) ilə elan edir; brauzer sonrakı request-lərdə keçid edir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="HTTP/1.1 pipelining həll deyil">
            HTTP/1.1 gözləmədən bir neçə request göndərməyə icazə verir, amma response-lar yenə də sıra ilə qayıtmalıdır,
            ona görə bir yavaş response qalanını yenə bloklayır. Brauzerlər onu heç vaxt aktiv etmədi.
          </Trap>
          <Trap title="Köhnə HTTP/1.1 fəndləri HTTP/2-də ziyan verir">
            Domain sharding (asset-ləri çoxlu hostname-ə yaymaq) və nəhəng bundle-lar altı connection limitini aşmaq üçün
            idi. HTTP/2-də onlar əlavə connection-lar yaradır və kiçik faylların cache-lənməsini pozur.
          </Trap>
          <Trap title="Node-da HTTP/3 yoxdur">
            Node-un <Code>http2</Code> modulu HTTP/2-ni əhatə edir. Node 20-də QUIC ümumiyyətlə yoxdur (yeni versiyalarda
            yalnız eksperimental flag arxasında) və HTTP/3 da yoxdur, son iki addımın işlədilmək əvəzinə izah olunmasının
            səbəbi budur.
          </Trap>
          <Trap title="Konsol nəyi göstərir">
            Sıra vaxtdan gəlir: <Code>/slow</Code> 300 ms, digərləri 10 ms gözləyir; bu fərq o qədər böyükdür ki, təkrar
            işlədəndə həmişə eyni sətirlər çap olunur. Port-lar heç vaxt çap olunmur.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.mjs"
            question="Eyni server, amma agent iki socket aça bilər. Response-lar hansı sıra ilə gəlir və neçə socket istifadə olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="/slow və /a eyni anda iki connection-la gedir. /a 10 ms-dən sonra bitir, socket-i boşalır, ona görə /b onunla gedir və 10 ms sonra bitir. /slow hələ işləyir. İki connection iki zolaq verir, amma hər zolaq yenə də bir anda bir request-dir."
          />
          <Quiz
            filename="predict.mjs"
            question="Dörd request session qoşulmazdan əvvəl açılır. Onların id-ləri dərhal və response-lardan sonra nədir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Stream id-ni yalnız connection-da həqiqətən açılanda alır, ona görə s.request()-dən dərhal sonra id-lər undefined-dir. Qoşulandan sonra client stream-lərini 1, 3, 5, 7 nömrələyir: tək, istənildiyi sıra ilə."
          />
          <Quiz
            filename="predict.mjs"
            question="Xüsusi X-Note header-i olan HTTP/2 request. Server nə görür?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Compat API hələ də req.method və req.url verir, amma şəbəkədə request sətri yoxdur: o, :method, :path, :scheme və :authority pseudo-header-ləri kimi gedir. HTTP/2 kiçik hərfli header adları tələb edir, ona görə X-Note x-note kimi çatır."
          />
        </div>
      </Section>
    </Article>
  )
}
