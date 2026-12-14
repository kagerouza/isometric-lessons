import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "The tool-calling loop". Technical terms (tool, tool_use, tool_result, stop_reason, end_turn,
 * is_error, history, loop, request, API, token, schema…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Sual və tool-ların siyahısı',
    caption:
      'History bir user mesajı ilə başlayır. Real request hər tool-u adı, təsviri və input schema-sı ilə sadalayır. Model bu siyahını görür, sənin funksiyalarını yox.',
  },
  {
    title: 'Model istəyir, işlətmir',
    caption:
      'Cavabda stop_reason "tool_use"-dur və bir tool_use bloku var: ad, id və input { id: 42 }. Hələ heç nə işləməyib. Bu, sənin koduna ünvanlanmış xahişdir.',
  },
  {
    title: 'Tool-u sənin kodun işlədir',
    caption:
      'call adı tools map-ində tapır və modelin input-u ilə işlədir. Nəyin işləyəcəyinə sənin kodun qərar verir, sənin icazələrinlə, sənin server-ində.',
  },
  {
    title: 'Hər iki yarını geri göndər',
    caption:
      'Assistant turn-ü gəldiyi kimi əlavə et, sonra tool_use_id-si tool_use id-sinə uyğun gələn tool_result ilə user mesajı. API stateless-dir: modelin biləcəyi hər şey bu history-dir.',
  },
  {
    title: 'İkinci raund',
    caption:
      'Növbəti çağırış hər üç mesajı yenidən göndərir. Model sifarişi görür və get_shipping istəyir. stop_reason "tool_use" olduqca loop davam edir.',
  },
  {
    title: 'end_turn loop-u bitirir',
    caption:
      'Hər iki nəticə history-də olanda model mətnlə cavab verir, stop_reason "end_turn" olur və run qayıdır. Bir user sualı modelə üç çağırış apardı.',
  },
  {
    title: 'History-ni unut',
    caption:
      'İkinci run tool-u işlədir, amma raundu heç vaxt əlavə etmir. Hər çağırış eyni tək mesajı göndərir, ona görə model get_order-i yenə, yenə istəyir. Bu çağırışların hər biri pulludur.',
  },
  {
    title: 'Turn limiti onu saxlayır',
    caption:
      'maxTurns qoruyucudur. 3 turn-dən sonra loop sonsuz fırlanmaq əvəzinə dayanır və bunu deyir. Real agent-lər onu daha yüksək, təxminən 10–50 qoyur və hər tapşırığa token və ya qiymət limiti də qoyur.',
  },
  {
    title: 'Tool throw edir',
    caption:
      'Üçüncü run-da get_shipping throw edir. call onu tutur və mesajı is_error: true ilə tool_result kimi qaytarır. Bütün request 500 ilə yıxılmaq əvəzinə loop davam edir.',
  },
  {
    title: 'Model bunun ətrafından keçir',
    caption:
      'Model xətanı hər hansı nəticə kimi oxuyur və əlində olanla cavab verir. Real model başqa input ilə yenidən cəhd edə və ya istifadəçiyə tarixin bilinmədiyini deyə bilər. Hər halda loop-un ayaqda qaldı.',
  },
]

export const legend = [
  'diqqətdəki çağırış və ya tool',
  'saxlanan və yenidən göndərilən history',
  'geri gələn nəticə və ya cavab',
  'təkrarlanan çağırış və ya tool xətası',
  'boşda',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Model yalnız mətn yarada bilir. Ona tool-lar verəndə “tool çağırmaq” o deməkdir ki, model bir{' '}
          <Term>tool_use</Term> bloku yazır, ad və bir az JSON input, və <Code>stop_reason: 'tool_use'</Code> ilə dayanır.
          Sənin kodun bu bloku oxuyur, funksiyanı işlədir və nəticəni növbəti user mesajında <Term>tool_result</Term> kimi
          geri göndərir. Sonra modeli bütün history ilə yenidən çağırırsan. Bu, <Term>tool loop</Term>-dur: çağır,
          istədiyini işlət, əlavə et, yenidən çağır, ta ki <Code>stop_reason</Code> başqa bir şey olana qədər.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Model istəyir, sən işlədirsən">
            tool_use bloku xahişdir. Sənin kodun adı tapıb öz icazələrinlə işlədənə qədər heç nə baş vermir. Validation,
            limitlər və log-lar məhz ora yazılır.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Yaddaş history-dir">
            API stateless-dir. Hər raundda assistant turn-ü gəldiyi kimi əlavə edirsən, sonra hər tool_use üçün bir
            tool_result olan user mesajı, <Code>tool_use_id</Code> ilə uyğunlaşdırılmış, və hamısını yenidən göndərirsən.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="end_turn loop-u bitirir">
            Loop <Code>stop_reason</Code> <Code>tool_use</Code> olduqca işləyir. Qalan hər şey (<Code>end_turn</Code>,{' '}
            <Code>max_tokens</Code>, <Code>refusal</Code>) ondan çıxarır və hər birini qəsdən idarə edirsən.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Xətalar da nəticədir">
            Throw edən tool və ya səndə olmayan ad <Code>is_error: true</Code> ilə tool_result kimi geri gedir. Model
            input-unu düzəldə və ya izah edə bilər; request-in yıxılmır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'stop_reason "tool_use" olduqca loop et; qalan hər stop_reason-u açıq şəkildə idarə et.',
            'Assistant content-ini dəyişmədən əlavə et, sonra içindəki hər tool_use üçün uyğun tool_use_id ilə bir tool_result olan tək user mesajı.',
            'tool_use bloklarını mövqeyə görə yox, type-a görə tap: cavablar tez-tez text bloku ilə başlayır, bir turn isə bir neçə tool istəyə bilər.',
            'Tool xətalarını və naməlum tool adlarını tut və throw etmək əvəzinə is_error: true ilə qaytar.',
            'Loop-a limit qoy: maksimum turn sayı və hər tapşırığa token və ya qiymət büdcəsi.',
            'Tool input-unu işlətməzdən əvvəl kodda yoxla, schema olsa belə: bu dəyərləri model seçib.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Yarım raund xətadır">
            Nümunədə raundu unutmaq heç bir yarını göndərməmək deməkdir, ona görə model sadəcə yenidən istəyir. Real
            API-də tool_use-u tool_result-suz əlavə etmək (və ya id-si heç nəyə uyğun gəlməyən tool_result) 400 ilə rədd
            edilir. Hər raundda hər ikisini birlikdə push et.
          </Trap>
          <Trap title="content[0] tool çağırışı deyil">
            “Let me check both.” və iki tool_use bloku olan cavab normaldır (quiz 1). <Code>content[0].name</Code> oxuyan
            kod <Code>undefined</Code> alır; yalnız birinci tool_use-a cavab verən kod ikincini nəticəsiz qoyur.
          </Trap>
          <Trap title="Qiymət hər raundda böyüyür">
            Hər çağırış bütün history-ni yenidən göndərir, ona görə beş raundluq tapşırıq birinci mesaj üçün beş dəfə
            ödəyir (quiz 3). Tool nəticələrini qısa saxla: bazadakı bütün sətri yox, modelə lazım olan sahələri qaytar.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunədəki model simulyasiyadır: nəticəsi hələ history-də olmayan hər tool-u istəyən, sonra cavab verən bir
            neçə qayda. Onun ətrafındakı loop real formadadır. <Code>@anthropic-ai/sdk</Code> ilə bir raund belədir:{' '}
            <Code>
              const r = await client.messages.create(&#123; model: 'claude-opus-5-5', max_tokens: 1024, tools, messages
              &#125;)
            </Code>
            , burada hər tool <Code>&#123; name, description, input_schema &#125;</Code>-dır. Pula, email-ə və ya fayllara
            toxunan tool-lara loop-dan artığı lazımdır: bax{' '}
            <LessonLink course="llm" slug="too-much-power">Həddən artıq gücü olan agent-lər</LessonLink>.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Real cavab tez-tez text bloku ilə başlayır və bir dəfəyə iki tool istəyə bilər. Bu iki sətir nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="content[0] text blokudur, ona görə onun name-i undefined-dır. type-a görə filter hər iki tool_use blokunu tapır və hər iki nəticə öz tool_use_id-si ilə bir user mesajında geri gedir."
          />
          <Quiz
            filename="predict.js"
            question="Bu agent loop-u approve edərdinmi? Model birinci cəhddə sifariş id-sini string kimi göndərir. İstifadəçi nə alır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Xeyr. Tool string id-də throw edir, loop-un içində heç nə onu tutmur və bütün request yıxılır. try/catch ilə tutulub is_error: true olan tool_result kimi qaytarılsaydı, xəta modelə çatardı və o, rəqəmlə yenidən cəhd edə bilərdi. Naməlum tool adlarına da eyni yanaşma lazımdır."
          />
          <Quiz
            filename="predict.js"
            question="Fake modelə hər turn-də bir olmaqla üç tool lazımdır, sonra cavab verir. Neçə çağırış olur və cəmi neçə mesaj göndərilir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Dörd çağırış: üç tool raundu və cavab. History hər raundda iki mesaj böyüyür və hər çağırış hamısını yenidən göndərir: 1 + 3 + 5 + 7 = 16. Input token-ləri də eyni cür böyüyür, uzun agent run-larının baha olmasının səbəbi budur."
          />
        </div>
      </Section>
    </Article>
  )
}
