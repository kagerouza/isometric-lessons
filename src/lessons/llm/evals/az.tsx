import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Evals". Technical terms (eval, eval set, prompt, grader, runner, regression, check function,
 * LLM-as-judge, label, ticket, score, pass rate, CI…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Prompt və saxta model',
    caption:
      'Support ticket-ləri üçün classifier. Prompt v1 keyword qaydalarını sıralayır və modeldən order id-ni sitat gətirməyi istəyir. Saxta model qaydaları yuxarıdan aşağı oxuyur və sözü ticket-də olan birincisini işlədir.',
  },
  {
    title: 'Label-li səkkiz ticket',
    caption:
      'Eval set: səkkiz real ticket, hər birində insanın razılaşdığı label. Bu, prompt üçün test suite-dir: kiçik, sabit və hər dəfə eyni cür işə salınır.',
  },
  {
    title: 'Dəqiq label ilə qiymətləndir',
    caption:
      'Runner hər ticket-i prompt-la göndərir və cavabı qiymətləndirir. Label üçün grader dəqiq uyğunluqdur: “charged money for nothing” istənildiyi kimi billing qayıdır.',
  },
  {
    title: 'Sərbəst mətnə check function lazımdır',
    caption:
      'Cavab yüz cür yazıla bilər, ona görə dəqiq uyğunluq faydasızdır. Case 3-ü vacib olanı yoxlayan funksiya qiymətləndirir: cavab #4417 sifarişini çəkməlidir. v1-in cavabı çəkir.',
  },
  {
    title: 'v1 bir case-i buraxır',
    caption:
      '“i want my money back” heç bir qaydaya uyğun gəlmir, ona görə model other deyir. Runner fail-i sadəcə qırmızı xaçla yox, nəyin qayıtdığı ilə birlikdə çap edir.',
  },
  {
    title: 'v1 8-dən 7 alır',
    caption:
      'Qalan ikisi keçir: 7/8. Fail olan ticket həm də istifadəçinin indicə bildirdiyidir. Cazibədar addım o bir ticket-i düzəldib göndərməkdir.',
  },
  {
    title: 'Düzəliş: yuxarıda bir sətir',
    caption:
      'Kimsə prompt-un ən yuxarısına “money” → refund əlavə edir, bildirilən ticket-i əllə yoxlayır və işləyir. Kimsə göndərməzdən əvvəl eval eyni səkkiz case-i v2-yə qarşı işə salır.',
  },
  {
    title: 'v2 keçən case-i sındırır',
    caption:
      '“charged money for nothing” indi charged qaydasından əvvəl money qaydasına düşür və refund qayıdır. Case 2 v1-də keçirdi. Bu regression-dır, istifadəçi tapmamış tapılıb.',
  },
  {
    title: 'Birini düzəltdi, digərini sındırdı',
    caption:
      'Bildirilən ticket indi keçir. Sonra “card charged, wrong money amount” də refund-a gedir. Yeni sətir dediyini dəqiq etdi, içində “money” olan hər ticket-ə.',
  },
  {
    title: 'Score düşdü: göndərmə',
    caption:
      'v2 v1-in 7/8-inə qarşı 6/8 alır, ona görə runner “yox” deyir. Eval set olmasaydı, v2 düzəliş kimi görünərdi: kiminsə yoxladığı yeganə case yaxşılaşdı.',
  },
  {
    title: 'Hər real fail-i saxla',
    caption:
      'Case 6 istifadəçinin bildirişindən gəlib və set-də həmişəlik qalır. Eval-ı hər prompt dəyişikliyində və hər model yenilənməsində işə sal; daha yaxşı v2 səkkizinin hamısından keçməlidir.',
  },
]

export const legend = [
  'diqqətdəki case və ya sətir',
  'sakit duran prompt və cavablar',
  'keçən case',
  'fail olan case / onu sındıran sətir',
  'hələ işə salınmayıb',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Prompt davranışını səhifədən oxuya bilmədiyin koddur. Bir input üçün edilən dəyişiklik hər input-a toxunur, necə
          toxunduğunu isə yalnız onları işə salanda görürsən. <Term>Eval</Term> bunun üçün test suite-dir: sabit real
          input-lar dəsti, hər biri üçün yaxşı cavabın necə görünməsi, pass və ya fail qərarı verən grader, versiyalar
          arasında müqayisə etdiyin score-u çap edən runner. Bu,{' '}
          <LessonLink course="testing" slug="regression-first">regression test</LessonLink>-dəki intizamın eynisidir,
          sadəcə output-u dəyişən koda uyğunlaşdırılıb.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Eval set">
            Razılaşdırılmış cavabları olan real input-lar: adi case-lər, kənar case-lər və istifadəçinin bildirdiyi hər
            fail. Başlamaq üçün kiçik olması normaldır; onlarla case çox şey tutur.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Grader">
            Label-lər və strukturlu sahələr üçün dəqiq uyğunluq. Sərbəst mətn üçün check function (order id-ni çəkir, 80
            sözdən qısadır, düzgün JSON-dur). <Term>LLM-as-judge</Term> yalnız kodun yoxlaya bilmədiyi şey üçün.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Regression">
            Əvvəl keçən, indi fail olan case. Başlıq score-dur, amma oxuduğun nəyin dəyişdiyinin siyahısıdır: v2 bir case-i
            düzəltdi, ikisini sındırdı.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Vərdiş">
            Onu hər prompt dəyişikliyində, hər model yenilənməsində və çağırış ətrafındakı kodun hər dəyişikliyində,
            göndərməzdən əvvəl işə sal, CI kimi.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Prompt-u dəyişməzdən əvvəl fail olan case-i eval set-ə əlavə et, sonra dəyişikliyi et və hamısını işə sal.',
            'Hisslə yox, cari versiya ilə case-case müqayisə et. Aşağı score dəyişikliyi bloklayır.',
            'Bacardığın yerdə kodla qiymətləndir: dəqiq label-lər, parse edilmiş JSON, vacib fakt üçün check function.',
            'Hər real fail-i case kimi saxla. Set təxəyyüldən yox, production-dan böyüməlidir.',
            'Sampling edən modeldə hər case-i bir neçə dəfə işə sal və tək run-lara yox, pass rate-lərə bax.',
            'Model dəyişəndə eval-ları yenidən işə sal, prompt dəyişməsə belə.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Judge-un öz eval-ı lazımdır">
            LLM judge öz meylləri olan başqa bir model çağırışıdır: düzgün cavablar əvəzinə uzun, inamlı və ya nəzakətli
            cavablara üstünlük verə bilər (quiz 2). Onu insanın qiymətləndirdiyi bir neçə onlarla cavabla yoxla, ona
            istinad cavabını və dar sual ver (“cavab 30 gün deyirmi?”), kodun yoxlaya biləcəyi hər şey üçün isə kod
            yoxlamalarını saxla.
          </Trap>
          <Trap title="Fail ola bilməyən eval">
            Həddən artıq normallaşdıran grader-lər, yalnız “#” axtaran check function-lar və ya hər case-i asan olan set
            həmişəlik 100% alır. Səhv olduğunu bildiyin case əlavə et və qırmızıya döndüyünü gör,{' '}
            <LessonLink course="testing" slug="tests-that-cannot-fail">fail ola bilməyən test-lər</LessonLink>-dəki kimi.
          </Trap>
          <Trap title="Set-ə overfitting">
            Bu səkkizi keçənə qədər prompt-u tənzimləmək ona məhz bu səkkizi öyrədə bilər. Tənzimləyərkən baxmadığın bəzi
            case-ləri saxla və yeni real case-lər əlavə etməyə davam et.
          </Trap>
          <Trap title="Console nə göstərir">
            Model simulyasiyadır: prompt-un qaydalarını yuxarıdan aşağı oxuyur və birinci uyğunluğu götürür, ona görə
            yuxarıdakı sətrin təsirini görmək asandır. Real modellər daha az proqnozlaşdırılandır, eval da məhz buna görə
            var. Set, grader və runner real koddur; <Code>@anthropic-ai/sdk</Code> ilə runner hər case üçün{' '}
            <Code>
              client.messages.create(&#123; model: 'claude-opus-5-5', max_tokens: 200, system: prompt, messages: [&#123;
              role: 'user', content: ticket &#125;] &#125;)
            </Code>{' '}
            çağırar və qaytardığı mətni qiymətləndirərdi.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Eyni üç cavab üçün iki grader: dəqiq uyğunluq və normallaşdırılmış uyğunluq. Hər biri nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Billing. böyük hərf və nöqtə ilə düzgün label-dir, ona görə dəqiq uyğunluq onu fail edir, normallaşdırılmış grader isə keçirir. refund hər iki halda səhvdir. Vecinə olmayan formatı normallaşdır və ya structured output istə; amma səhv cavablar keçəcək qədər normallaşdırma."
          />
          <Quiz
            filename="predict.js"
            question="Bu pull request-i approve edərdinmi? O, sərbəst mətnli cavabları LLM judge ilə qiymətləndirir. Qayda 30 gündür. Judge hər cavab haqqında nə deyir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Xeyr. Judge səhv cavabı (365 gün) mehriban səsləndiyi üçün keçirir, düzgün və sadə cavabı isə fail edir. Judge öz fail-ləri olan modeldir: onu insanın qiymətləndirdiyi cavablarla yoxla, ona istinad cavabını ver və “30 gün” kimi faktları bacardığın yerdə kodla yoxla."
          />
          <Quiz
            filename="predict.js"
            question="Model sampling edir və bu ticket-i təxminən 60% hallarda düz tapır. Bir run nə deyir, iyirmi run nə deyir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Bir run təsadüfən keçdi, bu da demək olar heç nə demir. İyirmi run 12 dəfə keçir: saxta modelin qurulduğu təxminən 60%. Sampling edən modeldə hər case-i bir neçə dəfə işə sal və versiyalar arasında pass rate-ləri müqayisə et."
          />
        </div>
      </Section>
    </Article>
  )
}
