import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "The context window". Technical terms (context window, token, system prompt, history, request,
 * API, trim, max_tokens, tool_use, tool_result, usage…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Model bir funksiyadır',
    caption:
      'Model bir arqument alır: bu çağırışın göndərdiyini. Çağırışlar arasında heç nə saxlamır, istifadəçini xatırlamır, qeyd tutmur. Nəyi bilməlidirsə, kodun onu request-ə qoymalıdır.',
  },
  {
    title: '1-ci növbə: bir mesaj',
    caption:
      'İstifadəçi sifariş id-sinin 42 olduğunu deyir. Kodun onu history-yə əlavə edir və history-ni göndərir: 6 söz gedir, "Noted." qayıdır. Cavab da history-yə düşür.',
  },
  {
    title: '2-ci növbə: hər şey yenidən',
    caption:
      'Növbəti çağırış ilk mesajı, cavabı və yeni mesajı göndərir: 13 söz. Model 1-ci növbəni heç vaxt görməyib; hər çağırışda onu yenidən, ilk dəfəymiş kimi oxuyur.',
  },
  {
    title: 'Hər çağırış keçmiş üçün ödəyir',
    caption:
      '3-cü növbə 6 sözlük mesaj üçün 20 söz göndərir. Input hər növbədə böyüyür, çünki hər çağırış bütün söhbəti daşıyır və hər dəfə hamısı üçün ödəyirsən.',
  },
  {
    title: '4-cü növbə sığmır',
    caption:
      'Sualla birlikdə history 26 sözdür, window isə 24 tutur. Sadə trim sığana qədər ən köhnə növbəni atır. Ən köhnə növbə isə sifariş id-sini saxlayan növbədir.',
  },
  {
    title: 'Faktsız cavab',
    caption:
      '"Where is my order now?" İd hələ də history massivindədir, amma bu request-də yoxdur, ona görə model üçün mövcud deyil. Nə xəta, nə xəbərdarlıq: sadəcə daha pis cavab.',
  },
  {
    title: 'Hesab',
    caption:
      'İstifadəçi 23 söz yazıb. Sən 58 söz üçün ödəmisən, çünki hər mesaj sonrakı hər çağırışda yenidən gedir: birincisi üç dəfə, ikincisi də üç dəfə. Qiymət söhbətdən sürətlə böyüyür.',
  },
  {
    title: 'Vacib olanı həmişə saxla',
    caption:
      'İkinci run: id system prompt-a keçir. O, hər çağırışda göndərilir və heç vaxt trim olunmur; trim mesajlar üçün yalnız qalan yeri (19 söz) alır.',
  },
  {
    title: 'Eyni trim, düz cavab',
    caption:
      '1-ci növbə yenə window-dan kənardadır, amma daşıdığı fakt system prompt-da saxlanılıb. Model system prompt-da "order id is 42" oxuyur və onunla cavab verir.',
  },
  {
    title: 'Həmişə saxlamaq pulsuz deyil',
    caption:
      'Düzəliş 58 əvəzinə 71 tutur: system prompt hər çağırışda ödənir. Onu qısa saxla, orta növbələri bütöv saxlamaq əvəzinə xülasə et. Real window-lar 1M token-dir; trim yenə gəlir.',
  },
]

export const legend = [
  'diqqətdəki mesaj və ya çağırış',
  'sakit duran history və window',
  'həmişə göndərilən system prompt / düz cavab',
  'atılmış növbə, səhv cavab, qiymət',
  'window-dan kənarda',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Messages API <Term>stateless</Term>-dir. Model çağırışı bir request-in funksiyasıdır: system prompt, mesajlar,
          tool təsvirləri. Əvvəlki çağırışdan modelin tərəfində heç nə qalmır. Chat yalnız ona görə “xatırlayır” ki,
          kodun <Code>history</Code> massivi saxlayır və hər növbədə hamısını yenidən göndərir. <Term>Context window</Term>{' '}
          bir request-in (cavabla birlikdə) tuta biləcəyi maksimumdur və{' '}
          <LessonLink course="llm" slug="tokens">
            token-lə
          </LessonLink>{' '}
          sayılır. History ondan böyüyəndə kodun nəyisə kənarda qoymalıdır, kənarda qalan nə varsa, model onu heç vaxt
          eşitməyib.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="History sənin kodunda yaşayır">
            Server-indəki massiv yeganə yaddaşdır. Model bu request-ə qoyduğunu, bu ardıcıllıqla görür, başqa heç nə.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Hər çağırış ilk çağırışdır">
            10-cu növbə 1-dən 9-a qədər növbələri yenidən göndərir. Model hamısını sıfırdan oxuyur, request isə hər mesaj
            və hər cavabla böyüyür.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Hər növbədə keçmiş üçün ödəyirsən">
            Çağırış başına input token-lər söhbətlə böyüyür, ona görə chat-in ümumi qiyməti uzunluğundan sürətlə artır: iki
            dəfə çox növbə təxminən dörd dəfə çox input deməkdir. Sığmayanda nəsə getməlidir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Vacib olanı həmişə saxla">
            Bütün söhbət üçün vacib olan təlimatlar və faktlar (dil, istifadəçinin sifariş id-si){' '}
            <Code>system</Code> prompt-a aiddir: onu hər çağırışda göndərirsən və heç vaxt trim etmirsən.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Window-dan kənarda olan yoxdur">
            Massivdə qalan, amma request-də olmayan mesaj model üçün mövcud deyil. Nəyinsə kəsildiyi barədə xəbərdarlıq
            almır; əlində olanla cavab verir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Hər çağırışa modelin ilk çağırışı kimi bax: request ona lazım olan hər şeyi daşımalıdır.',
            'Davamlı təlimatları və faktları system prompt-a qoy, trim-in çata biləcəyi ilk user mesajına yox.',
            'Bilərəkdən trim et: system prompt-u və son növbələri bütöv saxla, ortanı xülasə et və ya at, növbələri bütöv at (heç vaxt tool_result-u olmayan tool_use qoyma).',
            'Hər çağırış üçün usage.input_tokens-i log et. Input-u növbə-növbə qalxan chat hesabdan əvvəl görə biləcəyin qiymətdir.',
            'Göndərməzdən əvvəl say (token counting endpoint-i) və cavab üçün yer saxla: max_tokens eyni window-dan çıxır.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="“Son N mesajı saxla”">
            Ən asan trim-dir və öndən kəsir, quruluş da elə orada olur: təlimat, istifadəçinin adı, yapışdırdığı sənəd.
            Quiz 2 məhz bu bug-dır. O, həm də assistant mesajını birinci qoya bilər və ya tool_use-u kəsilib atılmış tool_result
            saxlaya bilər.
          </Trap>
          <Trap title="Böyük window pulsuz keçid deyil">
            Cari modellər 1M token, köhnələr 200K götürür. Onu doldurmaq yenə hər çağırışda pul və vaxt aparır, minlərlə
            sətrin arasında itmiş detalı model yuxarıda bir dəfə deyilmiş eyni detaldan daha asan qaçıra bilər.
          </Trap>
          <Trap title="Tool nəticələri və sənədlər də doldurur">
            40 KB JSON qaytaran tool onu o söhbətdəki sonrakı hər çağırışa əlavə edir. Tool output-unu history-yə qoymazdan
            əvvəl modelə lazım olan sahələrə qədər kəs.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunədəki model təqliddir (bir neçə qayda, ona görə output hər run-da eynidir), token əvəzinə sözlər
            sayılır, ona görə saylar yalnız təsviri xarakter daşıyır. Forma real API-nindir: <Code>@anthropic-ai/sdk</Code>{' '}
            ilə çağırış{' '}
            <Code>
              client.messages.create(&#123; model: 'claude-opus-5-5', max_tokens: 1024, system, messages &#125;)
            </Code>{' '}
            olur, burada <Code>system</Code> sabitdir, <Code>messages</Code> isə göndərməyi seçdiyin history-dir. Real
            saylar <Code>usage.input_tokens</Code>-da qayıdır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Eyni fake model üç çağırış alır. Hər biri nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Hər çağırış təzə başlanğıcdır. İkinci çağırışda yalnız “Who am I?” var, ad heç vaxt göndərilməyib. Üçüncü çağırış tanışlığı sualla birlikdə yenidən göndərir və model yalnız onda ondan istifadə edə bilir."
          />
          <Quiz
            filename="predict.js"
            question="Bu pull request-i approve edərdinmi? Uzun chat-ləri ucuz saxlamaq üçün o, yalnız son 4 mesajı göndərir. Bot hər növbədə nə cavab verir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Xeyr. Üçüncü növbədə history altı mesajdır və son dördü artıq “Always answer in Azerbaijani.” saxlamır, ona görə cavab heç bir xəta olmadan ingiliscəyə keçir. Təlimatı system prompt-a köçür və yalnız mesajları trim et."
          />
          <Quiz
            filename="predict.js"
            question="Hər növbə istifadəçidən 50, modeldən 50 token əlavə edir və hər çağırış bütün history-ni yenidən göndərir. 5 və 10 növbədən sonra history ölçüsü və ödənmiş ümumi input nədir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="History xətti böyüyür, hər növbədə 100. Ödənmiş input hər çağırışın history-sinin cəmidir, 50 + 150 + 250 + …, ona görə iki dəfə çox növbə dörd dəfə baha başa gəlir: 5 növbədən sonra 1250, 10-dan sonra 5000."
          />
        </div>
      </Section>
    </Article>
  )
}
