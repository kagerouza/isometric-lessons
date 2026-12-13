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
 * Azerbaijani copy for "Testing HTTP". Technical terms (fetch, request, response, server, route, header, body, status,
 * mock, port…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Bir request-də iki səhv',
    caption:
      'createUser() /user-ə post edir, amma API-ın route-u /users-dir. content-type header-i olmadan isə fetch string body-ni text/plain kimi işarələyir.',
  },
  {
    title: 'fetch əvəz olundu',
    caption:
      't.mock.method global fetch-i status 201 qaytaran funksiya ilə dəyişir. O, URL-ə, method-a, header-lərə və body-yə məhəl qoymur.',
  },
  {
    title: 'Yaşıl',
    caption:
      'createUser() 201 alır və test keçir. O, kodun fetch-in verdiyi status-u qaytardığını yoxladı, bu da demək olar ki, heç nədir.',
  },
  {
    title: 'Real server',
    caption:
      'İkinci suite təsadüfi lokal port-da http server başladır. O, hər request-i yadda saxlayır və real API kimi yalnız /users-ə JSON POST üçün 201 cavab verir.',
  },
  {
    title: 'Real request',
    caption:
      'Eyni createUser() indi real HTTP request göndərir. Kodda heç nə dəyişməyib; yalnız base-in hara göstərdiyi dəyişib.',
  },
  {
    title: '404',
    caption: 'Server-in /user route-u yoxdur və 404 cavab verir. Test 201 gözləyirdi və fail olur, deploy da edərdi.',
  },
  {
    title: 'Əslində nə getdi',
    caption:
      'Server request-i saxladı, ona görə test onun header-lərini oxuya bilir: text/plain;charset=UTF-8. Mock-a fetch-in nə etdiyini demək lazımdır; server isə nə etdiyini görür.',
  },
  {
    title: 'Göndərdiyini test et',
    caption:
      'Lokal server həqiqətən qurduğun request-i yoxlayır: URL, method, header-lər, body. Onu API-ın schema-sı və ya yazılmış response-lara qarşı yoxlayaraq real API ilə uyğun saxla.',
  },
]

export const legend = [
  'real request və ya server, indi işləyir',
  'yerini tutan double',
  'həqiqəti deyən yoxlama',
  'bug / yalan / qazanılmamış pass',
  'heç yoxlanmayıb / hələ işləməyib',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          HTTP client-in işi request qurmaqdır: URL, method, header-lər, body. Sonra response-u oxuyur. Status qaytaran
          mock olunmuş <Code>fetch</Code> yalnız ikinci yarını yoxlayır, həm də yalnız test müəllifinin uydurduğu
          response üçün. 127.0.0.1-də port 0-da qulaq asan <Term>lokal server</Term> kodun həqiqətən göndərdiyi
          request-i alır. O, real API kimi cavab verə və request-i test-in oxuması üçün saxlaya bilər.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Mock olunmuş fetch-in buraxdıqları">
            səhv path, səhv method, olmayan content type, səhv formatda body. Heç biri etiraz edə biləcək bir şeyə
            çatmır.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Saxta response-lar">
            <Code>Response</Code> əvəzinə adi obyekt: nə <Code>json()</Code>, nə <Code>ok</Code>, nə header-lər. Test
            mock-un səbəbinə görə fail olur və ya heç bir səbəb olmadan keçir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Test-in içində real server">
            <Code>http.createServer</Code>, boş port üçün <Code>listen(0)</Code>, client-ə ötürülən base URL. Bir
            millisaniyəyə başa gəlir və real fetch-i, header-ləri və body encoding-i işlədir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Dürüst saxla">
            server-in cavablarını real API-ın schema-sından və ya yazılmış response-lardan qur ki, səhv client ilə
            razılaşa bilməsin.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Base URL-i parametr et ki, test client-i lokal server-ə yönəldə bilsin.',
            'Client-i real API-ın rədd etdiklərini rədd edən 127.0.0.1-dəki server-ə qarşı test et: səhv route, səhv method, olmayan header-lər.',
            'Mock olunmuş fetch-in argument-lərini yox, server-in aldığı request-i assert et.',
            'Xəta yollarını test et: 4xx, 5xx, pozulmuş body, timeout. fetch yalnız şəbəkə xətalarında reject olur, status-da heç vaxt.',
            'Mütləq fetch-i mock etməlisənsə, real Response obyekti qaytar: new Response(body, { status }).',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="fetch 500-də xəta atmır">
            <Code>fetch</Code> istənilən HTTP status üçün resolve olur. <Code>res.ok</Code> və ya{' '}
            <Code>res.status</Code>-u yoxla və bunu 500 cavab verən server ilə test et (quiz 2).
          </Trap>
          <Trap title="Eyni ideya üçün library-lər">
            MSW və nock request-ləri process-in içində tutur; undici-nin <Code>MockAgent</Code>-i bunu Node-da{' '}
            <Code>fetch</Code> üçün edir. Onlar real request-i görür, <Code>fetch</Code> mock-u isə görmür. Pact
            client-i və API-ı bir paylaşılan contract-a qarşı yoxlayır.
          </Trap>
          <Trap title="Test-dən heç vaxt real API-ı çağırma">
            Yavaşdır və flaky-dir, pul tutur və real user-lər yaradır. Sərhəd lokal server-dir. Eynisi database üçün də
            keçərlidir, bax:{' '}
            <LessonLink course="testing" slug="real-database">
              Test against a real database
            </LessonLink>
            .
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə Node 20-də <Code>node:test</Code> və təsadüfi lokal port-dakı server ilə, vaxtsız ✔ / ✖ sətirləri çap
            edən kiçik reporter vasitəsilə işləyir. Port nömrəsi heç vaxt çap olunmur.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu test-i approve edərdinmi? O, URL-i yoxlayır. Runner nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. '/user' həm '/users'-in, həm də səhv URL-in hissəsidir, ona görə yoxlama onları ayırd edə bilmir: bug-da keçir. Bütöv URL-i müqayisə et, daha yaxşısı isə səhv route üçün lokal server-ə 404 cavab verdir."
          />
          <Quiz
            filename="predict.js"
            question="Server 500 cavab verir. save() reject olurmu?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="fetch istənilən status üçün resolve olur, ona görə save() 'saved' qaytarır və test fail olur: Missing expected rejection. Düzəliş save()-in içindədir: if (!res.ok) throw. Test bunu real server 500 cavab verdiyi üçün tapdı."
          />
          <Quiz
            filename="predict.js"
            question="Mock status və name qaytarır. Nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Mock Response deyil, ona görə json()-u yoxdur. Bu dəfə yalan test-i düzgün kodda fail edir. new Response(JSON.stringify({ name: 'Ana' })) qaytar və ya lokal server işlət."
          />
        </div>
      </Section>
    </Article>
  )
}
