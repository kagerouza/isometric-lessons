import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Reviewing a test suite". Technical terms (test suite, PR, promise, await, mock, double,
 * happy path, coverage, snapshot, skip…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Review üçün yaşıl PR',
    caption:
      'AI buy()-ı və dörd test yazıb, dördü də keçir. buy()-da üç bug var: qty-ni nəzərə almır, hər sifarişi ödənmiş sayır və total-ı string kimi qaytarır. Test-ləri sübut kimi oxu.',
  },
  {
    title: 'Deşik 1: yoxlamanı heç nə gözləmir',
    caption:
      'buy() heç kimin await etmədiyi promise qaytarır, ona görə test .then işləməzdən əvvəl bitir və keçir. Assertion fail olardı, amma test bitəndən sonra. Yeganə iz run-ın sonundakı error sətridir, ✖ yox.',
  },
  {
    title: 'Deşik 2: kod özünü yoxlayır',
    caption:
      'Gözlənilən dəyər buy()-ın işlətdiyi eyni sum()-dan gəlir. sum() nəyi səhv edirsə, test də onu gözləyir: 5.00 bərabərdir 5.00. Gözlənilən dəyərlər tələbdən gəlməlidir: 2 × 5 = 10.',
  },
  {
    title: 'Deşik 3: heç vaxt fail olmayan ödəniş',
    caption:
      'Fake ödəniş həmişə ok cavab verir, ona görə “marks the order paid” yalnız keçə bilər. buy() cavabı nəzərə almır və paid: true qoyur; bu double bunu heç vaxt göstərməyəcək.',
  },
  {
    title: 'Deşik 4: boş bərabərlik',
    caption:
      "assert.equal == ilə müqayisə edir və '5.00' == 5 true-dur. Test-in adı “total is a number”-dır və string ilə keçir, bu da səhv məbləği gizlədir.",
  },
  {
    title: 'Deşik 5: yalnız happy path',
    caption:
      'Hər test eyni cart-ı işləyən kartla alır. Rədd olunan kart yoxdur, boş cart yoxdur. Suite yaşıldır və səhv gedə biləcək heç nə barədə soruşmayıb.',
  },
  {
    title: 'Await et və hesabladığın rəqəmi gözlə',
    caption:
      "Review olunmuş test buy()-ı await edir və 2 × 5-dən əllə hesablanmış 10 gözləyir. Fail olur: expected 10, got '5.00'. qty bug-ı da, string bug-ı da bir sətirdə.",
  },
  {
    title: 'Yox deyə bilən double',
    caption:
      'Rədd edən fake ödənişlə sifariş ödənmiş olmamalıdır. Ödənmişdir: expected false, got true. Double real şeyin verdiyi cavabları verə bilməlidir.',
  },
  {
    title: 'Nəyin səhv getməli olduğunu soruş',
    caption:
      'Boş cart rədd edilməlidir. buy() 0 çıxır və qayıdır: Missing expected rejection. Üç failure, hamısı bir az əvvəl yaşıl olan eyni koddan.',
  },
  {
    title: 'Error sətri yeganə ipucu idi',
    caption:
      'Run Node-un await olunmamış test barədə error-u ilə bitir. Test-in özü ✔ qalır; node --test test-i yox, faylı fail sayır və exit 1 ilə bitir. Yalnız pass sayını yox, bu sətri də oxu.',
  },
]

export const legend = [
  'indi işləyir',
  'dayanıqda olan kod / double',
  'düzünü deyən yoxlama (bug-ı tutan ✖)',
  'bug / kodun qazanmadığı pass',
  'heç işləməyib, heç soruşulmayıb',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Kodla birlikdə, tələsən insan və ya model tərəfindən yazılan suite adətən ilk run-da keçir. Yaşıl yalnız
          test-lərin kodla razılaşdığını deyir. <Term>Test suite-i review etmək</Term> hər test üçün onu fail etmək üçün
          nə lazım olduğunu və bunun səni maraqlandıran bug olub-olmadığını soruşmaq deməkdir. Deşiklərin çoxu beş
          növdən biridir və hər birinin diff-də edə biləcəyin yoxlaması var.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Await olunmayıb">
            test-in gözləmədiyi <Code>.then</Code>-də və ya callback-də assertion. <Code>await</Code>-siz async çağırışa
            və runner-in test bitəndən sonrakı asynchronous activity barədə <Code>ℹ Error</Code> sətrinə bax (bax:{' '}
            <LessonLink course="testing" slug="tests-that-cannot-fail">
              fail ola bilməyən test-lər
            </LessonLink>
            ).
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Gözlənilən dəyər koddan">
            <Code>expected = sum(cart)</Code> <Code>sum</Code>-dakı istənilən bug ilə razılaşır. Gözlənilən dəyərlər
            tələbdən hesablanmış literal-lardır.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Yox deyə bilməyən double">
            həmişə uğur qazanan və ya kodun gözlədiyini dəqiq qaytaran fake. Double-ın real şeyin pis cavablarını verə
            bildiyini yoxla (bax:{' '}
            <LessonLink course="testing" slug="mocks-that-lie">
              yalan deyən mock-lar
            </LessonLink>
            ).
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Boş müqayisə">
            <Code>assert.equal</Code>, <Code>deepEqual</Code>, <Code>toBeTruthy</Code>, nə çıxdısa onun snapshot-u:
            səhv tipləri və səhv dəyərləri qəbul edirlər.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Yalnız happy path">
            funksiya başına bir düzgün input, rədd yoxdur, xəta yoxdur (bax:{' '}
            <LessonLink course="testing" slug="failure-paths">
              failure path-ləri test etmək
            </LessonLink>
            ).
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Suite-i approve etməzdən əvvəl kodu qəsdən sındır (şərti çevir, sətri sil) və test-in qırmızı olduğunu yoxla.',
            'Test-dəki hər async çağırış await olunub və runner test-lərin altında heç bir warning və ya error çap etmir.',
            'Gözlənilən dəyərlər yazılıb, heç vaxt test olunan kodla hesablanmayıb.',
            'Hər double fail ola bilir: rədd, timeout, boş, səhv forma.',
            'Strict assertion-lar işlət: strictEqual, deepStrictEqual, pattern ilə rejects.',
            'Çatışmayana bax: rədd-lər, xətalar, boş input, skip olunmuş test-lər, boş ola biləcək nəticələr üzərində dövrlər.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Coverage 100% deyir">
            Təqdim olunan suite-də buy()-ın hər sətri işləyir, ona görə line coverage tamdır. Coverage fail ola biləcək
            yoxlamaları yox, işləmiş sətirləri sayır (bax:{' '}
            <LessonLink course="testing" slug="coverage-vs-confidence">
              coverage və inam
            </LessonLink>
            ).
          </Trap>
          <Trap title="Mutation testing bunu sənin yerinə edir">
            Stryker kimi alətlər kodu kiçik yollarla dəyişir (&lt;-i çevirir, çağırışı silir, sabit qaytarır) və hansı
            dəyişikliyi heç bir test-in görmədiyini bildirir. Bu avtomatik işləyən “qəsdən sındır” qaydasıdır və yavaşdır,
            ona görə komandalar onu dəyişmiş fayllarda işlədir.
          </Trap>
          <Trap title="Müəllifdən qırmızını göstərməsini istə">
            Fix ilə yazılmış test üçün onun fail olduğu run-ı istə və ya fix-i revert edib özün işlət (bax:{' '}
            <LessonLink course="testing" slug="regression-first">
              əvvəl regression test
            </LessonLink>
            ).
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə Node 26-da node:test ilə işləyir. Hər iki suite bir run-da eyni buy()-a qarşı işləyir, ona görə
            təqdim olunan suite-in error sətri sonda, review olunmuşdan sonra çap olunur. Node 20 eyni sətri Warning
            kimi çap edirdi.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Birinci test-i approve edərdinmi? refund()-ın fake vasitəsilə bir email göndərdiyini yoxlayır. Nə çap olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Çağırışları saymaq email getdiyini sübut edir, kimə getdiyini yox. refund() müştəriyə yox, admin-ə yazır və bunu yalnız argument-ləri yoxlayan ikinci test görür."
          />
          <Quiz
            filename="predict.js"
            question="PR deyir: “İndi bütün test-lər keçir.” Runner nə çap edir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="fail 0, çünki fail olan test skip olunub: slug() vergülü və nida işarəsini saxlayır. “Test-ləri düzəldən” PR-dakı skip söndürülmüş test-dir. Diff-də skip, todo, only və comment-ə alınmış test-lərə bax."
          />
          <Quiz
            filename="predict.js"
            question="search() yalnız aktiv user-ləri qaytarmalıdır. Nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Bug 'ana' üçün heç bir user qaytarmır, boş array üzərində dövr isə heç bir assertion işlətmir, ona görə birinci test keçir. Hər elementi yoxlamazdan əvvəl nəticənin uzunluğunu və ya dəqiq tərkibini assert et."
          />
        </div>
      </Section>
    </Article>
  )
}
