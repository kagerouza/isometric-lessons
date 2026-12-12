import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "WebSockets and Server-Sent Events". Technical terms (polling, request, response, stream,
 * EventSource, Server-Sent Events, SSE, WebSocket, event, frame, connection, proxy…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Polling əvvəlcə soruşur',
    caption:
      'Səhifə soruşmasa, server-dən heç nə eşidə bilməz. poll() GET /poll göndərir: bir tam request, bir tam response, sonra connection-un deməyə sözü qalmır.',
  },
  {
    title: 'Hələ yenilik yoxdur',
    caption:
      'Server poll-u sayır və 0 cavabı verir: hələ update yoxdur. Səhifə heç nə log etmir və 20 ms sonra yenə soruşur. Bu round trip heç bir məlumat gətirmədi.',
  },
  {
    title: '3-cü poll update 1-i tapır',
    caption:
      '2-ci poll da boş qayıdır. 3-cü poll 1 alır, bu da səhifənin gördüyündən çoxdur, ona görə log edir. Üç request-dən ikisi boşa getdi.',
  },
  {
    title: '4–6-cı poll-lar update 2-ni tapır',
    caption:
      'Daha iki boş cavab, sonra 2. Interval qısa olsa, update-lər tez gəlir, amma daha çox request boş qayıdır; uzun olsa, request az, update-lər isə gec olur.',
  },
  {
    title: 'EventSource bir request açır',
    caption:
      'Server-Sent Events işi tərsinə çevirir. new EventSource bir GET /events göndərir, server isə text/event-stream ilə cavab verir, amma response-u heç vaxt bitirmir.',
  },
  {
    title: 'Response açıq qalır',
    caption:
      'Header-lər göndərilib, body isə davam edir. Connection indi server-dən səhifəyə birtərəfli borudur və server istədiyi vaxt ona yaza bilər.',
  },
  {
    title: 'Server update 1-i push edir',
    caption:
      'res.write "data: 1" və ardınca boş sətir göndərir. Brauzer onu bir event kimi parse edir və onmessage-i işə salır. Bunun üçün heç bir request lazım olmadı.',
  },
  {
    title: 'Update 2, eyni connection',
    caption: 'Əlli millisaniyə sonra növbəti event eyni response ilə gəlir. Hər update request yox, bir neçə byte qiymətinədir.',
  },
  {
    title: 'es.close() stream-i bitirir',
    caption:
      'close olmasa, EventSource connection-u saxlayardı və o kəsilsə, özü yenidən qoşulardı. Server request-in bağlandığını görür və timer-ini dayandırır.',
  },
  {
    title: 'Altı request bir request-ə qarşı',
    caption:
      'Hər ikisi eyni iki update-i aldı. Polling altı request xərclədi və həmişə bir interval qədər gecikə bilərdi; stream bir request xərclədi və hər update-i dərhal çatdırdı.',
  },
  {
    title: 'WebSocket-lər: hər iki istiqamət',
    caption:
      'SSE yalnız server-dən səhifəyə push edir. WebSocket HTTP request kimi başlayır, 101 Switching Protocols alır, sonra hər iki tərəf bir connection-da frame göndərir. İkinci quiz birini qurur.',
  },
]

export const legend = ['request / diqqətdə', 'açıq stream, push olunan event', 'çatdırıldı', 'xərclənən poll-lar']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          HTTP əvvəl-soruş-sonra-cavab ver modelidir: server yalnız request-ə cavab olaraq danışa bilər.{' '}
          <Term>Polling</Term> bu çərçivədə təkrar-təkrar soruşaraq işləyir və cavabların çoxu “hələ heç nə”dir.{' '}
          <Term>Server-Sent Events</Term> qaydanı əyir: response-u heç vaxt bitməyən bir request, ona görə server ona
          event yazmağa davam edə bilər. <Term>WebSocket</Term> HTTP-ni arxada qoyur: request kimi başlayır, server{' '}
          <Code>101 Switching Protocols</Code> cavabı verir və həmin TCP connection sonra hər iki istiqamətdə frame
          daşıyır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Polling">
            hər yoxlama üçün bir request. Qiymət nə qədər tez-tez soruşmağından asılıdır; gecikmə bir interval-a qədər
            olur. İstənilən proxy və cache-dən keçir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Server-Sent Events">
            <Code>text/event-stream</Code>-in bir uzun response-u: boş sətirlərlə ayrılan <Code>data:</Code>,{' '}
            <Code>id:</Code>, <Code>retry:</Code> sətirləri. Yalnız server-dən client-ə; özü yenidən qoşulur və{' '}
            <Code>Last-Event-ID</Code> ilə davam edir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="WebSocket">
            hər iki istiqamətdə kiçik frame-li upgrade olunmuş connection. Avtomatik yenidən qoşulma və hazır davam
            etmə yoxdur: onları özün yazırsan.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'SSE event-i boş sətirdə bitir; hər data: sətri mesaja bir sətir əlavə edir, id: isə brauzerin Last-Event-ID kimi geri göndərdiyini təyin edir.',
            'EventSource kəsilən və ya bitən response-dan sonra retry: millisaniyə gözləyib (default təxminən 3 s) yenidən qoşulur. Onu dayandırmağın yeganə yolu es.close()-dur.',
            'text/event-stream olmayan response EventSource-u həmişəlik sındırır: readyState 2 (CLOSED) olur və o, heç vaxt yenidən cəhd etmir.',
            'HTTP/1.1 üzərində brauzer host başına təxminən altı connection-a icazə verir və hər açıq SSE stream-i birini tutur. HTTP/2 onları bir connection-da multiplex edir.',
            'Server-dən client-ə axınlar (bildirişlər, progress, log-lar) üçün SSE; client də tez-tez göndərirsə (chat, oyunlar, editor-lar) WebSocket istifadə et.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Buffer edən proxy-lər">
            Bəzi proxy-lər və sıxışdırma qatları response-u bitənə qədər saxlayır, bu da stream-i bir gecikmiş
            yığına çevirir. Stream route-u üçün buffering-i söndür (nginx: <Code>X-Accel-Buffering: no</Code>).
          </Trap>
          <Trap title="Boş dayanan connection-lar kəsilir">
            Load balancer-lər bir dəqiqə kimi səssiz qalan connection-ları bağlayır. SSE-də bir neçə saniyədən bir
            comment sətri (<Code>: ping</Code>), WebSocket-də isə ping frame-i göndər.
          </Trap>
          <Trap title="Polling bəzən hələ də yaxşıdır">
            Bir neçə dəqiqədən bir dəyişən data üçün cache olunan poll daha sadədir, hər proxy-dən keçir və ucuz başa
            gəlir. Açıq connection-lar hər client üçün server-də yaddaş tutur.
          </Trap>
          <Trap title="Konsol nəyi göstərir">
            Hər şeyi, server-in sayğacları daxil (<Code>/stats</Code>-dan fetch olunur), səhifə report edir, çünki
            server və brauzer sətirləri output-a istənilən sıra ilə çata bilər. Server hər üçüncü poll-da yeni update
            verir, ona görə say vaxtdan asılı deyil.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Hər response bir event daşıyır və sonra bitir. Səhifə nə log edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Response-un bitməsi EventSource üçün son deyil: o, retry: 10 ms sonra yenidən qoşulur və gördüyü son id-ni Last-Event-ID header-i kimi göndərir. Server onunla davam edir, ona görə üç connection a, b, c-ni sıra ilə çatdırır."
          />
          <Quiz
            filename="predict.js"
            question="Kitabxanasız WebSocket server. Səhifə nə log edir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="WebSocket Upgrade: websocket ilə adi GET kimi başlayır. Server başa düşdüyünü client-in key-ini sabit GUID ilə hash edərək sübut edir, 101 cavabı verir, sonra bir frame yazır: 0x81 (son, text), uzunluq, byte-lar."
          />
          <Quiz
            filename="predict.js"
            question="Server text/event-stream əvəzinə text/plain göndərir. Nə baş verir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Səhv content type kəsilmiş connection yox, ölümcül xətadır: onerror işləyir, readyState 2 (CLOSED) olur və EventSource heç vaxt yenidən qoşulmur. Server düz bir request gördü, onmessage isə heç vaxt işləmədi."
          />
        </div>
      </Section>
    </Article>
  )
}
