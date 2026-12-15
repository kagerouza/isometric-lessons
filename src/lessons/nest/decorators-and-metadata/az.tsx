import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Decorators and metadata". Technical terms (decorator, metadata, interface, class, token,
 * provider, injector, constructor, runtime, compile…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Runtime-da tiplər yoxdur',
    caption:
      'Users Db və Mailer istəyir. Amma TypeScript-in tipləri JavaScript-ə compile olunanda silinir. Runtime-da oxumaq üçün ": Db" qalmır. Bəs Nest nəyi ötürəcəyini haradan bilir?',
  },
  {
    title: 'Decorator qeyd qoyur',
    caption:
      'Users-in decorator-u olduğu və emitDecoratorMetadata açıq olduğu üçün TypeScript parametr tiplərini class-ın üzərinə design:paramtypes kimi yazır. Db class-dır, ona görə dəyəri saxlanılır. Mailer runtime-da mövcud olmayan interface-dir: Object olur.',
  },
  {
    title: 'Decorator yoxdursa, qeyd də yoxdur',
    caption:
      'Plain-in eyni cür constructor-u var, amma decorator-u yoxdur, ona görə TypeScript heç nə yazmır. @Injectable() özü demək olar ki, heç nə etmir: class-ı işarələyir, onun olması isə compiler-ə tipləri yazdırır.',
  },
  {
    title: 'Injector qeydi oxuyur',
    caption:
      'Startup-da Nest Users üçün design:paramtypes-i oxuyur və hər girişi module-un provider-ləri arasında axtarır. Birincisi Db class-ıdır, Db də sadalanıb: tapıldı.',
  },
  {
    title: 'Object heç nəyə uyğun gəlmir',
    caption:
      'İkinci giriş Object-dir. Object altında heç bir provider qeydiyyatda deyil, ona görə Nest dayanır: Users (Db, ?). Keçən dərsdən fərqli olaraq itkin tipi adlandıra da bilmir, çünki adlandırılacaq tip heç olmayıb.',
  },
  {
    title: 'Tip əvəzinə token',
    caption:
      "@Inject('MAILER') həmin parametr üçün başqa qeyd saxlayır: tipə baxma, MAILER string-ini axtar. İstənilən dəyər token ola bilər: string, Symbol və ya class.",
  },
  {
    title: 'Onun altında nəsə qeydiyyatdan keçir',
    caption:
      "Module həmin token altında dəyər verir: { provide: 'MAILER', useValue: mailer }. Dəyəri qurmaq lazım olanda useFactory və useClass da eyni cür işləyir.",
  },
  {
    title: 'Tapıldı',
    caption: 'İndi axtarış uğurlu olur, Users2 mailer object-i ilə qurulur və send işləyir: to ana.',
  },
  {
    title: 'Token-in tipini heç kim yoxlamır',
    caption:
      'Compiler MAILER altında qeydiyyatda olanın Mailer olduğuna inanır. Səhv object qeydiyyatdan keçir və o compile olur, başlayır, ilk send-də fail olur. Hər token-i və onun provider-ini bir yerdə saxla.',
  },
]

export const legend = [
  'indi oxunur və ya axtarılır',
  'source-da yazılıb, sakit',
  'işlənə bilən tip və ya token, tapılıb',
  'işlənə bilən tip yoxdur, tapılmadı',
  'heç nə saxlanmayıb',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          TypeScript tipləri runtime-da yoxdur, amma Nest <Code>Users</Code>-in <Code>Db</Code> istədiyini bilir. Körpü{' '}
          <Term>decorator metadata</Term>-dır: <Code>emitDecoratorMetadata</Code> açıq olanda compiler decorator-u olan
          class-ın constructor parametr tiplərini <Code>reflect-metadata</Code> kitabxanası ilə class-ın üzərinə{' '}
          <Code>design:paramtypes</Code> kimi yazır. Injector startup-da həmin array-i oxuyur. Ora yalnız runtime-da
          mövcud olan şeylər düşə bilər: class-lar mövcuddur, interface-lər və type alias-lar yox.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Decorator-lar saxlayır, sənin kodunu işlətmir">
            <Code>@Injectable()</Code>, <Code>@Module()</Code> və <Code>@Controller()</Code> class-a metadata qoşur.
            Class-dakı decorator həm də compiler-ə onun parametr tiplərini yazdıran şeydir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Class-lar sağ qalır">
            class real JavaScript dəyəridir, ona görə <Code>Db</Code> <Code>Db</Code> kimi saxlanılır və axtarıla bilir.
            Abstract class da işləyir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Interface-lər Object olur">
            interface-in, type alias-ın və ya union-un runtime dəyəri yoxdur, ona görə compiler <Code>Object</Code>{' '}
            yazır. <Code>Object</Code> altında heç nə qeydiyyatda deyil.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Token tipi üstələyir">
            <Code>@Inject(token)</Code> injector-a bu parametr üçün həmin token-i axtarmağı deyir. Onu provider ilə cütlə:{' '}
            <Code>{'{ provide: token, useValue | useFactory | useClass }'}</Code>.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Class-ları inject et, dəyişdirə biləcəyin interface istəyəndə isə abstract class-ları. İkisi də runtime dəyəridir və öz token-i kimi işləyir.',
            'Class-ı olmayan hər şey üçün (config object-lər, third-party client, dəyər) token işlət: provider-in yanında export olunan Symbol və ya string sabiti.',
            'Token-i, onun tipini və provider-ini bir faylda saxla. Compiler token altında qeydiyyatdan keçən dəyərin yazdığın tipə uyğun olub-olmadığını heç vaxt yoxlamır.',
            'Inject etdiyin class üçün heç vaxt import type işlətmə: o silinir və metadata Object deyir. Import cycle class-ı undefined qoyanda da eyni şey olur.',
            'emitDecoratorMetadata açıq build et (Nest-in CLI-ı və tsconfig bunu edir). Onsuz tipləri silən alətlər, məsələn adi esbuild və ya decorator ayarları olmayan swc, hər injection-ın fail olduğu kod yaradır.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Error interface-i adlandıra bilmir">
            İtkin tip class olanda error onu adlandırır. Interface olanda isə <Code>(Db, ?)</Code> və{' '}
            <Code>the argument at index [1]</Code> deyir: hansı olduğunu tapmaq üçün constructor parametrlərini say.
          </Trap>
          <Trap title="Primitive-lər işləyirmiş kimi görünür">
            <Code>constructor(name: string)</Code> <Code>String</Code> saxlayır. Onun altında heç nə qeydiyyatda deyil,
            ona görə eyni cür fail olur. String və number-lərə həmişə <Code>@Inject(token)</Code> lazımdır.
          </Trap>
          <Trap title="String token-dəki yazı səhvi startup error-udur">
            <Code>@Inject('Mailer')</Code> və <Code>provide: 'MAILER'</Code> fərqli token-lərdir. Sabit (və ya Symbol)
            export et və hər iki yerdə onu işlət ki, yazı səhvi əvəzinə compile error olsun.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə real NestJS 12 ilə işləyir, type-check olunur və Nest-in CLI-ı kimi decorator metadata ilə compile
            olunur. <Code>Reflect.getMetadata</Code> injector-un oxuduğu eyni array-i oxuyur. <Code>logger: false</Code>{' '}
            Nest-in startup log-unu gizlədir, <Code>abortOnError: false</Code> isə nümunəyə startup error-unun ilk
            sətrini çap etməyə imkan verir. Quiz-lər Nest import-larını və <Code>opts</Code> object-ini buraxır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.ts"
            question="Bu pull request-i approve edərdinmi? Mailer interface idi, indi token-siz inject olunan abstract class-dır. Nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Bəli. Abstract class runtime-da real dəyərdir, ona görə design:paramtypes-də saxlanılır və token kimi işləyir. Provider onu useClass ilə SmtpMailer-ə bağlayır. Əks halda interface kimi yazacağın şeyi inject etməyin adi yolu budur."
          />
          <Quiz
            filename="predict.ts"
            question="Compiler bu dörd parametr üçün nə saxlayır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Hər parametr runtime constructor-u kimi saxlanılır: string String, number Number, Db class-ı Db, istənilən array tipi isə Array kimi. Db[]-dəki element tipi itir, ona görə Nest yalnız bundan Db siyahısı inject edə bilməzdi."
          />
          <Quiz
            filename="predict.ts"
            question="Provider qeydiyyatdadır və @Inject da var. Startup-da nə olur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Token-lər fərqlidir: 'Mailer' axtarılır, 'MAILER' qeydiyyatdadır. String-lər dəqiq müqayisə olunur, ona görə heç nə tapılmır. Bir sabit export et və hər iki yerdə onu işlət."
          />
        </div>
      </Section>
    </Article>
  )
}
