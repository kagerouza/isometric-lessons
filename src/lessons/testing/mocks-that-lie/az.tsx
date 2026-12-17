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
 * Azerbaijani copy for "Mocks that lie". Technical terms (mock, test, column, row, query, schema, contract, spy,
 * driver…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Column oxuyan kod',
    caption:
      'nameOf() r.rows[0].displayName qaytarır. Table-ın column-u display_name-dir, ona görə production-da hər user üçün undefined qaytarır.',
  },
  {
    title: 'Koddan yazılmış mock',
    caption:
      'Test database-i query()-si bir row qaytaran obyektlə əvəz edir. O row-da displayName var, çünki nameOf() displayName istəyir, hansısa table-da olduğu üçün yox.',
  },
  {
    title: 'Yaşıl',
    caption:
      'nameOf() uydurulmuş row-dan displayName oxuyur və Ana alır. Test keçir: kodu kodun öz fərziyyəsinin surəti ilə yoxladı.',
  },
  {
    title: 'Mock-un heç baxmadığı şeylər',
    caption:
      'Mock argument-lərinə məhəl qoymur. SQL, table adı və column adları heç yoxlanmır, ona görə istənilən query, hətta etibarsız olanı da, bu test-dən keçərdi.',
  },
  {
    title: 'Real table',
    caption:
      'İkinci test real PostgreSQL database-ə qoşulur və table-ı production-dakı kimi, display_name column-u ilə yaradır.',
  },
  {
    title: 'Real row-lar, real adlar',
    caption:
      'Real row-un key-i display_name-dir. displayName undefined-dır və test production-un user-ə verəcəyi nəticə ilə fail olur: expected Ana, got undefined.',
  },
  {
    title: 'Düzəlt, mock sınsın',
    caption:
      'nameOf()-u display_name oxuyacaq şəkildə dəyiş və real test keçir. Bu dəfə mock-lu test fail olur, çünki onun row-u köhnə koddan köçürülüb. Koddan yazılmış mock kodla birlikdə yenidən yazılmalıdır.',
  },
]

export const legend = [
  'real şey, indi işləyir',
  'yerini tutan double',
  'həqiqəti deyən yoxlama',
  'bug / yalan / qazanılmamış pass',
  'heç yoxlanmayıb / hələ işləməyib',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Mock kodun danışdığı şeyi test-in idarə etdiyi obyektlə əvəz edir. O, test müəllifinin yazdığını cavab verir,
          müəllif də onu adətən test olunan kodu oxuyaraq yazır. Deməli mock elə qurulub ki, kodun fərziyyələri ilə
          razılaşsın. <Term>Yalan deyən mock</Term> real dependency-nin heç vaxt qaytarmayacağı shape, tip və ya
          davranış qaytarır. Test yaşıldır, çünki kod və onun mock-u eyni səhvi paylaşır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Səhv shape">
            database snake_case qaytardığı yerdə camelCase key-lər, API list qaytardığı yerdə obyekt, kod{' '}
            <Code>rows[0]</Code> götürməli olduğu yerdə row-lar, driver string qaytardığı yerdə number.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Heç baxmadığı şeylər">
            argument-lərinə məhəl qoymayan mock istənilən SQL-i, URL-i, header-i qəbul edir. Kodun göndərdiyi hər şey
            yoxlanmamış qalır.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Köhnəlir">
            real API və ya schema dəyişir, mock isə dəyişmir. Ya da kod düzəlir və köhnə koddan köçürülmüş mock indi
            düzgün kodu fail edir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Düzəliş">
            dependency ilə danışan kodu real şeyə qarşı test et (real database, lokal server) və ya mock-u real şeyin
            tabe olduğu eyni contract ilə yoxla. Mock-u yalnız o layer-dən yuxarıda işlət.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Mock-un data-sını heç vaxt test olunan kodu oxuyaraq yazma. Onu real dependency-dən köçür: real query nəticəsi, yazılmış response, API-ın schema-sı.',
            'Database və ya API ilə danışan layer-i real şeyə qarşı test et. Onu yalnız həmin layer-dən yuxarıdakı kodun test-lərində mock et.',
            'Argument-lərinə məhəl qoymayan mock kodun göndərdiyi heç nəyi yoxlamır. Göndərilən önəmlidirsə, onu assert et və ya real server işlət.',
            'Real şey dəyişəndə mock-lar da onunla dəyişməlidir. Hər test-də yeni object literal əvəzinə hər dependency üçün bir paylaşılan fake saxla.',
            'Bug-ı düzəltmək mock-lu test-i qırmızı edirsə, mock bug-dan köçürülüb.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Contract test-lər double-ları dürüst saxlayır">
            Eyni test dəstini həm real dependency-yə, həm də onun fake-inə qarşı işlət. Real olan dəyişəndə contract
            test-lər fail olur və fake-i yeniləməyi xatırladır. Pact bunu service-lər arasında edir; repository üçün iki
            dəfə işlədilən paylaşılan test faylı da olar.
          </Trap>
          <Trap title="pg bigint-i string kimi qaytarır">
            <Code>count(*)</Code> bigint-dir və <Code>pg</Code> driver onu string kimi qaytarır, çünki bigint JavaScript
            number-ə sığmır. <Code>{'{ count: 3 }'}</Code> qaytaran mock bunu gizlədir. Quiz 1 real dəyəri göstərir.
          </Trap>
          <Trap title="AI-ın yazdığı test-lər əvvəl mock edir">
            Generasiya olunmuş suite-lər çox vaxt hər import-u mock edir, sonra mock-un ona deyiləni qaytardığını assert
            edir. Approve etməzdən əvvəl soruş: column, route və ya field adı səhv olsaydı, hansı test fail olardı?
            Həmçinin bax:{' '}
            <LessonLink course="testing" slug="test-doubles">
              Test doubles
            </LessonLink>
            .
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə Node 26-da <Code>node:test</Code> və təzə PostgreSQL 18 database ilə, vaxtsız ✔ / ✖ sətirləri çap
            edən kiçik reporter vasitəsilə işləyir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Birinci test-i approve edərdinmi? Runner nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. count(*) bigint-dir və pg onu '3' string-i kimi qaytarır. Mock 3 number-ini qaytarır, ona görə mock-lu test keçir, real olan isə strictEqual-da fail olur. Kodu düzəlt (Number(...) və ya count(*)::int) və onu database-ə qarşı test et."
          />
          <Quiz
            filename="predict.js"
            question="welcome() user.mail oxuyur, amma user-lərin email-i var. Hansı test-lər keçir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Spy bir çağırış sayır, ona görə birinci test keçir: o yalnız send-in çağırıldığını yoxlayır. İkincisi argument-ləri oxuyur və undefined tapır. Spy onun çağırışları barədə assert etdiyin qədər yaxşıdır."
          />
          <Quiz
            filename="predict.js"
            question="Birinci test Math.random-u əvəz edir. İkincidə nə baş verir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Module-un mock.method-u test bitəndə bərpa olunmur, ona görə Math.random hələ də 0.99 qaytarır və hər zər 6 gəlir. t.mock.method işlət (test-dən sonra bərpa olunur) və ya afterEach-də mock.restoreAll() çağır."
          />
        </div>
      </Section>
    </Article>
  )
}
