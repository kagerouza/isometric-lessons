import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "An HTTP request's life". Technical terms (socket, agent, keep-alive, parser,
 * request, response, handler, stream, Readable, Writable, chunk, event loop, port, header…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'keep-alive ilə agent',
    caption:
      'http-nin client tərəfi socket-ləri Agent vasitəsilə paylayır. keepAlive: true o deməkdir ki, request-i bitən socket bağlanmır, növbəti request üçün pool-a qayıdır.',
  },
  {
    title: 'createServer',
    caption:
      "createServer server yaradır və sənin funksiyanı onun 'request' listener-i kimi əlavə edir. Hələ heç nə dinləmir, ona görə process-i heç nə canlı saxlamır.",
  },
  {
    title: 'listen(0): port-u OS seçir',
    caption:
      'Port 0 OS-dən istənilən boş port-u istəyir. Dinləyən socket OS handle-ıdır və o açıq qaldıqca event loop fırlanır. Port hər run-da dəyişir, ona görə nümunə onu çap etmir.',
  },
  {
    title: "post('/a'): boş socket yoxdur",
    caption:
      'http.request agent-dən bu host və port üçün socket istəyir. Pool boşdur, ona görə agent OS-dən yeni TCP bağlantısı açmağı xahiş edir.',
  },
  {
    title: "'connection' bir dəfə işləyir",
    caption:
      "OS bağlantını qəbul edir və server yeni socket ilə 'connection' emit edir. Biz onu s1 adlandırırıq. Bu hər TCP socket üçün bir dəfə işləyir, hər request üçün yox.",
  },
  {
    title: 'Request byte kimi gedir',
    caption:
      '.end(data) request line-ı, header-ləri və "hi" body-sini socket-ə yazır. TCP üçün bu tək bir byte stream-idir. Server socket-ə öz HTTP parser-ini verir.',
  },
  {
    title: "Parser 'request' emit edir",
    caption:
      "Parser request line-ı və header-ləri oxuyur, req və res yaradır və 'request' emit edir, bu da sənin handler-ini çağırır. Body hələ oxunmayıb: req Readable stream-dir.",
  },
  {
    title: "Body 'data' kimi gəlir",
    caption:
      "Parser body byte-larını req-ə ötürür və hər ötürmə Buffer chunk-ı ilə 'data' event-idir. Böyük body çox chunk-da gəlir; bu isə birinə sığır.",
  },
  {
    title: "'end': body tamamdır",
    caption:
      "Request-in bütün byte-ları parse olunanda req 'end' emit edir. body yalnız indi tamdır, ona görə handler onu burada log edir və response-a başlayır.",
  },
  {
    title: 'Əvvəl writeHead, sonra write',
    caption:
      'writeHead(200) yalnız status-u yadda saxlayır. Status line və header-lər ilk write ilə birlikdə gedir. Content-Length yoxdur, ona görə Node body-ni chunked encoding ilə göndərir.',
  },
  {
    title: 'res.end response-u bitirir',
    caption:
      'end son chunk-ı və bitiş işarəsini yazır. res bitdi, amma server s1-i bağlamır: client keep-alive istədi, ona görə bağlantı açıq qalır.',
  },
  {
    title: 'Client res-i oxuyur; s1 boşalır',
    caption:
      'Client-də res də Readable-dır: for await onun chunk-larını yığır və promise resolve olur. Response bitəndə agent s1-i bağlamadı, boş socket-lər pool-una qaytardı.',
  },
  {
    title: "post('/b') s1-i yenidən işlədir",
    caption:
      "İkinci request s1-i pool-da tapır və götürür. Yeni TCP bağlantısı yoxdur, ona görə 'connection' işləmir və s2 yaranmır.",
  },
  {
    title: 'Eyni socket, yeni req və res',
    caption:
      "s1-dəki parser təzə req və res ilə yenidən 'request' emit edir. 'data' və 'end' əvvəlki kimi işləyir və response s1 üzərindən gəldiyini deyir.",
  },
  {
    title: 'İkinci response, s1 yenə boşdur',
    caption: 'Client ikinci response-u yığır və s1 pool-a qayıdır: heç vaxt gəlməyəcək üçüncü request üçün hazırdır.',
  },
  {
    title: 'Hər iki ucu bağla, sonra çıx',
    caption:
      'agent.destroy() boş s1-i bağlayır, server.close() dinləməyi dayandırır və callback-i log edir. Nə server, nə socket qalmayıb: loop-un gözləyəcəyi heç nə yoxdur və script çıxır.',
  },
]

export const legend = ['main thread-də işləyir', 'gözləyir: byte-lar, boş socket', 'çatdırılıb, bitib', 'OS: TCP socket, listener', 'boş']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Node-da HTTP request bir-birinin üstündə üç qatdır. Ən altda OS-in sənə verdiyi <Term>TCP socket</Term> var:
          iki tərəfli byte stream-i. Onun üstündə server byte-ları request-lərə çevirən <Term>HTTP parser</Term> işlədir.
          Hər request handler-ə iki stream kimi çatır: <Code>req</Code>, body-ni oxuduğun Readable, və <Code>res</Code>,
          cavabı yazdığın Writable. Bir socket bir-birinin ardınca çoxlu request daşıya bilər: keep-alive məhz bunun
          üçündür.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Socket">
            bir TCP bağlantısı. Server hər socket üçün bir dəfə <Code>'connection'</Code> emit edir, üstündən neçə request
            keçməsindən asılı olmayaraq.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Parser və handler">
            parser header-lər gələn kimi <Code>'request'</Code> emit edir. Handler-in main thread-də, body gəlməmiş işləyir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Agent pool">
            <Code>keepAlive: true</Code> ilə client-in agent-i bitmiş socket-i burada saxlayır və eyni host və port üçün
            növbəti request-ə verir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Bitib">
            body tamamlananda <Code>req</Code> <Code>'end'</Code> emit edir; <Code>res.end()</Code> response-u bitirir,
            amma keep-alive socket-i açıq saxlayır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            "'connection' hər TCP socket üçün bir dəfə, 'request' isə onun üzərindəki hər request üçün bir dəfə işləyir.",
            "Handler header-lər parse olunanda işləyir. Body sonra gəlir: req-də 'data' chunk-ları, sonra 'end'.",
            'writeHead status-u və header-ləri saxlayır; onlar ilk write və ya end ilə gedir.',
            'Content-Length olmadan Node body-ni chunked encoding ilə göndərir, ona görə yazdıqca göndərə bilərsən.',
            'Keep-alive agent socket-i yalnız ondakı əvvəlki response bitib socket pool-a qayıdandan sonra yenidən işlədir.',
            'Dinləyən server process-i canlı saxlayır. Çıxmaq üçün server.close() (və boş client socket-ləri üçün agent.destroy()) çağır.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Request işini 'connection'-da görmək">
            Request saymaq, timer başlatmaq və ya auth oxumaq <Code>'connection'</Code>-da olsa, keep-alive socket-dəki
            bütün request-lər üçün bir dəfə işləyir. Hər request-ə aid iş <Code>'request'</Code> handler-inə aiddir.
          </Trap>
          <Trap title="Oxunmamış response socket-ini tutur">
            Response callback-i əlavə etdinsə, <Code>res</Code>-i istehlak etməlisən: oxu, pipe et və ya{' '}
            <Code>res.resume()</Code> çağır. O bitənə qədər socket pool-a qayıtmır və data yaddaşda qalır.
          </Trap>
          <Trap title="Heç vaxt bağlanmayan server">
            Dinləyən socket açıq handle-dır, ona görə bu dərsdəki script <Code>server.close()</Code> olmadan əbədi
            işləyərdi. Node 19 və sonrakılarda <Code>close()</Code> boş keep-alive bağlantılarını da bağlayır; köhnə
            versiyalar onların timeout-unu gözləyirdi.
          </Trap>
          <Trap title="Testdə port-u heç vaxt sabit yazma">
            <Code>listen(0)</Code> boş port-u OS-ə seçdirir, <Code>server.address().port</Code> isə hansı olduğunu deyir.
            O hər run-da fərqlidir, ona görə yalnız lazım olanda log et.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="keepAlive açıqdır. 'connection' neçə dəfə çap olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="İki dəfə. Birinci response bitəndə agent socket-i növbəti tick-də (process.nextTick) pool-a qaytarır, yəni sənin 'end' listener-in işləyəndən sonra. 'end'-in içində sinxron yaradılan request pool-u boş tapır və ikinci socket açır. Dərsdəki nümunə əvvəlcə await edir, ona görə s1-i yenidən işlədir."
          />
          <Quiz
            question="Handler body-də nə görür və nə vaxt?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Parser header-lər parse olunan kimi 'request' emit edir, ona görə handler-in sinxron kodu body byte-ları çatdırılmamış işləyir. Body sonra 'data' kimi gəlir və yalnız 'end'-də tam olur."
          />
          <Quiz
            question="Server 'a' yazır, 50 ms sonra bitirir. Client nə log edir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Status line və header-lər ilk write ilə gedir, ona görə client 'response'-u dərhal alır, server isə response-u hələ açıq saxlayır. res Readable-dır: 'a' bir chunk kimi, 'b' 50 ms sonra başqa chunk kimi gəlir, sonra 'end'."
          />
        </div>
      </Section>
    </Article>
  )
}
