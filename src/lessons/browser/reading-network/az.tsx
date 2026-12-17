import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Reading the Network panel". Technical terms (request, response, status, header, initiator,
 * fetch, Network panel…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Əvvəl document gəlir',
    caption: 'Birinci sətir səhifənin özüdür, type document. Onun initiator-u yoxdur: ünvanı sən yazdın. Ondan sonrakı hər şeyi səhifədəki nəsə istəyib və Initiator sütunu nəyin istədiyini deyir.',
  },
  {
    title: 'Parser CSS və JS istəyir',
    caption: 'style.css və app.js-i HTML parser istəyib, ona görə onların initiator-u tag-in sətridir: index.html:2 və :4. Type sütunu brauzerin nə gözlədiyini deyir: stylesheet, script.',
  },
  {
    title: 'Sətrinə qədər izlənən fetch',
    caption: 'type fetch, initiator app.js:2. Initiator-a klik et, Sources həmin sətirdə açılır; bütün call stack üçün üstünə mouse-u gətir. “Bu API-ni kim çağırır?” sualına ən tez cavab budur.',
  },
  {
    title: '404 də response-dur',
    caption: 'Server 404 cavabı verdi və DevTools sətri qırmızı göstərir. fetch() üçün bu uğurdur: promise res.ok false ilə resolve olur, yuxarıdakı kod isə onu heç yoxlamır.',
  },
  {
    title: 'Uğursuz request-in status-u yoxdur',
    caption: '5399 port-unu heç nə dinləmir, ona görə heç bir response yoxdur: Status sütunu (failed) deyir, səbəb isə net::ERR_CONNECTION_REFUSED-dur. .catch onu udub, ona görə bunu yalnız Network paneli deyir.',
  },
  {
    title: 'Header-lər: nə gəldi',
    caption: 'Sətrə klik et, Headers tab-ı status sətrini və hər response header-ini göstərir. res.json() xəta atanda yoxlanacaq header content-type-dır: burada həqiqətən JSON-dur.',
  },
  {
    title: 'Header-lər: nə göndərdin',
    caption: 'Request header-ləri response header-lərinin altındadır. x-client: web oradadır, deməli kodunun təyin etdiyi header həqiqətən brauzerdən çıxıb. Burada yoxdursa, server onu heç görməyib.',
  },
  {
    title: 'Copy as fetch',
    caption: 'Sətrə sağ klik → Copy → Copy as fetch eyni request-i kod kimi verir, Console-da təkrarlamaq və ya bug report-a yapışdırmaq üçün. Copy as cURL terminal üçün eynisini edir.',
  },
]

export const legend = ['indi işdədir', 'sakit duran sətir və ya request', 'cavab gəlib, səhifənin işlətdiyi', 'xəta status-u, uğursuz', 'səhifədə yoxdur']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Network panelindəki hər sətir səhifənin etdiyi bir request-dir və üç suala cavab verir: nə istənib, nə gəlib
          və kim istəyib. İlk ikisi <Term>Status</Term> və <Term>Type</Term> sütunları və Headers tab-ıdır. Üçüncüsü,{' '}
          <Term>Initiator</Term> sütunu, insanların ötürdüyüdür, halbuki “hansısa API çağırışı xəta verir”-i fayla və
          sətir nömrəsinə çevirən odur.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Status">
            server-in göndərdiyi HTTP status. 4xx və 5xx sətirləri qırmızı olur, amma onlar yenə response-dur: server
            cavab verib.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="(failed)">
            heç bir response yoxdur: connection refused, DNS xətası, CORS və ya client tərəfindən bloklanıb, ləğv olunub.
            Səbəb (<Code>net::ERR_…</Code>, CORS error) eyni xanadadır.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Initiator">
            request-ə səbəb olan sətir: parser request-ləri üçün HTML tag-i, <Code>fetch</Code> üçün fayl və sətir.
            Tam call stack üçün üstünə mouse-u gətir, Sources-da açmaq üçün klik et.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Headers, Payload, Response">
            bir sətir üçün tam request və response. Request header-ləri brauzerdən həqiqətən nəyin çıxdığını göstərir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Sətri oxumaq">
        <p>
          Filter sətrindən başla: <Code>Fetch/XHR</Code> asset-ləri gizlədir, mətn qutusu URL-ə görə filter edir,{' '}
          <Code>status-code:404</Code>, <Code>method:POST</Code> və ya <Code>-domain:cdn.test</Code> isə daha da daraldır.
          Redirect və ya form submit siyahını siləcəksə <Term>Preserve log</Term>-u işarələ. Tab-ları üçün sətrə klik et:
          Headers (status, response header-ləri, request header-ləri), Payload (göndərdiyin body), Response və Preview
          (nə gəldi), Timing. Request iki dəfə gedirsə, hər birinin Initiator-unun üstünə mouse-u gətir: iki stack adətən
          bir frame ilə fərqlənir və o frame bug-dır. Sağ klik → Copy request-i cookie-ləri ilə birgə <Code>fetch</Code>{' '}
          və ya cURL kimi verir ki, onu səhifədən kənarda təkrarlayasan. Timing zolaqlarını oxumaq və bir-birini gözləyən
          request-ləri görmək{' '}
          <LessonLink course="debug" slug="network-waterfall">
            Debugging kursunda
          </LessonLink>{' '}
          izah olunur; status kodları və header-lərin mənası isə{' '}
          <LessonLink course="web" slug="http-anatomy">
            HTTP request-in anatomiyasında
          </LessonLink>
          .
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Kod bazasında URL axtarmazdan əvvəl Initiator-u oxu: o, faylı və sətri adlandırır.',
            'Status kodu olan qırmızı sətir server-in cavab verdiyini, (failed) olan sətir isə heç vaxt cavab vermədiyini bildirir. Bunlar fərqli bug-lardır.',
            'res.json() xəta atanda response header-lərində content-type-ı yoxla: adətən günahkar HTML xəta səhifəsidir.',
            'Kodun nə göndərmək istədiyini yox, brauzerdən həqiqətən nəyin çıxdığını bilmək üçün request header-lərini yoxla.',
            'Uğursuz request-i bug report-a qoymaq və ya səhifəsiz təkrarlamaq üçün Copy as fetch və ya cURL et.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="fetch 404 və ya 500-də reject olmur">
            <Code>fetch</Code>-dən gələn promise yalnız heç bir response gəlməyəndə reject olur. 404 və ya 500{' '}
            <Code>res.ok</Code> false ilə resolve olur. Onun ətrafındakı <Code>try</Code>/<Code>catch</Code> xəta
            status-larını yox, şəbəkə xətalarını tutur: quiz 3 məhz o PR-dır.
          </Trap>
          <Trap title="Initiator çağıran yox, helper-dir">
            Hər request bir <Code>api.get()</Code>-dən keçəndə hər sətir <Code>api.js:2</Code> deyir. Stack üçün
            initiator-un üstünə mouse-u gətir və ya helper faylını Sources-da ignore list-ə sal ki, sütun sənin koduna
            göstərsin.
          </Trap>
          <Trap title="Console-un göstərdiyi">
            Nümunə localhost:5300-də xidmət olunan kiçik saytdır və headless Edge-də açılır. <Code>run.js</Code> onu
            DevTools pəncərəsinin işlətdiyi Chrome DevTools Protocol üzərindən oxuyur: <Code>page.requests()</Code>{' '}
            panelin sətirlərini çəkdiyi <Code>Network.requestWillBeSent</Code>, <Code>Network.responseReceived</Code> və{' '}
            <Code>Network.loadingFailed</Code> event-lərindən qurulur, <Code>page.asFetch()</Code> isə Copy as fetch-i
            eyni request-dən, vacib header-lərə qədər qısaldaraq qurur. <Code>browser ·</Code> ilə başlayan sətirlər
            səhifənin öz console mesajlarıdır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Server 500 cavabı verir. Səhifə 'failed' log edirmi?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. 500 response-dur, ona görə promise resolve olur və .then res.ok false ilə işləyir. Network sətri 500 status-u ilə qırmızıdır; .catch yalnız request tamamilə uğursuz olsaydı işləyərdi."
          />
          <Quiz
            filename="predict.js"
            question="İki request bir helper-dən keçir. Initiator sütunu hər biri üçün nə deyir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Initiator stack-in ən yuxarı frame-i, get()-in içində fetch-i çağıran sətirdir. Hər iki sətir api.js:2-yə göstərir. Altdakı app.js:1 və app.js:2-ni görmək üçün initiator-un üstünə mouse-u gətir."
          />
          <Quiz
            filename="predict.js"
            question="Bu PR-ı təsdiq edərdinmi? Avatar olmayanda default şəklə keçmək üçün avatar request-ini try/catch-ə salır."
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Xeyr. 404 resolve olur, ona görə catch heç işləmir və səhifə xəta body-sini, 'not found'-u şəklin mənbəyi kimi işlədir. res.ok-u (və ya res.status-u) yoxla və default-a orada keç."
          />
        </div>
      </Section>
    </Article>
  )
}
