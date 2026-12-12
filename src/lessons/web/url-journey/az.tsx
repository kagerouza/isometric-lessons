import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "From URL to first byte". Technical terms (DNS, TCP, TLS, HTTP, request, response, resolver,
 * round trip, handshake, socket, lookup, connect, header, body, fragment, redirect…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Bir çağırış, dörd səfər',
    caption:
      'http.get bir çağırış kimi görünür. Server nəyisə görməzdən əvvəl client ünvanı tapmalı, connection açmalı və https üçün key-lər üzərində razılaşmalıdır. Yalnız sonra request-i göndərə bilər.',
  },
  {
    title: 'DNS: ünvanı soruş',
    caption:
      'Şəbəkə üçün ad heç nə demir; ona IP ünvanı lazımdır. Client resolver-dən soruşur: “localhost nədir?”. family: 4 yalnız IPv4 istəyir, ona görə bir lookup olur.',
  },
  {
    title: 'DNS: cavab qayıdır',
    caption:
      'Cavab 127.0.0.1-dir. Bu, hələ heç bir connection olmadan bir round trip-dir. localhost üçün maşın özü cavab verir; internetdə bu, bir neçə addım çəkə bilər.',
  },
  {
    title: 'TCP: SYN',
    caption:
      'İndi client server-in port-una TCP connection açır. Onun ilk paketində data yoxdur, yalnız SYN: “danışmaq istəyirəm, budur başlanğıc sequence nömrəm.”',
  },
  {
    title: 'TCP: SYN-ACK, sonra ACK',
    caption:
      'Server SYN-ACK ilə cavab verir, client isə ACK göndərir. Node connect-i yalnız indi işə salır. Tam bir round trip keçdi və request-inin bircə byte-ı da yerindən tərpənmədi.',
  },
  {
    title: 'TLS: http:// üçün ötürülür',
    caption:
      'Bu URL adi http-dir, ona görə TLS yoxdur. https olsaydı, client və server indi certificate və key mübadiləsi edərdi: TLS 1.3-də daha bir round trip, TLS 1.2-də iki.',
  },
  {
    title: 'HTTP: request çıxır',
    caption:
      'Nəhayət request-in özü: GET / və header-lər açıq connection-a yazılır. finish o deməkdir ki, Node hər byte-ı əməliyyat sisteminə təhvil verib.',
  },
  {
    title: 'Server nəhayət onu görür',
    caption:
      'Request handler işləyir. Bu sətirdən əvvəl baş verən hər şey şəbəkə stack-ində və Node-un client-ində oldu; server kodu DNS və handshake haqqında heç nə bilmir.',
  },
  {
    title: 'Response qayıdır',
    caption:
      'Əvvəlcə status sətri və header-lər gəlir: 200 və text/html. response onlar parse olunan kimi, body oxunmamışdan əvvəl işə düşür.',
  },
  {
    title: 'Body, sonra end',
    caption: 'Body data chunk-ları kimi axır; end daha heç nə olmadığını deyir. Bu body bir chunk-a sığır: <h1>hi</h1>.',
  },
  {
    title: 'Round trip-ləri say',
    caption:
      'Səhifənin ilk byte-ına qədər üç round trip: DNS, TCP, HTTP. https üzərindən dörd. 50 ms-lik şəbəkədə https halı server nə qədər sürətli olsa da, ilk byte üçün 200 ms gözləyir.',
  },
]

export const legend = ['indi işləyir', 'yoldadır', 'mərhələ bitdi', 'boş / ötürülüb']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Request bir səfər deyil, bir neçə səfərdir və hər biri əvvəlkini gözləyir. Əvvəlcə ad ünvana çevrilir (
          <Term>DNS</Term>). Sonra iki maşın danışmağa razılaşır (<Term>TCP</Term>). https üçün onlar həm də key-lər
          üzərində razılaşır (<Term>TLS</Term>). Yalnız bundan sonra <Term>HTTP</Term> request-i çıxır. Hər mərhələ ən
          azı bir <Term>round trip</Term> aparır və ilk request-i yavaşladan bandwidth yox, məhz round trip-lərdir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="DNS">
            ad → IP ünvanı. Bir çox səviyyədə (brauzer, OS, resolver) cache olunur, ona görə ikinci dəfə çox vaxt pulsuzdur.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="TCP">
            istənilən data-dan əvvəl üç addımlı handshake (SYN, SYN-ACK, ACK). Keep-alive olunan connection növbəti dəfə
            onu ötürür.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="TLS və HTTP">
            TLS 1.3 https üçün bir round trip əlavə edir. Sonra request və response növbəti round trip-i paylaşır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Soyuq https request-i ilk byte-a qədər ən azı dörd round trip aparır: DNS, TCP, TLS, HTTP.',
            'Gecikmə round trip-lərə vurulur: 100 ms-lik mobil şəbəkədə 4 səfər ilk byte gələnə qədər 400 ms deməkdir.',
            'IP literal (http://127.0.0.1) DNS-i ötürür. Təkrar istifadə olunan connection TCP və TLS-i ötürür.',
            '#fragment heç vaxt client-dən çıxmır; server yalnız path və query alır.',
            'response status sətri və header-lər gələndə işə düşür; body end-ə qədər data chunk-ları kimi gəlir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Konsol nəyi göstərir, nəyi göstərmir">
            Konsol sətirləri real Node event-ləridir: <Code>lookup</Code>, <Code>connect</Code>, <Code>finish</Code>,{' '}
            <Code>response</Code>. Səhnədəki SYN, SYN-ACK və ACK paketləri əməliyyat sisteminin içində baş verir və izah
            olunur, müşahidə olunmur; Node yalnız handshake-in bitdiyini deyir.
          </Trap>
          <Trap title="localhost iki ünvan ola bilər">
            <Code>family: 4</Code> olmadan Node 20 həm <Code>::1</Code>, həm də <Code>127.0.0.1</Code> üçün lookup edir və{' '}
            <Code>lookup</Code>-u iki dəfə emit edir. Onlardan yalnız birini dinləyən server localhost request-lərinin
            uğursuz olmasına və ya ilişməsinə səbəb ola bilər.
          </Trap>
          <Trap title="fetch redirect-ləri izləyir, http.get yox">
            301 daha bir tam request-dir. <Code>fetch</Code> onu səssizcə izləyir; əlavə round trip-i görmək üçün{' '}
            <Code>res.redirected</Code>-ə bax.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="URL ad əvəzinə IP ünvanı istifadə edir. Hansı socket event-ləri işə düşür?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Resolve ediləcək ad yoxdur, ona görə Node DNS-i tamamilə ötürür və lookup heç vaxt işə düşmür. TCP handshake yenə də baş verməlidir, ona görə connect işə düşür."
          />
          <Quiz
            filename="predict.js"
            question="URL #reviews ilə bitir. Server nə alır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Fragment yalnız client üçündür: o, heç vaxt request sətrinə yazılmır. Server path-i və query string-i görür."
          />
          <Quiz
            filename="predict.js"
            question="/old 301 ilə /new-a cavab verir. http.get və fetch hər biri nə bildirir və server neçə request görür?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="http.get 301-i olduğu kimi sənə verir. fetch Location header-ini oxuyur və özü ikinci request edir, ona görə server /old-u iki dəfə, /new-u bir dəfə log edir, res.redirected isə true olur."
          />
        </div>
      </Section>
    </Article>
  )
}
