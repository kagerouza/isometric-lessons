import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Double submits". Technical terms (request, request id, POST, insert, select, unique index,
 * constraint, NULL, rowCount, fetch, retry, proxy…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'İki klik, iki request',
    caption:
      'Alıcı səhifə ilişib qaldı deyə Order düyməsini iki dəfə basır. Browser iki eyni POST göndərir. Server üçün bu, eyni lampanı istəyən iki alıcı kimi görünür.',
  },
  {
    title: 'Birincisi insert edir',
    caption:
      'Birinci request order-i insert edir. Form id göndərmədiyi üçün request_id NULL-dur, ON CONFLICT-in müqayisə edəcəyi heç nə yoxdur. Order 1 saxlanılır.',
  },
  {
    title: 'İkincisi də',
    caption:
      'İkinci insert-in də request_id-si NULL-dur. Unique index iki NULL-u heç vaxt bərabər saymır, ona görə conflict olmur və order 2 saxlanılır.',
  },
  {
    title: 'Bir niyyətə iki order',
    caption:
      'Hər klik öz order id-sini geri alır. Alıcıdan iki dəfə pul çıxılacaq və iki lampa göndəriləcək. Düyməni söndürmək kömək edir, amma yavaş şəbəkə, reload və ya retry yenə ikinci request göndərir.',
  },
  {
    title: 'Hər niyyətə bir id',
    caption:
      'Form request id-ni bir dəfə, yüklənəndə yaradır və hər submit onu göndərir. İndi hər iki klik f-7c1 daşıyır, beləcə request_id üzərindəki unique index-in nəhayət müqayisə edəcəyi bir şey var.',
  },
  {
    title: 'Birincisi insert edir',
    caption: 'Birinci request f-7c1-i insert edir və RETURNING onun id-sini qaytarır: order 3. Alıcının istədiyi order budur.',
  },
  {
    title: 'İkincisi conflict-ə düşür',
    caption:
      'İkinci insert f-7c1-i artıq unique index-də tapır. DO NOTHING onu ötür, order yaranmır və rowCount 0 olur.',
  },
  {
    title: 'Birinci order ilə cavab verir',
    caption:
      'Server xəta qaytarmaq əvəzinə həmin request id-nin artıq yaratdığı order-i tapır və onu qaytarır. İkinci klik üçün bu, tam uğur kimi görünür.',
  },
  {
    title: 'Eyni cavab, bir order',
    caption:
      'Hər iki klik order 3 alır. Browser istənilən cavabı göstərə bilər; hansı birinci gəlsə də, alıcı bir order görür.',
  },
  {
    title: 'Üç order, ikisi nəzərdə tutulmuş',
    caption:
      'Say hər iki hissəni əhatə edir: id-siz kliklərdən 1 və 2, id-li formdan 3. Id-ni hər klikdə yox, niyyət başlayanda yarat və təkrarı unique index-ə tutdur.',
  },
]

export const legend = [
  'yoldakı statement',
  'cavab gözləyir, unique index',
  'saxlanılıb / cavab verilib',
  'bir niyyət üçün ikinci order',
  'boş / müqayisə edəcəyi heç nə olmayan index',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Server ikinci kliki ikinci alıcıdan ayıra bilmir: hər ikisi eyni POST kimi gəlir. <Term>Double submit</Term>{' '}
          iki dəfə göndərilmiş bir niyyətdir: səbirsiz istifadəçi, səhifə reload-u, yenidən göndərən browser və ya retry
          edən proxy. Həll niyyətə serverin tanıya biləcəyi bir ad verməkdir: form yüklənəndə bir dəfə yaradılan, hər
          submit ilə göndərilən və unique constraint altında saxlanılan <Term>request id</Term>.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Id haradan gəlir">
            client-dən, ilk göndərişdən əvvəl. Serverdə və ya klik handler-ində yaradılan id hər cəhddə yenidir, ona
            görə niyyəti yox, cəhdi adlandırır.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Onu kim təmin edir">
            baza. Unique index hər iki insert-i görür, hətta onlar eyni anda iki serverə düşsə belə; kodundakı yoxlama
            görmür (bax: <LessonLink course="conc" slug="check-then-act">check-then-act</LessonLink>).
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Təkrar nə alır">
            xəta yox, birinci nəticəni. İkinci klik eyni niyyətdir, ona görə eyni cavaba layiqdir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Request id-ni göndəriləndə yox, niyyət başlayanda yarat (form render olunanda, səbət checkout-a keçəndə).',
            'Onu unique constraint-li column-da saxla və ON CONFLICT DO NOTHING ilə insert et.',
            'Insert ötürüləndə birinci nəticəni tap və qaytar ki, retry-lar uğur kimi görünsün.',
            'İstifadəçi üçün düyməni də söndür, amma ona arxalanma: reload-lar, retry-lar və script-lər onu keçir.',
            'Column-u NOT NULL et, yoxsa id-siz köhnə client-lər unique index-dən sürüşüb keçir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="NULL-lar heç vaxt dublikat deyil">
            Adi unique index istənilən sayda NULL buraxır. Ona görə nümunənin birinci hissəsi column unique olsa da iki
            order yaradır. <Code>NOT NULL</Code> və ya <Code>UNIQUE NULLS NOT DISTINCT</Code> (PostgreSQL 15+) istifadə
            et.
          </Trap>
          <Trap title="“Eyni məhsul, son 5 saniyə” təxmindir">
            Məzmun və vaxta görə dedupe etsən, həm real double submit-ləri qaçırırsan (yarışan iki query), həm də real
            ikinci order-ləri rədd edirsən. İki request-in bir niyyət olub-olmadığını yalnız client bilir.
          </Trap>
          <Trap title="Bir request, fərqli body">
            Eyni id fərqli məhsulla gəlirsə, client-də nəsə səhvdir. Id-nin nə üçün istifadə olunduğunu saxla və
            uyğunsuzluğu rədd et; bunun ümumi versiyası{' '}
            <LessonLink course="conc" slug="idempotency-keys">idempotency key-lərdir</LessonLink>.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə bir script-də lokal http server və PostgreSQL 18 işlədir. İki klik <Code>Promise.all</Code> ilə
            başladılan iki <Code>fetch</Code> çağırışıdır, bir pg client onların query-lərini gəliş sırası ilə
            işlədir, ona görə nəticə hər dəfə eynidir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu dedupe-u təsdiqləyərdinmi? Eyni alıcı eyni lampanı eyni anda iki dəfə sifariş edir."
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Bu check-then-act-dir: hər iki SELECT istənilən INSERT-dən əvvəl işləyir, ona görə ikisi də son order görmür və ikisi də order yaradır. Üstəlik 5 saniyə ərzində sifariş olunan real ikinci lampanı rədd edir. Unique constraint-li client request id istifadə et."
          />
          <Quiz
            filename="predict.js"
            question="Form request id göndərir, server onunla dedupe edir. İki klik. Nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Hər klik yeni UUID yaradır, ona görə server iki fərqli niyyət görür və iki order yaradır. Id-ni bir dəfə, form yüklənəndə yarat və hər submit-də təkrar istifadə et."
          />
          <Quiz
            filename="predict.sql"
            question="Hər unique column-a iki NULL insert. psql nə çap edir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Unique index NULL-ları fərqli sayır, ona görə a cədvəli ikisini də qəbul edir. NULLS NOT DISTINCT ikinci NULL-u dublikat edir, ona görə b bir row saxlayır. Əks halda id göndərməyən köhnə client-lər dedupe-dan yan keçərdi."
          />
        </div>
      </Section>
    </Article>
  )
}
