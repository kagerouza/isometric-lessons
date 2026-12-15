import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Injection scopes". Technical terms (scope, singleton, request, provider, controller,
 * constructor, instance, AsyncLocalStorage…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Default olaraq singleton',
    caption:
      'Db-nin scope seçimi yoxdur, ona görə singleton-dur: startup-da bir dəfə qurulur və tətbiq yaşadıqca paylaşılır. Bu, hər provider və controller üçün default-dur.',
  },
  {
    title: 'Bir request-scoped provider',
    caption:
      'Tenant Scope.REQUEST ilə işarələnib: Nest hər gələn request üçün yenisini qurur ki, o, həmin request-in data-sını, məsələn hansı müştərinin zəng etdiyini saxlaya bilsin.',
  },
  {
    title: 'Scope yuxarı qalxır',
    caption:
      'Orders işarələnməyib, amma Tenant-ı inject edir. Tək bir Orders hər request üçün fərqli Tenant saxlaya bilməz, ona görə Nest Orders-i də request-scoped edir. Heç nə səni xəbərdar etmir.',
  },
  {
    title: 'Controller-ə qədər',
    caption:
      'Controller Orders-i inject edir, ona görə o da request-scoped olur. Aşağıdakı bir Scope.REQUEST ondan yuxarıdakı bütün zənciri request başına etdi.',
  },
  {
    title: 'Zəncirdən kənar, yenə singleton',
    caption: 'Report yalnız Db-ni inject edir. O, nə birbaşa, nə dolayı yolla Tenant-dan asılı deyil, ona görə singleton qalır.',
  },
  {
    title: 'Startup yalnız singleton-ları qurur',
    caption:
      'Startup-dan sonra yalnız Db və Report mövcuddur. Tenant, Orders və controller hələ ümumiyyətlə qurulmayıb: onları quracaq request yoxdur.',
  },
  {
    title: 'Üç request, hərəsindən üç',
    caption:
      'Hər request yeni Tenant, yeni Orders və yeni controller qurur, handler-i işlədir və onları atır. Db və Report hələ də startup-dakılardır.',
  },
  {
    title: 'Qiyməti',
    caption:
      'İndi hər request handler-dən əvvəl üç constructor işlədir, Orders-in field-də saxladığı hər şey, məsələn cache, hər dəfə boş başlayır. Real tətbiqdə zəncir çox vaxt on class uzunluğunda olur.',
  },
  {
    title: 'Request data-sını qrafdan kənarda saxla',
    caption:
      'Request data-sını argument kimi ötür və ya AsyncLocalStorage-dən oxu (sonrakı dərs), Tenant yenə adi singleton ola bilər. Onda request başına heç nə yenidən qurulmur.',
  },
]

export const legend = ['diqqətdəki class', 'elan olunub, sakit', 'bir dəfə qurulub və paylaşılır', 'hər request-də yenidən qurulur', 'hələ qurulmayıb']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Hər provider-in bir instance-ın nə qədər yaşadığını deyən <Term>scope</Term>-u var. Default{' '}
          <Term>singleton</Term>-dur: bütün tətbiq üçün startup-da qurulan bir instance. <Code>Scope.REQUEST</Code> hər
          gələn request üçün yeni instance, <Code>Scope.TRANSIENT</Code> isə onu inject edən hər class üçün yeni instance
          deməkdir. Tələ ondadır ki, scope yoluxucudur: class saxladığı şeydən uzun yaşaya bilməz, ona görə
          request-scoped provider-dən birbaşa və ya başqaları vasitəsilə asılı olan hər şey də request-scoped olur.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Singleton (default)">
            startup-da bir dəfə qurulur, hamı tərəfindən paylaşılır. Field-lər dəyərlərini request-lər arasında saxlayır,
            ona görə onlarda heç vaxt bir istifadəçinin data-sını saxlama.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="REQUEST">
            request gələndə ondan asılı olan hər class ilə birlikdə qurulur və request bitəndə atılır.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Yuxarı qalxır">
            scope request-scoped provider-dən qrafda ondan yuxarıdakı hər şeyə, controller-ə qədər yayılır. Həmin
            class-ların kodunda bu barədə heç nə yazılmır.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="TRANSIENT">
            onu inject edən hər class öz instance-ını alır. Sahibinin adını bilən logger üçün faydalıdır; REQUEST kimi
            yayılmır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Provider-ləri singleton saxla. Request data-sını (istifadəçi, tenant, request id) method argument-i kimi ötür və ya AsyncLocalStorage-dən oxu.',
            'Nəyisə Scope.REQUEST etməzdən əvvəl kimin onu inject etdiyinə bax: onların hər biri və onları inject edən hər kəs request başına olur.',
            'Request başına data-nı heç vaxt singleton-un field-lərində saxlama: eyni vaxtda gələn iki request bir-birinin dəyərlərini oxuyacaq.',
            'Request-scoped provider-i app.get() ilə götürmək olmur; context id ilə await app.resolve() və ya ModuleRef.resolve() işlət.',
            'Logging və ya tracing üçün request başına state lazımdırsa, AsyncLocalStorage-i seç: bir singleton heç nəyi yenidən qurmadan cari request-in store-unu oxuyur.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Kiçik dəyişiklik, yavaş tətbiq">
            Bir paylaşılan helper-ə <Code>Scope.REQUEST</Code> əlavə etmək request başına onlarla class yarada bilər. Kod
            yenə işləyir, test-lər yenə keçir; bunu yalnız latency və yaddaş göstərir.
          </Trap>
          <Trap title="Request data-sı olan singleton-lar">
            Əks səhv daha pisdir: <Code>this.user = req.user</Code> yazan singleton test-də işləyir, yük altında isə bir
            istifadəçinin data-sını digərinə sızdırır. İki request üst-üstə düşənə qədər race görünmür.
          </Trap>
          <Trap title="Durable provider-lər">
            Nest-də request başına yox, tenant başına instance paylaşan durable request-scoped provider-lər də var. Onlar
            buna həqiqətən ehtiyacı olan multi-tenant tətbiqlər üçündür; əksər tətbiqlərə lazım deyil.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə real NestJS 12 və 127.0.0.1-də real HTTP server ilə işləyir; <Code>fetch</Code> üç request göndərir.{' '}
            <Code>made</Code> hər class üçün constructor çağırışlarını sayır, scope-un idarə etdiyi də məhz budur. Quiz-lər
            Nest import-larını və <Code>opts</Code> object-ini buraxır.
          </Trap>
        </Traps>
        <p className="mt-6">
          AsyncLocalStorage yanaşması üçün Node-un{' '}
          <LessonLink course="node" slug="async-local-storage">
            AsyncLocalStorage
          </LessonLink>{' '}
          dərsinə bax.
        </p>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.ts"
            question="Bu pull request-i approve edərdinmi? İki controller Audit işlədir. Dörd request-dən sonra Audit neçə dəfə qurulub?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. RequestId request-scoped-dur, ona görə Audit və hər iki controller də request-scoped oldu: hər request-ə bir yeni Audit. Əvəzinə request id-ni singleton-da AsyncLocalStorage-dən oxu."
          />
          <Quiz
            filename="predict.ts"
            question="A və B ikisi də transient Helper inject edir. Onu paylaşırlarmı və neçəsi yaradıldı?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Transient istehlakçı başına bir instance deməkdir: A və B hər biri öz Helper-ini alır, ona görə ikisi qurulub və onlar fərqli object-lərdir."
          />
          <Quiz
            filename="predict.ts"
            question="Request-scoped provider üçün app.get() çağıranda nə olur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Request yoxdur, deməli qaytarılacaq instance da yoxdur. get() imtina edir; tam mesaj sənə seçdiyin context üçün birini quran resolve()-u işlətməyi deyir."
          />
        </div>
      </Section>
    </Article>
  )
}
