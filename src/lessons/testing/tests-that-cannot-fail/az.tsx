import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Tests that can't fail". Technical terms (test, assertion, runner, promise, await, callback,
 * suite, mock, refactor, warning…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Sınıq kod, üç test',
    caption:
      'total() TEN kodu üçün 10% endirim etməli və boş cart-da xəta atmalıdır. Heç birini etmir. Məhz bu iki hal üçün üç test yazılıb.',
  },
  {
    title: 'Test 1 promise başladır',
    caption:
      'Birinci test total()-u çağırır və then() bağlayır. İçindəki assertion promise bitəndə, sonra işləmək üçün növbəyə qoyulur. Test funksiyasının özü dərhal qayıdır.',
  },
  {
    title: 'Yoxlamadan əvvəl yaşıl',
    caption:
      'Test promise qaytarmadı, ona görə runner-in gözləyəcəyi heç nə yoxdur. Hələ heç bir assertion fail olmayıb, deməli pass yazılır. Yoxlama heç işləməyib də.',
  },
  {
    title: 'Assertion gec fail olur',
    caption:
      'İndi promise bitir və assertion işləyir: 50 45 deyil. Test artıq bitib, ona görə daha fail ola bilməz: Node xətanı hər şeydən sonra çap edir, test isə ✔ qalır.',
  },
  {
    title: 'Test 2 xəta gözləyir',
    caption:
      'İkinci test try içində total([])-i await edir və xəta gözləyir. Xəta yoxdur: boş cart sadəcə 0 cəmlənir və try bloku normal bitir.',
  },
  {
    title: 'catch heç işləmir',
    caption:
      'Heç nə atılmadı, ona görə bu test-in yeganə assertion-u olan catch bloku atlanır. İşləyən assertion-u olmayan test keçir. Yenə yaşıl.',
  },
  {
    title: 'Test 3 kodun özündən soruşur',
    caption:
      'Üçüncü test gözlənilən dəyəri sum() ilə hesablayır, total()-un işlətdiyi eyni düsturla. Düstur səhvdirsə, gözlənilən dəyər də eyni cür səhvdir.',
  },
  {
    title: 'Üç yaşıl test, iki bug',
    caption:
      '50 50-yə bərabərdir, keçir. Suite hər iki halı səhv edən kodda üç pass bildirir. total() nə qaytarsaydı, hər test yenə keçərdi.',
  },
  {
    title: 'Await et',
    caption:
      'Düzəldilmiş test 1 assert etməzdən əvvəl total()-u await edir. Test assertion işləməyincə bitmir, ona görə xəta düz yerinə düşür: expected 45, got 50.',
  },
  {
    title: 'Rejection-u assert et',
    caption:
      'assert.rejects promise reject əvəzinə resolve olanda fail olur. Yoxlamanı səssizcə atlaya biləcək budaq qalmayıb: total([]) 0 qaytardı, test fail olur.',
  },
  {
    title: 'Cavabı əllə yaz',
    caption:
      '45 gözlə, kodla yox, əllə hesablanmış. İndi üç test iki bug-a görə fail olur. İstənilən test-ə güvənməzdən əvvəl kodu sındır və onun fail olduğunu gör.',
  },
]

export const legend = [
  'indi işləyir',
  'növbədə / gözləyir',
  'işləyib bug-ı tutan yoxlama',
  'bug / kodun qazanmadığı pass',
  'heç işləməyib / hələ işləməyib',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Test runner test funksiyası heç bir assertion fail olmadan bitəndə pass yazır. Assertion-un işlədiyini yoxlamır.
          Deməli test yoxlaması keçəndə də keçir, yoxlama heç baş tutmayanda da. <Term>Fail ola bilməyən test</Term>{' '}
          assertion-u atlanan, gec işləyən və ya kodu özü ilə müqayisə edən test-dir. Kod nə edirsə etsin, yaşıl qalır.
          AI-ın yazdığı suite-lər belələri ilə doludur, çünki onlar real test-lərə tam oxşayır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Gec işləyir">
            test-in <Code>await</Code> etmədiyi və ya qaytarmadığı <Code>then()</Code>, <Code>setTimeout</Code>, event
            handler və ya async <Code>forEach</Code> callback-indəki assertion. Runner pass-ı artıq yazıb.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Heç işləmir">
            <Code>catch</Code>, <Code>if</Code> və ya kodun heç çağırmadığı callback içindəki assertion. Kod məhz test-in
            tutmalı olduğu şəkildə səhv olanda atlanan da elə həmin budaqdır.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Kodu özü ilə yoxlayır">
            test olunan kodla, onun paylaşdığı helper ilə və ya bugünkü output-un snapshot-u ilə hesablanan gözlənilən
            dəyər. Kod səhvdirsə, gözlənilən dəyər də səhvdir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Düzəliş">
            hər şeyi <Code>await</Code> et, xətalar üçün <Code>assert.rejects</Code> / <Code>assert.throws</Code> işlət,
            gözlənilən dəyərləri literal kimi yaz və hər test-ə güvənməzdən əvvəl onu bir dəfə fail etdir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Yeni test-i əvvəlcə fail etdir: kodu (və ya gözlənilən dəyəri) sındır və qırmızı olduğunu gör. Heç vaxt fail olduğunu görmədiyin test heç nə sübut etmir.',
            'Test-dəki hər promise-i await et və ya qaytar. Assertion-u heç vaxt then(), forEach(async …), setTimeout və ya test-in gözləmədiyi event handler içinə qoyma.',
            'Xətaları try/catch ilə yox, assert.rejects və ya assert.throws ilə test et ki, olmayan xəta test-i fail etsin.',
            'Gözlənilən dəyərləri əllə hesablanmış literal kimi yaz. Onları heç vaxt test olunan kodla hesablama.',
            'strictEqual və deepStrictEqual işlət. Loose equal 50-ni "50.00"-a bərabər sayır.',
            'Runner-in diagnostic-lərini oxu: “generated asynchronous activity after the test ended” test ✔ göstərsə də bir assertion-un sayılmadığını bildirir.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="expect.assertions boşuna yoxdur">
            Jest və Vitest assertion-ları saya bilir: <Code>expect.assertions(1)</Code> heç bir assertion işləməyən
            test-i fail edir. node:test-də Node 22.2-dən <Code>t.plan(n)</Code> var. O olmasa, cavab assert.rejects və
            test-in bir dəfə fail olduğunu görməkdir.
          </Trap>
          <Trap title="Lint unudulmuş await-i tuta bilər">
            <Code>@typescript-eslint/no-floating-promises</Code> heç kimin await etmədiyi promise-i göstərir,{' '}
            <Code>jest/valid-expect</Code> ailəsi isə await olunmamış <Code>expect(…).rejects</Code>-i. Test fayllarında
            onları aç.
          </Trap>
          <Trap title="Yaşıl CI review deyil">
            Bütün test-ləri ilk dəfədən keçən suite heç vaxt fail ola bildiyini göstərməyib. Pull request-ə review
            edəndə onun yeni test-lərinin köhnə kodda fail olduğunu yoxla.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə Node 26-da daxili runner ilə (<Code>node:test</Code>, <Code>node:assert</Code>) və vaxtsız ✔ / ✖
            sətirləri çap edən kiçik reporter ilə işləyir. <Code>ℹ Error</Code> sətri Node-un özünündür, ilk cümləsinə
            qədər qısaldılıb; davamı deyir ki, xəta “would have caused the test to fail, but instead triggered an
            unhandledRejection event”. Node 20 eyni sətri Warning kimi çap edirdi. Hər halda o, test-lərdən sonra,
            asanlıqla gözdən qaçan diagnostic kimi gəlir, test isə keçmiş sayılır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu test-i approve edərdinmi? FREE etibarlı kod deyil. Runner nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. forEach async callback-inin qaytardığı promise-lərə məhəl qoymur, ona görə test heç bir yoxlama işləmədən bitir və keçir. FREE sonda fail olur: Node onu test-lərin altında error kimi çap edir, amma test keçmiş sayılır. node --test ilə run exit code 1 ilə bitir, test-in özü isə ✔ göstərir. await ilə for…of və ya await Promise.all(codes.map(…)) işlət."
          />
          <Quiz
            filename="predict.js"
            question="total() cəmi iki onluq rəqəmli string kimi qaytarır. Hansı test-lər keçir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="assert.equal == işlədir, '50.00' == 50 isə true-dur, ona görə birinci test səhv tipli dəyərdə keçir. strictEqual bunu tutur, shipping test-i də: string-ə 5 əlavə etmək onu birləşdirir, '50.005'."
          />
          <Quiz
            filename="predict.js"
            question="Bu versiya çağırışdan sonra assert.fail əlavə edir. total([]) yenə 0 qaytarır. Nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Fail olur, bu düzdür, amma çaşdırıcı səbəbə görə: assert.fail try içində xəta atır, catch test-in öz xətasını tutur və mesajın /empty/-ə uyğun gəlmədiyini bildirir. assert.rejects nəyin səhv olduğunu birbaşa deyir: Missing expected rejection."
          />
        </div>
      </Section>
    </Article>
  )
}
