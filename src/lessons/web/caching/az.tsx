import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "HTTP caching". Technical terms (HTTP cache, fetch, request, response, header, body, ETag,
 * Cache-Control, max-age, no-cache, no-store, If-None-Match, revalidation, fresh, stale…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'İlk fetch server-ə gedir',
    caption:
      'Səhifə get() çağırır. HTTP cache boşdur, ona görə brauzer şəbəkə üzərindən GET /data göndərir. Təklif edəcəyi ETag hələ yoxdur.',
  },
  {
    title: 'Server body və iki header göndərir',
    caption:
      'Server If-None-Match görmür və body #1 ilə 200 cavab verir. Cache-Control: max-age=60 kopyanın nə qədər fresh olduğunu deyir; ETag "v1" bu versiyanın adıdır.',
  },
  {
    title: 'Brauzer kopyanı saxlayır',
    caption:
      'Response öz ETag-i və 60 saniyəlik freshness ilə HTTP cache-ə düşür, fetch isə resolve olunur: 200, body #1.',
  },
  {
    title: 'İkinci fetch heç yerə getmir',
    caption:
      'Kopya hələ fresh-dir, ona görə cache özü cavab verir. Şəbəkədən heç bir request keçmir və server bundan xəbər tutmur.',
  },
  {
    title: 'no-cache əvvəlcə soruş deməkdir',
    caption:
      'cache: "no-cache" brauzerə kopyanı yalnız server təsdiqlədikdən sonra istifadə etməyə icazə verir. O, saxlanan ETag-i If-None-Match: "v1" kimi geri göndərir.',
  },
  {
    title: '304: heç nə dəyişməyib',
    caption:
      'Tag uyğun gəlir, ona görə server body-siz 304 Not Modified ilə cavab verir. Şəbəkədən yalnız header-lər keçir, revalidation-u ucuz edən də budur.',
  },
  {
    title: 'fetch 304 yox, 200 göstərir',
    caption:
      'Brauzer kopyanı yeniləyir və fetch-ə cache-dəki response-u verir. Səhifə 200 və body #1 görür: adi fetch-də 304 heç vaxt sənin koduna çatmır.',
  },
  {
    title: 'Üç fetch, iki request',
    caption:
      'Server-in öz log-u hər şeyi danışır: bir tam request, tag ilə bir revalidation, ortadakı fetch isə heç gəlib çatmayıb.',
  },
  {
    title: 'Əvvəlcə freshness, sonra validation',
    caption:
      'max-age brauzerin server-i nə qədər tamamilə keçə biləcəyinə qərar verir. Ondan sonra ETag ona "hələ v1-dir?" soruşmağa və bütün body əvəzinə 304 almağa imkan verir.',
  },
]

export const legend = ['request / diqqətdə', 'cache-də və ya yolda', 'cache-dən verildi / 304', 'boşda']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Brauzerin <Term>HTTP cache</Term>-i <Code>fetch</Code> ilə şəbəkə arasında dayanır. Saxlanan hər response
          server-dən iki cavab daşıyır: nə qədər <Term>fresh</Term> olduğu (<Code>Cache-Control: max-age</Code>) və hansı
          versiya olduğu (<Code>ETag</Code>). Kopya fresh olduqca brauzer soruşmadan onu istifadə edir. Stale olanda və ya
          request <Code>no-cache</Code> deyəndə brauzer <Term>revalidate</Term> edir: ETag-i <Code>If-None-Match</Code>{' '}
          kimi geri göndərir, body-siz <Code>304</Code> isə kopyanı yeniləyir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Fresh">
            heç bir şəbəkə trafiki olmadan cache-dən cavab verilir. Server bunun baş verdiyini bilə bilməz və onu geri ala
            bilməz.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Revalidate">
            yalnız header-lər daşıyan bir round trip. Byte baxımından ucuzdur, vaxt baxımından pulsuz deyil: səhifə yenə də
            server-i gözləyir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Tam response">
            istifadəyə yararlı kopya yoxdur və ya versiya dəyişib: body ilə <Code>200</Code>, cache isə onu yenidən saxlayır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Cache-Control: max-age=N response-u N saniyə fresh edir; bu müddətdə request-lər server-ə heç çatmır.',
            'no-cache "cache etmə" demək deyil: saxla, amma hər istifadədən əvvəl revalidate et deməkdir.',
            'no-store onu heç vaxt cache-ə yazma deməkdir: hər request tam request-dir.',
            'Uyğun If-None-Match body-siz 304 Not Modified alır; fetch yenə də 200 status və cache-dəki body ilə resolve olunur.',
            'fetch-in cache seçimi bir request üçün header-ləri üstələyir: no-cache revalidate edir, reload cache-i keçib onu yeniləyir, no-store isə onu tamamilə yan keçir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Dəyişən URL-də uzun max-age">
            <Code>/app.js</Code> bir il fresh-dirsə, deploy onu artıq saxlamış brauzerlərə çata bilməz. Fayl adına content
            hash qoy (<Code>app.3f9c.js</Code>), HTML-ə isə <Code>no-cache</Code> ver.
          </Trap>
          <Trap title="Kodunda 304 oxumaq">
            Demək olar ki, heç vaxt görməyəcəksən: brauzer onu <Code>fetch</Code> resolve olunmazdan əvvəl cache-dəki 200-ə
            çevirir. Revalidation-ları DevTools-un Network panelində axtar.
          </Trap>
          <Trap title="Load balancer arxasında ETag-lər">
            Hər server eyni fayl üçün fərqli ETag hesablasa, hər revalidation tutmur və tam yükləməyə çevrilir.
          </Trap>
          <Trap title="Konsol nəyi göstərir">
            Server aldığı request-ləri <Code>/log</Code> vasitəsilə bildirir, ona görə hər sətri səhifə, sıra ilə çap edir.
            Headless Edge-də lokal Node server-ə qarşı işləyir; nəticə hər dəfə eynidir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Response Cache-Control: no-store deyir. Üç adi fetch: səhifə nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="no-store o deməkdir ki, response heç vaxt cache-ə yazılmır, ona görə nə kopya, nə də geri göndəriləcək ETag var. Hər fetch yeni body ilə tam request-dir."
          />
          <Quiz
            filename="predict.js"
            question="İndi response Cache-Control: no-cache deyir. Server nə görür?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="no-cache response-u saxlayır, amma soruşmadan istifadəni qadağan edir. 2-ci və 3-cü fetch hər biri If-None-Match: &quot;v1&quot; ilə revalidate edir, 304 alır və cache-dəki body #1-i qaytarır."
          />
          <Quiz
            filename="predict.js"
            question="Ortadakı fetch cache: 'reload' istifadə edir. Üç fetch nə çap edir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="reload If-None-Match olmadan şəbəkəyə gedir, ona görə server body #2-ni tam göndərir və brauzer onu saxlayır. Üçüncü fetch həmin fresh kopyanı tapır və server-ə heç çatmır."
          />
        </div>
      </Section>
    </Article>
  )
}
