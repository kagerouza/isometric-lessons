import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "TCP". Technical terms (TCP, connection, handshake, SYN, ACK, FIN, keep-alive, pool, agent,
 * socket, request, round trip, slow start, congestion window, head-of-line blocking…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Server connection-ları sayır',
    caption:
      'Hər yeni TCP connection server-in connection event-ini işə salır və nümunə onları sayır. Ardınca iki fərqli agent vasitəsilə beş GET request gəlir.',
  },
  {
    title: '/a: hələ connection yoxdur, ona görə SYN',
    caption:
      'Fresh agent-də keepAlive: false-dur və heç nə açıq deyil. GET /a bir yerə getməzdən əvvəl client connection açmaq üçün SYN göndərir.',
  },
  {
    title: 'SYN-ACK, ACK: bir round trip',
    caption:
      'Server SYN-ACK ilə cavab verir, client isə ACK. Connection açıqdır və server-in connection event-i işə düşür: bir handshake, bir tam round trip, request-in sıfır byte-ı.',
  },
  {
    title: '/a cavablanır, sonra connection bağlanır',
    caption:
      'GET /a çıxır və 200 qayıdır. Keep-alive olmadan agent Connection: close istəyir, ona görə response-dan sonra connection sökülür (FIN).',
  },
  {
    title: '/b yenə handshake üçün ödəyir',
    caption:
      'Eyni server, bir an sonra, və yenə tamamilə yeni connection: SYN, SYN-ACK, ACK, sonra request, sonra close. İki request, iki handshake.',
  },
  {
    title: 'Pool connection-ları açıq saxlayır',
    caption:
      'İkinci agent-də keepAlive: true-dur. Response-dan sonra o, socket-i pool-da açıq saxlayır, eyni host və port-a növbəti request üçün hazır.',
  },
  {
    title: '/c daha bir connection açır',
    caption: 'Pool boşdur, ona görə /c-yə yenə handshake lazımdır: conn 3. req.reusedSocket false-dur və server 3 sayır.',
  },
  {
    title: 'Pool-a qayıdır, hələ açıqdır',
    caption:
      'Bu dəfə FIN yoxdur. Response bitəndə conn 3 pool-a qayıdır: boşdadır, amma açıqdır. Onun ödədiyi handshake atılmır.',
  },
  {
    title: '/d conn 3-ə minir',
    caption:
      'GET /d birbaşa conn 3-ə gedir: nə SYN, nə də bir round trip gözləmə. req.reusedSocket true-dur və server-in sayı tərpənmir.',
  },
  {
    title: '/e də',
    caption: '/e üçün də eyni. Pool vasitəsilə üç request, aralarında bir handshake.',
  },
  {
    title: 'Beş request, üç handshake',
    caption:
      'Keep-alive olmadan hər request handshake ödədi. Onunla isə yalnız birincisi. TLS üzərindən hər yeni connection TLS handshake-i də ödəyir, ona görə reuse daha çox qənaət edir.',
  },
  {
    title: 'Yeni connection həm də yavaş başlayır',
    caption:
      'TCP yeni yola etibar etmir. Təxminən 10 paket (~14 KB) göndərir, ACK-ləri gözləyir, sonra ikiqat artırır: slow start. Reuse olunan connection-ın window-u artıq böyüyüb. Burada izah olunur, müşahidə olunmur.',
  },
  {
    title: 'Bir itən paket qalanını saxlayır',
    caption:
      'TCP byte-ları ciddi ardıcıllıqla ötürür. Paket 2 itsə, paket 3 gəlib çata bilər, amma yenidən göndərilməni gözləməlidir. Bu, head-of-line blocking-dir; HTTP/3 TCP-dən çıxaraq bundan qaçır.',
  },
  {
    title: 'destroy() pool-u bağlayır',
    caption:
      'pool.destroy() boş socket-i bağlayır ki, proses çıxa bilsin. Qayda: connection-ları təkrar istifadə et və yadda saxla ki, yeni host-a ilk request həmişə yavaş olandır.',
  },
]

export const legend = ['indi handshake edir', 'yoldadır / pool-da boşdadır', 'açıq, data daşıyır', 'itən paket', 'bağlı / gözləyir']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>TCP connection</Term> iki maşın arasında byte axınını ardıcıllıqla çatdırmaq razılaşmasıdır. Bu
          razılaşma heç bir data hərəkət etməzdən əvvəl bir <Term>handshake</Term> (SYN, SYN-ACK, ACK: bir round trip)
          tələb edir. Yeni connection həm də ehtiyatla başlayır və ACK-lər qayıtdıqca sürətlənir (
          <Term>slow start</Term>). Ona görə açıq connection-ı saxlamağa dəyər: <Term>keep-alive</Term> növbəti
          request-ə hər iki xərci ötürməyə imkan verir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Handshake">
            hər yeni connection üçün bir round trip, https üçün üstəlik TLS. Hər close-dan sonra yenidən ödənilir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Pool">
            keepAlive: true olan Agent hər host və port üçün boş socket-ləri saxlayır və növbəti request-ə verir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Ardıcıl axın">
            TCP byte-ları ciddi ardıcıllıqla çatdırır; bu rahatdır, həm də bir itən paketin arxasındakı hər şeyi
            saxlamasının səbəbidir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Hər yeni connection request-in ilk byte-ından əvvəl bir handshake round trip-i aparır; reuse onu ötürür.',
            'Node 26-da global http agent connection-ları açıq saxlayır; yeni Agent isə yalnız keepAlive: true ilə.',
            'Paralel request-lərə paralel connection-lar lazımdır: boş socket yoxdursa, pool maxSockets-ə qədər yenisini açır.',
            'req.reusedSocket request-in mövcud connection-a minib-minmədiyini deyir.',
            'Yeni connection kiçik congestion window (təxminən 10 paket) ilə başlayır və hər round trip-də böyüyür.',
            'Bir itən paket həmin connection-dakı sonrakı bütün byte-ları yenidən göndərilənə qədər bloklayır (head-of-line blocking).',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Nə müşahidə olundu, nə izah olundu">
            Müşahidə olunan: server-in <Code>connection</Code> sayı və <Code>req.reusedSocket</Code>, real Node tərəfindən
            çap olunur. İzah olunan, müşahidə olunmayan: SYN, SYN-ACK, ACK və FIN paketləri, congestion window və itən
            paket. Node onları göstərmir; packet capture (Wireshark, tcpdump) göstərərdi.
          </Trap>
          <Trap title="Reuse olunan socket artıq bağlı ola bilər">
            Server boş connection-ı sən göndərən anda bağlaya bilər və request <Code>ECONNRESET</Code> ilə uğursuz olur.
            Client-in idle timeout-unu server-inkindən qısa saxla və <Code>req.reusedSocket</Code> true olanda idempotent
            request-ləri təkrarla.
          </Trap>
          <Trap title="HTTP/2 və HTTP/3 mənzərəni dəyişir">
            HTTP/2 bir TCP connection üzərindən çoxlu request göndərir, ona görə itən paket indi hamısını saxlayır. HTTP/3
            bundan qaçmaq üçün UDP üzərində QUIC ilə işləyir. Node HTTP/3 işlədə bilmir, ona görə bu dərs TCP-də qalır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Ardıcıl üç request, heç bir agent seçimi yoxdur. Neçə handshake?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Node 19-dan bəri global agent-də keepAlive: true-dur. Birinci request connection açır, sonrakı ikisi onu təkrar istifadə edir."
          />
          <Quiz
            filename="predict.js"
            question="Keep-alive pool eyni anda üç request, sonra daha birini alır. Server neçə connection gördü?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Eyni anda heç bir socket boş deyil, ona görə pool üç açır. Sonra üçü boş qalır və dördüncü request onlardan birini götürür: yenə üç."
          />
          <Quiz
            filename="predict.js"
            question="Eyni üç request eyni anda, amma maxSockets: 1. Neçə handshake?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Pool ikinci socket aça bilməz, ona görə ikinci və üçüncü request növbəyə durur və eyni connection-da bir-birinin ardınca işləyir. Bir handshake, amma paralellik yoxdur."
          />
        </div>
      </Section>
    </Article>
  )
}
