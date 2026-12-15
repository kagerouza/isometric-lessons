import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Testing modules". Technical terms (testing module, provider, injector, token, override, fake,
 * mock, lifecycle hook…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Prosesdən çıxan iki dependency',
    caption:
      'Checkout constructor-u ilə Payments və Mailer alır. Production-da hər ikisi network-ə müraciət edir; burada REAL çap edirlər ki, real olana nə vaxt çatıldığını görəsən.',
  },
  {
    title: 'Yalnız test üçün module',
    caption:
      'Test.createTestingModule @Module ilə eyni metadata-nı qəbul edir. O hər üç provider-i siyahıya alır, beləcə injector Checkout-u tam tətbiqdəki kimi qura bilir.',
  },
  {
    title: 'Bir provider-i override et',
    caption:
      'overrideProvider(Payments).useValue(fakePay) deyir: harada Payments istənilsə, əvəzinə bu object-i ver. Checkout-un kodu dəyişmir; yalnız injector-un ona verdiyi dəyişir.',
  },
  {
    title: 'compile() graph-ı qurur',
    caption:
      'compile() graph-ı NestFactory kimi həll edir. Checkout Payments üçün fakePay alır, heç kimin override etmədiyi Mailer üçün isə real class-ı.',
  },
  {
    title: 'Fake cavab verir',
    caption: 'buy(500) fake-də charge çağırır. O ch_fake qaytarır və heç nə çap etmir: pul hərəkət etmədi.',
  },
  {
    title: 'Unudulan realdır',
    caption:
      'Sonra Mailer.send işləyir və bu real class-dır: REAL mail to ana. Bir dependency-ni unudan test yenə real şeyi çağırır, səssizcə, hər run-da.',
  },
  {
    title: 'Yenə də yaşıl',
    caption:
      'Assertion yalnız qaytarılan dəyəri yoxlayır, ona görə test keçir. Keçən testdə email-in getdiyini sənə heç nə demir. Prosesdən çıxan hər provider-i override et.',
  },
  {
    title: 'Buraxılmış provider',
    caption: 'İkinci test yalnız Checkout və Payments-i siyahıya alır. Mailer nə providers-dədir, nə də import olunmuş module-da.',
  },
  {
    title: 'compile() imtina edir',
    caption:
      'compile() heç bir test kodu işləməzdən əvvəl fail olur: Checkout-un dependency-lərini həll edə bilmir və ? index 1-i, Mailer-i göstərir. Olmayan provider yüksək səsli error-dur; override etməyi unutduğun provider isə səssizdir.',
  },
]

export const legend = ['indi qurulur və ya çağırılır', 'siyahıdadır, sakit', 'əvəz olunub, keçib', 'real şeyə çatılıb və ya yoxdur', 'işlədilmir']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Code>@nestjs/testing</Code> sənə <Term>testing module</Term> verir: tətbiqinin işlətdiyi eyni injector,
          seçdiyin metadata-dan qurulmuş. <Code>Test.createTestingModule</Code> <Code>@Module</Code>-un qəbul etdiyini
          qəbul edir; <Code>overrideProvider(token)</Code> token-in nəyə həll olunduğunu dəyişir; <Code>compile()</Code>{' '}
          graph-ı qurur. Class-ların dəyişmir. Yalnız injector-un onlara verdiyi dəyişir, override etmədiyin hər token
          üçün isə o real class-ı verir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Token üzrə override et">
            <Code>overrideProvider(Payments).useValue(fake)</Code> həmin token altında qeydiyyatda olanı onu inject edən
            hər class üçün əvəz edir. <Code>useClass</Code> və <Code>useFactory</Code> da işləyir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Override olunmayıbsa, realdır">
            unutduğun dependency real class-ından qurulur. O network-ə müraciət edirsə, test də edir və yenə keçir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="compile() graph-ı yoxlayır">
            tamamilə olmayan provider <Code>compile()</Code>-da fail olur, tətbiqin startup-da göstərəcəyi eyni “can’t
            resolve dependencies” error-u ilə.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Hook-lara init lazımdır">
            <Code>compile()</Code> instance-ları qurur, amma heç bir lifecycle hook işlətmir. <Code>init()</Code> (və ya{' '}
            <Code>createNestApplication().init()</Code>) onları işlədir, <Code>close()</Code> isə shutdown hook-larını.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Prosesdən çıxan hər provider-i override et (payment, mail, HTTP client-lər, queue-lar), hətta bu testin baxmadıqlarını da.',
            'Class-ın həqiqətən inject etdiyi token-i override et. { provide: \'PAY\' } kimi qeydiyyata alınmış provider class ilə yox, overrideProvider(\'PAY\') ilə override olunur.',
            'Böyük graph-lar üçün builder-də useMocker(() => …) üstün tut: o siyahıya almadığın hər dependency üçün fake verir, beləcə təsadüfən heç nə real qurulmur.',
            'Test olunan kod onModuleInit-ə arxalanırsa init() çağır, teardown-da isə close() çağır ki, orada açılan connection-lar buraxılsın.',
            'Sadə class-ları new Checkout(fakePay, fakeMail) ilə unit-test et; wiring-in özünü (token-lər, scope-lar, guard-lar) test edəndə testing module-a müraciət et.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Keçən və mail göndərən test">
            Assertion qaytarılan dəyəri yoxlayır, ona görə real dependency işləyəndə heç nə fail olmur. Testlərdə real
            client-ləri əlçatmaz et (credential yoxdur, rədd edən base URL), beləcə buraxılmış override error kimi üzə
            çıxır. Testing kursunun{' '}
            <LessonLink course="testing" slug="tests-that-cannot-fail">tests that cannot fail</LessonLink> dərsi bu cür
            yaşılı izah edir.
          </Trap>
          <Trap title="useValue object-i saxlayır">
            Injector ötürdüyün object-in özünü verir, kopyasını yox. Onu sonra dəyişmək hər consumer-in gördüyünü dəyişir,
            bir fake-i testlər arasında paylaşmaq isə state-i birindən digərinə sızdırır. Fake-ləri hər testin içində qur.
          </Trap>
          <Trap title="Override-lar yalnız bu module-a toxunur">
            <Code>overrideProvider</Code> qurduğun testing module-a, import etdiyi module-lar daxil, tətbiq olunur. İkinci{' '}
            <Code>createTestingModule</Code> yenidən real provider-lərdən başlayır.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə real NestJS 12 və <Code>@nestjs/testing</Code> ilə işləyir. Payments və Mailer network client-lərini
            təmsil edir və heç nə çağırmaq əvəzinə <Code>REAL …</Code> çap edir. Testlər test runner yox, console sətirləri
            olan sadə <Code>node:assert</Code> çağırışlarıdır ki, hər birinin nə etdiyini görəsən; layihədə onlar Jest və
            ya Vitest altında <Code>it()</Code> blokları içində olur. Quiz-lər ümumi import-ları və <Code>opts</Code>-u
            buraxır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.ts"
            question="Bu testi approve edərdinmi? O Stripe-a toxunmadan checkout etdiyini iddia edir. Nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Checkout 'PAY' token-ini inject edir, override isə burada qeydiyyatda olan token olmayan Payments class-ını hədəfləyir. Heç nə əvəz olunmur, ona görə real charge işləyir. Əvəzinə 'PAY'-i override et."
          />
          <Quiz
            filename="predict.ts"
            question="Testing module-da lifecycle hook-ları olan provider. Onlar nə vaxt işləyir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="compile() yalnız instance-ı qurur. onModuleInit init()-də, onModuleDestroy isə close()-da işləyir."
          />
          <Quiz
            filename="predict.ts"
            question="Fake-in method-u compile()-dan sonra dəyişdirilir. İkinci çağırış nə çap edir və get(Clock) fake-dirmi?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="useValue object-in özünü qeydiyyata alır, ona görə Greeter fake-ə reference saxlayır. fake.now-u yenidən təyin etmək növbəti çağırışı dəyişir və get(Clock) həmin object-i qaytarır."
          />
        </div>
      </Section>
    </Article>
  )
}
