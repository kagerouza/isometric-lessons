import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Cost and prompt caching". Technical terms (token, prompt caching, cache, prefix, cache_control,
 * usage, system prompt, tool, request, input, output, write, read, timestamp…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Hər token-in qiyməti var',
    caption:
      'API növünə görə token başına pul alır: input, output və iki cache növü. Bu qiymətlər uydurmadır, amma real qiymətlərə bənzəyir: output input-dan 5× baha, cache write 1.25×, cache read 0.1×.',
  },
  {
    title: 'Hər request-də bir təlimat kitabçası',
    caption:
      'Dəstək bot-unun system prompt-u məhsulun təlimat kitabçasıdır: təxminən 20 000 token. Sual 9 token-dir. API çağırışlar arasında heç nə saxlamır, ona görə bütün kitabça hər request-lə gedir.',
  },
  {
    title: 'Cache yoxdur: hər dəfə ödə',
    caption:
      'Caching olmadan hər request kitabça üçün tam input qiyməti ödəyir. Min request $102.37 tutur və bunun 97%-dən çoxu təkrar-təkrar oxunan eyni 20 000 token-dir.',
  },
  {
    title: 'Prefix-i işarələ',
    caption:
      'Sonuncu system blokundakı cache_control ona qədər olan hər şeyi cache-lənə bilən prefix kimi işarələyir: əvvəl tool-lar, sonra system prompt. Ondan sonrakı mesajlar adi qaydada hesablanır.',
  },
  {
    title: 'İlk çağırış yazır',
    caption:
      'İlk request heç nə tapmır. O, cache_creation_input_tokens kimi, input-un 1.25× qiymətinə hesablanır: ilk çağırış caching-siz haldan bir az baha başa gəlir.',
  },
  {
    title: 'Sonrakı hər çağırış oxuyur',
    caption:
      'Növbəti 999 request eyni byte-ları göndərir, onları tapır və 0.1× qiymətinə cache_read_input_tokens ödəyir. usage obyektləri bunu göstərir: 19 975 bir dəfə yazılır, sonra oxunur. Hesab $102.37-dən $12.65-ə düşür.',
  },
  {
    title: 'Yuxarıda timestamp',
    caption:
      'Kimsə bot tarixi bilsin deyə system prompt-un əvvəlinə "Today is <vaxt>" əlavə edir. Hesab $127.44-ə qalxır: heç caching olmayan haldan da çox.',
  },
  {
    title: 'Bir byte key-i dəyişir',
    caption:
      'Cache key-i dəqiq serialize olunmuş prefix-dir. Saat hər request-də irəliləyir, ona görə hər key yenidir: heç bir request oxumur və hər biri 20 000 token üçün 1.25× write ödəyir.',
  },
  {
    title: 'Onu prefix-dən sonraya köçür',
    caption:
      'Düzəliş silmək yox, sıradır: vaxtı cache-lənən prefix-dən sonra, user mesajına qoy. Prefix yenidən byte-byte eynidir, 999 read, $12.69.',
  },
  {
    title: 'Əvvəl sabit, sonda dəyişən',
    caption:
      'Prefix tools → system → messages sırası ilə gedir. Harada olursa olsun dəyişiklik ondan sonrakı hər şeyi etibarsız edir: tarix, istifadəçinin adı, başqa sırada tool siyahısı, hətta başqa sırada obyekt key-ləri.',
  },
]

export const legend = [
  'request-in diqqətdəki hissəsi',
  'sakit duran request',
  'cache read / düzəliş',
  'cache write və ya miss / qiymət',
  'əvvəlki hesab / boşda',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          API stateless-dir və token başına pul alır, ona görə hər request göndərdiyi hər şey üçün ödəyir: tool
          təsvirləri, system prompt, indiyədək bütün söhbət, sonra da cavab. Uzun system prompt birdəfəlik xərc deyil;
          hər request-in xərcidir. <Term>Prompt caching</Term> provider-ə request-in emal olunmuş əvvəlini bir neçə dəqiqə
          saxlamağa imkan verir. Sabit prefix-in sonunu <Code>cache_control</Code> ilə işarələ, eyni byte-larla başlayan
          növbəti request onu input qiymətinin kiçik bir hissəsinə geri oxuyur. Uyğunluq request-in qurulduğu sıra ilə{' '}
          <Term>dəqiq prefix</Term> üzərindədir: tools, sonra system, sonra messages.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Write bir az baha başa gəlir">
            Yeni prefix-li ilk request onu saxlayır və <Code>cache_creation_input_tokens</Code> kimi ödəyir, 5 dəqiqəlik
            cache üçün input qiymətinin təxminən 1.25×-i.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Read xeyli ucuzdur">
            Eyni prefix-i tapan hər request <Code>cache_read_input_tokens</Code> ödəyir, input qiymətinin təxminən onda
            biri. Nümunədə min request üçün $102.37 $12.65-ə çevrilir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Dəyişən bir byte yeni prefix-dir">
            Timestamp, istifadəçi adı, sırası dəyişmiş tool siyahısı və ya key-ləri başqa sırada olan obyekt serialize
            olunmuş prefix-i dəyişir. O byte-dan sonrakı hər şey miss-dir, miss isə write-dır.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Usage nə baş verdiyini deyir">
            Hər cavabdakı <Code>usage</Code> <Code>input_tokens</Code>, <Code>cache_creation_input_tokens</Code>,{' '}
            <Code>cache_read_input_tokens</Code> və <Code>output_tokens</Code> qaytarır. Read-lər sıfırda qalırsa, cache
            işləmir.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Boşda">
            Beş dəqiqə heç kimin oxumadığı entry vaxtı keçib silinir; növbəti request onu yenidən yazır (quiz 1).
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Funksiyaların qiymətini request başına hesabla: daxil olan token × input qiyməti + çıxan token × output qiyməti, vurulsun gündəlik request sayına. Output adətən token başına input-dan bir neçə dəfə bahadır.',
            'Heç vaxt dəyişməyəni əvvələ qoy (tool-lar, sonra system prompt və uzun sənədlər) və onun sonunu cache_control ilə işarələ. Dəyişəni (tarix, istifadəçi, sual) ondan sonra qoy.',
            'Prefix-i deterministik qur: sabit tool sırası, tool schema-larında sabit key sırası, içində timestamp, id və ya təsadüfi dəyər olmasın.',
            'Log-larda cache_read_input_tokens-ə bax. Səssizcə hit etməyi dayandırmış cache həftələr sonra qalxmış hesab kimi görünür.',
            'Real qiymətlər, cache-in ömrü və cache-lənə bilən minimum uzunluq üçün provider-in pricing səhifəsinə və caching sənədlərinə bax; bu dərsdəki rəqəmlər təsviridir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Sınmış cache cache-siz haldan bahadır">
            Timestamp yuxarıda olanda hər request 1.25×-lik write idi, ona görə hesab ($127.44) caching söndürülmüş haldan
            ($102.37) çox oldu. Heç hit etməyən caching neytral deyil.
          </Trap>
          <Trap title="“Faydalı” sıralama">
            Tool-ları populyarlığa görə sıralamaq, config obyektlərini başqa sırada birləşdirmək və ya key sırasını
            saxlamayan serializer mənanı dəyişmədən byte-ları dəyişir. Cache yalnız byte-ları görür (quiz 2).
          </Trap>
          <Trap title="Cache üçün çox qısa">
            Modeldən asılı minimum uzunluqdan qısa prefix-lər ümumiyyətlə cache-lənmir, xəta da olmur; usage sadəcə nə
            write, nə də read göstərir (quiz 3).
          </Trap>
          <Trap title="Retry iki dəfə ödəyir">
            Request-in hər retry-ı, cache-lənsin ya yox, yenidən hesablanır. Hesabı artırmadan retry etmək üçün{' '}
            <LessonLink course="conc" slug="retries-backoff">retry və backoff</LessonLink> dərsinə bax.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunədəki API simulyasiyadır: token-i JSON-un dörd simvolu kimi sayır, yuxarıda elan olunmuş uydurma
            qiymətləri işlədir və dəqiq serialize olunmuş prefix-i cache-ləyir; model həmişə 100 token-lə cavab verir.
            usage sahələrinin adları realdır. <Code>@anthropic-ai/sdk</Code> ilə real çağırış belədir:{' '}
            <Code>
              client.messages.create(&#123; model: 'claude-opus-5-5', max_tokens: 1024, tools, system: [&#123; type:
              'text', text: manual, cache_control: &#123; type: 'ephemeral' &#125; &#125;], messages &#125;)
            </Code>
            , nəyin yazılıb-oxunduğunu isə <Code>response.usage</Code> deyir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Hər write və ya read-in daha beş dəqiqə canlı saxladığı 5 dəqiqəlik cache. Bir istifadəçi bu dəqiqələrdə request göndərir. Hansılar write, hansılar read-dir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="0-cı dəqiqə yazır. 2 və 4 oxuyur, hər read bitmə vaxtını 9-a çəkir. 11-ci dəqiqə ondan sonradır: write. 13 oxuyur. 30 xeyli sonradır: write. Partlayışlarla gələn trafik yaxşı cache-lənir; on dəqiqədə bir request isə heç vaxt oxumur."
          />
          <Quiz
            filename="predict.js"
            question="Bu pull request-i approve edərdinmi? O, model görsün deyə ən çox işlənən tool-ları əvvələ qoyur. Altı request ərzində cache nə edir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Xeyr. Tool-lar prefix-də birinci gəlir və sayğaclar dəyişəndə onların sırası da dəyişir, ona görə altı request-dən üçü arxasındakı bütün 20 000 token-lik kitabçanın write-ıdır. Modelə populyar tool-ların əvvəldə olması lazım deyil; tool siyahısını sabit sırada saxla."
          />
          <Quiz
            filename="predict.js"
            question="İki işarələnmiş prefix, biri 800, digəri 3 000 token, hər biri iki dəfə göndərilir. usage [input, write, read] kimi nə göstərir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="800 token-lik prefix minimumdan aşağıdır, ona görə heç vaxt cache-lənmir: hər iki çağırış tam input qiyməti ödəyir, xəta olmadan. 3 000 token-lik prefix əvvəl yazır, sonra oxuyur. Heç cache write görmürsənsə, hər şeydən əvvəl uzunluğu yoxla."
          />
        </div>
      </Section>
    </Article>
  )
}
