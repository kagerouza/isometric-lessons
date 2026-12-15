import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "The request lifecycle". Technical terms (request, middleware, guard, interceptor, pipe, handler,
 * exception filter, route, status…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Bir handler ətrafında qatlar',
    caption:
      'Items-in guard-ı, interceptor-u, parametrində pipe-ı və filter-i var, tətbiqin isə middleware-i. Hər biri öz adını log edir. /items/7 üçün request gəlir.',
  },
  {
    title: 'Əvvəl middleware',
    caption:
      'Middleware Nest hələ route handler-i seçməmişdən əvvəl işləyir. Xam request-i görür və next() çağırır. Ondan sonra hansı guard və ya pipe gələcəyini bilə bilmir.',
  },
  {
    title: 'Sonra guard',
    caption:
      'Sonra guard-lar gəlir və bir suala cavab verir: bu request handler-ə çata bilərmi? Bu guard true qaytarır. false qaytarsaydı, request burada 403 ilə bitərdi.',
  },
  {
    title: 'Interceptor, içəri gedərkən',
    caption:
      'Interceptor ondan sonrakı hər şeyi bükür. next.handle()-dan əvvəlki kodu indi işləyir; tap() isə sonra, nəticə ondan geri keçəndə işləyir.',
  },
  {
    title: 'Pipe "7"-ni 7-yə çevirir',
    caption:
      'Pipe-lar handler-dən dərhal əvvəl hər argument üzərində işləyir. URL "7" string-ini verdi; ToInt 7 rəqəmini qaytarır. Burada throw edən pipe da request-i dayandırardı.',
  },
  {
    title: 'Handler işləyir',
    caption: 'Yalnız indi sənin metodun pipe-ın çıxardığı rəqəmlə işləyir. { id: 7 } qaytarır.',
  },
  {
    title: 'Interceptor-dan geri çıxış',
    caption:
      'Nəticə interceptor-dan geri keçir, ona görə onun tap()-ı işləyir: interceptor out. Request-in vaxtını ölçmək və ya body-ni yenidən formalaşdırmaq üçün yer budur.',
  },
  {
    title: '200',
    caption: 'Nest nəticəni JSON kimi serialize edir və 200 göndərir. Beş qat içəri işlədi, biri çıxışda. Filter heç işləmədi: heç nə throw olunmadı.',
  },
  {
    title: '/items/0 üçün eyni yolla içəri',
    caption: 'İkinci request middleware, guard, interceptor və pipe-dan birinci kimi keçir. Sonra handler throw edir.',
  },
  {
    title: 'Filter onu tutur',
    caption:
      'Error interceptor-un tap()-ını buraxır: geri ötürüləcək nəticə yoxdur, ona görə interceptor out heç çap olunmur. Birbaşa exception filter-ə, error-lar üçün qurulmuş yeganə qata gedir.',
  },
  {
    title: 'Filter-dən 500',
    caption:
      'Filter response-u özü yazır: status 500 və kiçik JSON body. Nə göndərsə, client onu görür, ona görə içinə nə qoyduğuna diqqət et (sonrakı dərs).',
  },
]

export const legend = ['indi işləyən request və ya qat', 'hələ qabaqdakı qat', 'keçdi, qaytarıldı', 'throw olunub, error response', 'buraxılıb']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Nest request-i qatlardan sabit ardıcıllıqla keçir: <Term>middleware</Term>, sonra <Term>guard</Term>-lar,
          sonra <Term>interceptor</Term>-lar (“əvvəl” yarısı), sonra hər argument üzərində <Term>pipe</Term>-lar, sonra
          sənin <Term>handler</Term>-in. Nəticə interceptor-ların “sonra” yarısından geri çıxır. Nəsə throw etsə, qalanı
          buraxılır və response-u <Term>exception filter</Term> yazır. Hər qatın bir işi var; işi səhv qata qoymaq Nest
          bug-larının çoxunun başladığı yerdir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Middleware: routing-dən əvvəl">
            ilk işləyir və yalnız xam request və response-u görür. Hansı controller və ya handler-in işləyəcəyini
            bilmir, ona görə onların decorator-larını oxuya bilmir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Guard-lar: keçə bilərmi?">
            handler-i (class-ını, metadata-sını) tam bilərək true və ya false qaytarır. false request-i 403 ilə bitirir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Interceptor-lar və pipe-lar">
            interceptor-lar handler-i əvvəldən və sonradan bükür; pipe-lar çağırışdan dərhal əvvəl hər argument-i
            çevirir və yoxlayır.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Filter-lər: yalnız error-da">
            throw olunan error qalan hər qatı, interceptor-ların “sonra” kodu da daxil, buraxır və ən yaxın exception
            filter-ə düşür.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'İçəri ardıcıllıq: middleware → guard-lar → interceptor-lar → pipe-lar → handler. Çıxışda: interceptor-lar tərsinə, ya da nəsə throw etdisə filter.',
            'Giriş yoxlamalarını middleware-ə yox, guard-lara qoy: guard handler-in metadata-sını (rollar, @Public) oxuya bilir və routing-dən sonra işləyir.',
            'Interceptor-da next.handle()-dan sonrakı kod yalnız uğurda işləyir. Fail-ləri görmək lazımdırsa catchError və ya filter işlət.',
            'Pipe-lar guard-lardan sonra işləyir, ona görə icazəsiz request heç vaxt validation-a, validation-dan keçməyən request isə heç vaxt handler-ə çatmır.',
            'Scope-lar iç-içədir: qlobal, sonra controller, sonra metod. Eyni növ daxilində qlobal qatlar controller qatlarından, onlar da metod qatlarından əvvəl işləyir.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Yalnız uğurlu yolu log etmək">
            Interceptor-da <Code>next.handle()</Code>-dan sonrakı <Code>tap()</Code> error-ları heç vaxt görmür. Belə
            qurulmuş request sayğacı və ya audit log hər fail olan request-i səssizcə buraxır (quiz 1).
          </Trap>
          <Trap title="Middleware-də auth">
            Middleware token-i yoxlaya bilər, amma handler-dəki <Code>@Public()</Code> və ya <Code>@Roles()</Code>-u görə
            bilmir, çünki routing hələ heç birini seçməyib. Yoxlamalar ya təkrarlanır, ya da səhv olur; guard işlət.
          </Trap>
          <Trap title="Nest middleware və app.use">
            Nümunə Express middleware-ini <Code>app.use</Code> ilə əlavə edir, o da hər route üçün işləyir. Module-un{' '}
            <Code>configure()</Code>-undakı Nest-in öz <Code>MiddlewareConsumer</Code>-u onu bəzi route-larla
            məhdudlaşdıra bilər; hər ikisi guard-lardan əvvəl işləyir.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə real NestJS 12 ilə işləyir və 127.0.0.1-də iki real HTTP request göndərir (port heç vaxt çap olunmur).
            Listing Nest import-larını və <Code>opts</Code> object-ini (<Code>{'{ logger: false, abortOnError: false }'}</Code>)
            buraxır; hər quiz-də olduğu kimi checker onları əlavə edir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.ts"
            question="Bu request sayğacını approve edərdinmi? Üç request göndərilir. Nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. next.handle()-dan sonrakı tap() yalnız handler qaytaranda işləyir. Fail olan iki request throw edir, interceptor-un sonrakı kodunu buraxır və exception filter-ə gedir, ona görə heç vaxt sayılmır. Əvvəlki yarıda say, ya da finalize() və ya catchError işlət."
          />
          <Quiz
            filename="predict.ts"
            question="Guard false qaytarır. Hansı qatlar işləyir və hansı status qayıdır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Guard-lar interceptor-lardan əvvəl işləyir, ona görə işləyən sonuncu şey guard-dır. false qaytarmaq Nest-ə ForbiddenException throw etdirir: 403. Interceptor və handler heç vaxt işləmir."
          />
          <Quiz
            filename="predict.ts"
            question="ParseIntPipe abc alır. Nə çap olunur və hansı status qayıdır?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Interceptor-lar pipe-lardan əvvəl işləyir, ona görə interceptor log edir. Sonra ParseIntPipe abc üçün BadRequestException throw edir: 400, handler isə heç vaxt işləmir."
          />
        </div>
      </Section>
    </Article>
  )
}
