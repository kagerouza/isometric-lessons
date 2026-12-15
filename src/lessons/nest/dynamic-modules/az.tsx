import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Dynamic modules". Technical terms (dynamic module, provider, token, factory, startup, deploy,
 * request, config, useValue, useFactory…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Static method-u olan module',
    caption:
      'ConfigModule-un @Module({})-u boşdur. Onun əsl məzmunu option-ları alıb DynamicModule qaytaran static method-dan gəlir: Nest-in module metadata-sı kimi oxuduğu adi object.',
  },
  {
    title: 'Option-lardan qurulan provider-lər',
    caption:
      'Qaytarılan object module-un adını verir, option-ları CONFIG token-i altında saxlayan provider əlavə edir və onu export edir ki, import edən module onu inject edə bilsin.',
  },
  {
    title: 'Class-ı yox, çağırışı import et',
    caption:
      'AppModule boot-a nə verilibsə onu import edir: ConfigModule.forRoot(…)-un nəticəsini. Hər çağırış eyni module-un fərqli konfiqurasiya olunmuş nüsxəsini yarada bilər.',
  },
  {
    title: 'Olmayan dəyişən type-check-dən keçir',
    caption:
      'env Record<string, string>-dir, ona görə env.DB_URL undefined olsa da tipi string-dir. TypeScript razıdır və forRoot { dbUrl: undefined } alır.',
  },
  {
    title: 'Yenə də başlayır',
    caption:
      'useValue dəyərin içinə baxmır. Db config-i alır, undefined log edir və tətbiq başlayır. Fail bazaya toxunan ilk request-ə qədər gözləyir, deploy yaşıl görünəndən çox sonra.',
  },
  {
    title: 'Dəyər əvəzinə factory',
    caption:
      'forRootAsync funksiya alır və onu useFactory ilə qeydiyyata salır. Nest onu startup zamanı, CONFIG-i inject edən hər şeyi qurmazdan əvvəl await edir, ona görə factory config-i yükləyib yoxlaya bilər.',
  },
  {
    title: 'Başlayarkən yoxla',
    caption: 'Buradakı factory check-dir: DB_URL yoxdursa, içində boşluq olan config qaytarmaq əvəzinə throw edir.',
  },
  {
    title: 'Startup ucadan fail olur',
    caption:
      'Error startup-ı dayandırır: Db heç qurulmur, tətbiq heç listen etmir. Tətbiqin başlamasını gözləyən deploy fail-i dərhal, mesajda dəyişənin adı ilə görür.',
  },
  {
    title: 'Təyin olunub, başlayır',
    caption: 'DB_URL təyin olunanda eyni factory config-i qaytarır və Db real URL alır.',
  },
  {
    title: 'Hansını işlətməli',
    caption:
      'forRoot kodda yazdığın option-lar üçündür. Environment-dən, fayldan və ya secret store-dan oxunan hər şey üçün forRootAsync işlət və içində validate et: @nestjs/config-un validate option-u məhz bunu edir.',
  },
]

export const legend = ['indi çağırılır və ya qurulur', 'siyahıdadır, sakit', 'tapılıb, həll', 'pis dəyər və ya fail', 'işlənmir']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Dynamic module</Term> provider-ləri onu import edəndə ötürdüyün option-lardan asılı olan module-dur.{' '}
          <Code>forRoot(options)</Code> sadəcə adi object, yəni <Code>DynamicModule</Code> qaytaran static method-dur, Nest
          onu class-ın öz <Code>@Module</Code> metadata-sı ilə birləşdirir. <Code>TypeOrmModule.forRoot</Code>,{' '}
          <Code>ConfigModule.forRoot</Code> və <Code>JwtModule.registerAsync</Code> belə işləyir. Maraqlı hissə option-ların
          nə vaxt yoxlanmasıdır: dəyər olduğu kimi götürülür, factory isə startup zamanı işləyir və başlamaqdan imtina edə
          bilər.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Qaytarılan object">
            <Code>module</Code> (class-ın özü), <Code>providers</Code>, <Code>exports</Code>, istəsən{' '}
            <Code>imports</Code> və <Code>global</Code>. Onun başqa heç nəyi xüsusi deyil.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="useValue">
            option-lar verildiyi kimi. Nest heç vaxt içinə baxmır, ona görə olmayan dəyişən <Code>undefined</Code> olur və
            tətbiq yenə başlayır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="useFactory">
            Nest-in startup-da, token-ini inject edən hər şeyi qurmazdan əvvəl await etdiyi, bəlkə də async funksiya.{' '}
            <Code>inject: […]</Code> ilə başqa provider-ləri alır. Burada throw etmək startup-ı dayandırır.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Gec fail">
            keçib gedən pis dəyər onu işlədən ilk request-də üzə çıxır: production-da 500, deploy sağlam görünəndən dəqiqələr
            və ya saatlar sonra.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Konfiqurasiyanı factory-də validate et və dəyişənin adı ilə throw et. Fail olmuş start ucuz fail-dir; fail olmuş request isə bahalı.',
            'Kodda yazılan option-lar üçün forRoot işlət; option-lar environment-dən, fayldan, secret store-dan və ya başqa provider-dən gələndə forRootAsync işlət.',
            'Factory-nin inject etdiyi hər şey dynamic module-un içində görünməlidir: onun module-unu qaytarılan imports-da sadala və ya global et.',
            'Fərqli option-larla hər forRoot çağırışı öz provider-ləri olan ayrı module-dur. Paylaşılan module-u bir dəfə, root-da konfiqurasiya et.',
            'process.env-in tipinə güvənmə: həqiqət string | undefined-dir, Record<string, string> isə bunu gizlədir.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="forRoot və register">
            Razılaşmaya görə <Code>forRoot</Code> module-u bütün tətbiq üçün bir dəfə konfiqurasiya edir,{' '}
            <Code>register</Code> onu import edən hər module üçün ayrıca, <Code>forFeature</Code> isə root konfiqurasiyaya
            əlavə edir. Nest bunların heç birini məcbur etmir; adlar sadəcə oxucuya nə gözləməli olduğunu deyir.
          </Trap>
          <Trap title="Config-ə toxunmayan health check-lər">
            Sadəcə 200 qaytaran readiness check sınıq config ilə də keçəcək. Startup-da fail ol və ya check-ə tətbiqin
            ehtiyacı olanı işlət. Shipping kursunun{' '}
            <LessonLink course="ship" slug="config-fails-late">
              gec fail olan config
            </LessonLink>{' '}
            dərsinə bax.
          </Trap>
          <Trap title="ConfigurableModuleBuilder">
            Nest forRoot, forRootAsync və onların option tiplərini <Code>ConfigurableModuleBuilder</Code> ilə sənin üçün
            yarada bilər. Əvvəlcə burada olduğu kimi birini əllə yaz ki, onun nə qurduğunu biləsən.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə real NestJS 12 ilə işləyir, type-check olunur və decorator metadata ilə compile olunur. <Code>env</Code>{' '}
            <Code>process.env</Code>-in yerini tutur ki, nəticə maşından asılı olmasın, <Code>boot</Code> isə hər
            konfiqurasiya üçün təzə tətbiq başladır. Quiz-lər Nest import-larını və <Code>opts</Code> object-ini buraxır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.ts"
            question="Bu pull request-i approve edərdinmi? PAY_KEY təyin olunmayıb. Tətbiq nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. useValue undefined-ı etirazsız qəbul edir, tətbiq başlayır və ilk ödəniş request-i handler undefined-da slice çağıranda 500 ilə fail olur. Key-i yoxdursa throw edən forRootAsync factory-sində yüklə."
          />
          <Quiz
            filename="predict.ts"
            question="İki feature module Tag.forRoot-u fərqli dəyərlərlə import edir. A və B nə görür?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Hər çağırış öz provider-ləri olan module qaytarır, ona görə hər feature module öz TAG-ini alır. Feature başına option-lar üçün rahatdır, bir konfiqurasiya olunmuş client-i paylaşmaq istəyirdinsə, bug-dır."
          />
          <Quiz
            filename="predict.ts"
            question="Factory AppModule-un verdiyi Secrets-i inject edir. Startup-da nə olur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Factory DbModule-un içində resolve olunur, o isə AppModule-un provider-lərini görmür. Secrets-i bir module-a qoy, export et və həmin module-u qaytarılan imports-da sadala."
          />
        </div>
      </Section>
    </Article>
  )
}
