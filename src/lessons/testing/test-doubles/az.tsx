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
 * Azerbaijani copy for "Test doubles". Technical terms (stub, spy, fake, mock, double, test, refactor, scenario…)
 * stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Yoxlamadan əvvəl mail',
    caption:
      'signup() welcome mail-ı əvvəl göndərir, email-i sonra yoxlayır. Tutulmuş email ilə qeydiyyatdan keçən kəs rədd edilir, amma yenə welcome mail alır.',
  },
  {
    title: 'Stub cavab verir',
    caption:
      'Stub kod işləyə bilsin deyə sabit cavab qaytarır: exists() həmişə true deyir. Mailer heç nə etməyən funksiyadır. Heç biri heç nə yadda saxlamır.',
  },
  {
    title: 'Yalnız qaytarılan dəyəri görür',
    caption:
      'signup() taken qaytarır, test keçir. Mail də getdi, amma stub bunu sənə deyə bilməz: bu test-də heç nə gedən çağırışlara baxmır.',
  },
  {
    title: 'Spy çağırışları yazır',
    caption:
      't.mock.fn() spy yaradır: hər çağırışı və argument-lərini yadda saxlayan funksiya. Test onu signup()-a mailer-in send-i kimi verir.',
  },
  {
    title: 'Spy mail-ı gördü',
    caption:
      'signup()-dan sonra send.mock.callCount() 1-dir. Test tutulmuş email üçün 0 gözləyirdi, fail olur: bug gedən çağırışdır və onu yalnız spy və ya mock görə bilər.',
  },
  {
    title: 'Fake işləyir',
    caption:
      'Fake kiçik işlək versiyadır: user-lər table-ı üçün Set, göndərilən mail-lar üçün array. Real şey kimi davranır, ona görə test bütöv scenario işlədə bilir.',
  },
  {
    title: 'İki qeydiyyat, iki mail',
    caption:
      'Ana iki dəfə qeydiyyatdan keçir. İkincisi rədd edilir, amma sent-də ana@x iki dəfədir. Test signup()-un ora necə çatdığını yox, nəticəni yoxlayır və bug-ı tutur.',
  },
  {
    title: 'Suala uyğun double seç',
    caption:
      'Koda input vermək üçün stub, onun etdiyi çağırışı yoxlamaq üçün spy, scenario işlətmək üçün fake, gözlənilən çağırışlar əsas məsələ olanda mock. Yalnız test-də işlədə bilmədiyini əvəz et.',
  },
]

export const legend = [
  'indi işləyir',
  'yerini tutan double',
  'həqiqəti deyən yoxlama',
  'bug / kodun qazanmadığı pass',
  'heç yoxlanmayıb / hələ işləməyib',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Test double</Term> test-də real dependency-nin yerini tutan istənilən şeydir. Növləri test-ə nəyi
          görməyə imkan verdiklərinə görə fərqlənir. Bəziləri koda yalnız input verir. Digərləri kodun göndərdiyini
          yazır və ya real şeyin kiçik işlək surəti kimi davranır. Axtardığın bug-ı görə bilən növü seç. Neçə test onu
          işlətsə də, stub kodun etməməli olduğu çağırışı görə bilməz.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Stub">
            kod işləyə bilsin deyə hazır cavablar qaytarır: <Code>exists: async () =&gt; true</Code>. Heç nə yazmır, ona
            görə test yalnız qaytarılan dəyəri yoxlaya bilər.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Spy">
            çağırışlarını yazan funksiya: <Code>t.mock.fn()</Code>, sonra <Code>fn.mock.calls</Code> və{' '}
            <Code>callCount()</Code>. Effekt çağırışın özü olanda işlət: göndərilən mail, emit olunan event.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Fake">
            qısa yolu olan işlək implementation: table əvəzinə <Code>Set</Code> və ya <Code>Map</Code>. Test-lər ora
            aparan çağırışları yox, nəticələri yoxlayır (nə saxlanıldı, nə göndərildi).
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Mock">
            gözləntiləri olan double: hansı çağırışların gəlməli olduğunu bilir, əks halda fail olur. Jest və Vitest hər
            double-a mock deyir; node:test-də <Code>mock.fn</Code> assert etdiyin spy-dır.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Over-mocking">
            hər şeyi, öz pure funksiyaların da daxil, əvəz etmək, ta ki test yalnız kodun mock-larını müəyyən
            ardıcıllıqla çağırdığını yoxlasın. Hər refactor onu sındırır, heç bir bug isə yox.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Yalnız test-in işlədə bilmədiyini əvəz et: şəbəkə, saat, pul, email. Öz kodunu real işlət.',
            'Input-lar üçün stub, önəmli gedən çağırış üçün spy, scenario üçün fake, mümkün olan yerdə isə real dependency işlət.',
            'Çağırışlardan əvvəl nəticələri assert et. “ana@x-ə bir mail getdi” refactor-dan sağ çıxır; “send exists-dən sonra çağırıldı” çıxmır.',
            'Hər double-ın real şeyə qarşı yoxlaması olmalıdır: contract test və ya onun yerini tutduğu integration test.',
            'Uğursuz yolları da test et: tutulmuş email, keçməyən ödəniş. Çağırışların ardıcıllığı adətən məhz orada önəmlidir.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Fake-in öz bug-ları ola bilər">
            Fake koddur, həm də heç kimin ship etmədiyi kod. Real store-un test-ləri ona qarşı da işləməsə, ondan
            uzaqlaşa bilər: case-insensitive unique index-in yerini tutan case-sensitive Set (quiz 2).
          </Trap>
          <Trap title="Əvəz etdiyini bərpa et">
            <Code>t.mock.fn</Code> və <Code>t.mock.method</Code> test bitəndə bərpa olunur; module-un <Code>mock</Code>
            -u isə <Code>mock.restoreAll()</Code>-a qədər yox. Jest və Vitest-in config-ində <Code>restoreMocks</Code>{' '}
            var. Sinon eyni ideyalara stub, spy və fake deyir.
          </Trap>
          <Trap title="Mock-lar harada səhv gedir">
            Real şeyin heç vaxt qaytarmayacağı shape-də cavab verən double test-i səbəbsiz keçirdir. Bu,{' '}
            <LessonLink course="testing" slug="mocks-that-lie">
              Mocks that lie
            </LessonLink>{' '}
            dərsinin mövzusudur.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə Node 20-də <Code>node:test</Code> və vaxtsız ✔ / ✖ sətirləri çap edən kiçik reporter ilə işləyir. Spy{' '}
            <Code>t.mock.fn</Code>-dir; başqa test library işlədilmir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu test-i bug-lı signup() üçün approve edərdinmi? Runner nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Keçir və keçməlidir, amma bug-ı əhatə etmir. Yeni user üçün mail-ı yoxlamadan əvvəl və ya sonra göndərmək eyni çağırışları verir. Onu yalnız tutulmuş email üçün 0 mail gözləyən ikinci test ilə approve et."
          />
          <Quiz
            filename="predict.js"
            question="Fake lower(email) üzərində unique index-i olan table-ın yerini tutur. Nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Set ana@x və Ana@x-i iki user sayır, ona görə fake iki dəfə created deyir. Real database ikinci save-i rədd edərdi. Səhv olan signup() yox, fake-dir: onu real constraint-ə uyğunlaşdır və repository-nin test-lərini hər ikisinə qarşı işlət."
          />
          <Quiz
            filename="predict.js"
            question="cy opt-in checkbox-u yaranmamışdan əvvəl qeydiyyatdan keçib. Spy hansı adları yazır?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="optIn !== false olmayan dəyəri hə kimi qəbul edir, ona görə cy razılıq vermədən mesaj alır. Spy hər iki çağırışı yazır və test bunu tutur. u.optIn === true yaz."
          />
        </div>
      </Section>
    </Article>
  )
}
