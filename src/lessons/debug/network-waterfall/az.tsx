import type { StepCopy } from '../../../components/LessonPlayer'
import {
  Article,
  Code,
  KeyItem,
  KeyList,
  Rules,
  Section,
  Term,
  Trap,
  Traps,
  LessonLink,
} from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Reading the network waterfall". Technical terms (request, response, waterfall, connection,
 * origin, server, queue, time to first byte, Resource Timing, DevTools, await…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Hər request üçün bir sətir',
    caption:
      'Waterfall chart hər request-ə bir sətir verir və onu ortaq zaman oxu boyunca çəkir. Zolağın başladığı yer request-in başladığı andır; rəngləri isə vaxtın hara getdiyini göstərir.',
  },
  {
    title: '/slow: server 300 ms çəkir',
    caption:
      'Request dərhal gedir, ilk byte isə 300 ms sonra qayıdır. Bu boşluq wait-dir, başqa adı time to first byte: server məşğul idi. Düzəliş server-dədir.',
  },
  {
    title: '/big: byte-lar 300 ms çəkir',
    caption:
      'Burada ilk byte dərhal gəlir, sonra 300 KB 300 ms ərzində damla-damla gəlir. Bu download vaxtıdır: link üçün çox byte. Düzəliş daha az byte-dır.',
  },
  {
    title: 'Səkkiz request, altı connection',
    caption:
      'Promise.all səkkiz item-in hamısını birlikdə başladır. HTTP/1.1 üzərində brauzer bir origin-ə ən çox altı connection açır, ona görə /item7 və /item8 queue-da gözləyir.',
  },
  {
    title: 'Queue 200 ms-ə başa gəlir',
    caption:
      'İlk altısı cavab verəndə iki connection boşalır və /item7 ilə /item8 gedir. Onlar digərlərindən 200 ms sonra bitir və bütün əlavə vaxtları queue-da keçir.',
  },
  {
    title: 'Rəqəmlər Resource Timing-dən gəlir',
    caption:
      'Hər request timing entry-si qoyur. queued requestStart − startTime, wait responseStart − requestStart, download responseEnd − responseStart-dır. DevTools eyni entry-ləri çəkir.',
  },
  {
    title: 'Pilləkən koddadır',
    caption:
      '/big yalnız /slow bitəndə, item-lər isə yalnız /big bitəndə başlayır: səhifə hər birini növbə ilə await etdi. Sətirlər boyunca pilləkən request-lərin bir-birini gözlədiyini göstərir.',
  },
  {
    title: 'Rəngi oxu, sonra həmin hissəni düzəlt',
    caption:
      'Uzun wait server-ə, uzun download ölçüyə, uzun queue bir origin-ə həddən çox request-ə işarə edir. Pilləkən isə sənin öz await-lərinə işarə edir.',
  },
]

export const legend = [
  'wait: hələ heç bir byte qayıtmayıb',
  'download: byte-lar gəlir',
  'queued: boş connection yoxdur',
  'queue-da ilişib',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Network panelinin <Term>waterfall</Term>-u hər request üçün bir sətri olan timeline-dır. Hər zolaq mərhələlərə
          bölünür və hər mərhələnin fərqli səbəbi və fərqli düzəlişi var. Nəyisə dəyişməzdən əvvəl vacib request-in ən
          uzun mərhələsini tap və zolaqların üst-üstə düşdüyünü, yoxsa pilləkən əmələ gətirdiyini yoxla.
        </p>
        <KeyList>
          <KeyItem swatch="bg-neutral" name="Queued (queueing, stalled)">
            request var, amma hələ gedə bilmir: boş connection yoxdur (HTTP/1.1 üzərində origin başına altı) və ya
            brauzer ona aşağı prioritet verib. Düzəliş: daha az request, ya da hamısı bir connection-u bölüşsün deyə
            HTTP/2 (bax{' '}
            <LessonLink course="web" slug="http-versions">
              HTTP/1.1, 2 və 3
            </LessonLink>
            ).
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Wait (time to first byte)">
            request göndərilib və heç nə qayıtmayıb. Server işləyir: yavaş query, soyuq cache, başqa servisə çağırış.
            Server-də düzəlt və ya response-u cache et (bax{' '}
            <LessonLink course="web" slug="caching">
              HTTP caching
            </LessonLink>
            ).
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Download (content download)">
            ilk byte gəlib, qalanı stream olunur. Link üçün çox byte: sıxışdır, şəkilləri kiçilt, daha az JavaScript
            göndər.
          </KeyItem>
        </KeyList>
        <p>
          DNS, connect və TLS mərhələləri də yeni origin-ə ilk request-də, wait-dən əvvəl görünür. localhost-da onlar
          sıfıra yaxındır; real şəbəkədə bir neçə round trip-ə başa gələ bilər (bax{' '}
          <LessonLink course="web" slug="url-journey">
            URL-dən ilk byte-a qədər
          </LessonLink>
          ).
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Əvvəlcə ən uzun mərhələni oxu: queued çox request, wait server, download ölçü deməkdir.',
            'Sətirlər boyunca pilləkən hər request-in əvvəlki bitəndə başladığını göstərir. Ardıcıl await-ləri axtar.',
            'HTTP/1.1 üzərində brauzer origin başına ən çox altı connection açır; qalanları queue-da gözləyir.',
            'Qərar verməzdən əvvəl DevTools-da şəbəkəni yavaşlat: sürətli lokal şəbəkədə ölçü problemləri gizlənir.',
            'performance.getEntriesByType("resource") eyni rəqəmləri koddan, real istifadəçilər üçün verir.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Wait şəbəkə round trip-ini də əhatə edir">
            Time to first byte server vaxtı üstəgəl bir round trip-dir. Yavaş mobil link-də sürətli server də 300 ms
            wait göstərə bilər. Onu eyni request-in connect vaxtı ilə müqayisə et.
          </Trap>
          <Trap title="Cross-origin entry-lər mərhələlərini gizlədir">
            Başqa origin-in resurslarında detallı timing-lər sıfırdır, əgər həmin server{' '}
            <Code>Timing-Allow-Origin</Code> göndərmirsə. Ümumi müddət yenə də var.
          </Trap>
          <Trap title="Cache-dən gələn response-lar ani görünür">
            HTTP cache-dən verilən request-in wait-i və download-u yoxdur. İlk ziyarəti ölçəndə DevTools-da cache-i
            söndür, təkrar ziyarəti ölçəndə isə açıq saxla.
          </Trap>
          <Trap title="Console nə göstərir">
            Server təsadüfi port-da qulaq asır və <Code>open http://…</Code> yazır; checker həmin səhifəni headless
            Edge-də açır və console-unu <Code>browser · </Code> kimi çap edir. Mərhələlər 100 ms-ə yuvarlaqlaşdırılır,
            ona görə çıxış hər dəfə eynidir. <Code>done()</Code> checker tərəfindən təyin olunur.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Server 100 ms gözləyir, bir sətir göndərir, 200 ms gözləyir, sonra qalanını göndərir. Mərhələlər necədir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Wait ilk byte-da bitir, onu da birinci res.write 100 ms sonra göndərir. Ondan sonrakı hər şey, body-nin ortasındakı 200 ms-lik fasilə də daxil, download sayılır. Server-dən yavaş stream yavaş link kimi görünür."
          />
          <Quiz
            filename="predict.js"
            question="load()-u təsdiqləyərdinmi? Üç endpoint-in heç birinə digərinin response-u lazım deyil. Hər biri nə vaxt başlayır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Xeyr. Hər await növbəti request-i saxlayır, ona görə waterfall pilləkən göstərir: /user /config bitəndə, /posts isə /user bitəndə başlayır, cəmi 300 ms. Üçünü də başlat və Promise.all-u await et, səhifə təxminən 100 ms-də yüklənəcək."
          />
          <Quiz
            filename="predict.js"
            question="Bir origin-dən HTTP/1.1 üzərində on thumbnail, hamısı birdən istənib. Neçəsi queue-da gözləyir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Brauzer origin-ə altı connection açır. Altı thumbnail dərhal gedir; qalan dördü connection boşalana qədər təxminən 100 ms gözləyir. HTTP/2 üzərində onların hamısı bir connection-u bölüşərdi və heç biri queue-da durmazdı."
          />
        </div>
      </Section>
    </Article>
  )
}
