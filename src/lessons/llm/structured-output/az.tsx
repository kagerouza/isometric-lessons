import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Validate, don't trust". Technical terms (JSON, parse, schema, structured outputs, stop_reason,
 * max_tokens, enum, string, retry, fence, field, sku, typeof…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Altı cavab, hər növdən biri',
    caption:
      'Modeldən {"total": number, "status": "paid" və ya "due"} istənib. Cavabların çoxu buna uyğundur. Bu altısı real log-ları dolduran növlərdir: təmiz, string kimi "42", fence-li, çatışmayan field, səhv hərf ölçüsü, yarıda kəsilmiş.',
  },
  {
    title: 'Sadə yol: parse et və işlət',
    caption:
      'JSON.parse(text).total, düz cəmə. 0-cı cavab üçün işləyir: cəm 42-dir. Belə kod hər demo-dan keçir, çünki demo-dakı cavab təmiz olanıdır.',
  },
  {
    title: 'String mətn kimi toplanır',
    caption:
      '1-ci cavabda "total": "42", yəni string-dir. 42 + "42" "4242" edir: tərəflərdən biri string olanda + mətni birləşdirir. Heç nə throw etmir. Cəm sadəcə səhvdir və yenə rəqəmə oxşayır.',
  },
  {
    title: 'Mətn və fence throw edir',
    caption:
      '2-ci cavab "Ok!" və obyektin ətrafında ```json fence-idir. Bu mətn JSON deyil, ona görə JSON.parse SyntaxError throw edir. catch onu log edir, dövr davam edir.',
  },
  {
    title: 'Səssizcə səhv: 4242undefined5',
    caption:
      'Çatışmayan total undefined sözünü əlavə edir, "Paid" keçir, çünki status-u heç kim yoxlamır, kəsilmiş cavab isə throw edir. İki crash şanslı hissə idi: cəm heç bir xəta vermədən yanlışdır.',
  },
  {
    title: 'Əvvəlcə: niyə dayandı?',
    caption:
      'Mətndən əvvəl stop_reason-u yoxla. max_tokens o deməkdir ki, cavab JSON-un ortasında kəsilib və heç bir təmir itən hissəni qaytara bilməz. Daha böyük max_tokens və ya daha kiçik tapşırıqla retry et.',
  },
  {
    title: 'Çıxar, sonra parse et',
    caption:
      'Mətni ilk {-dən son }-ə qədər götür və onu parse et. 2-ci cavabın ətrafındakı mətn və fence düşür. Bu müdafiə edə biləcəyin təmirdir; yenə parse olunmayan hər şey rədd edilir.',
  },
  {
    title: 'Yalnız aydın olanı təmir et',
    caption:
      'Yalnız rəqəmlərdən ibarət "42" 42 olur: onun bir mənası var. Çatışmayan total təmir edilmir: uydurulmuş rəqəm fail-dən pisdir. 3-cü cavab nəyin səhv olduğunu deyən mesajla rədd edilir.',
  },
  {
    title: 'Enum-lar dəqiqdir',
    caption:
      '"Paid" "paid" deyil. Database-in, switch-in və hesabatların hamısı dəqiq müqayisə edir, ona görə validator da elə edir. 4-cü cavab rədd edilir və xəta icazəli dəyərləri adlandırır.',
  },
  {
    title: 'Bir dəfə, xəta ilə retry et',
    caption:
      'Rədd edilən hər cavab xəta mesajı ilə bir dəfə geri gedir və saxta model təmiz cavab verir. Dövrdə yox, bir dəfə retry et və yenə fail olanı log et. 97 elə cəmdir ki, hər toplananı yoxlanıb.',
  },
]

export const legend = [
  'diqqətdəki cavab və ya yoxlama',
  'sakit duran cavablar və yoxlamalar',
  'keçən, təmir olunan və ya retry-dan təmiz qayıdan',
  'yanlış, səhv və ya throw edən',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Modelin cavabı düzgün görünməkdə çox yaxşı olan bir şeyin token-token yazdığı string-dir. JSON istənəndə adətən
          JSON qaytarır. Bəzən mehriban bir cümlə əlavə edir, obyekti Markdown fence-inə bükür, bir field-i buraxır,
          rəqəmi string kimi yazır, dördüncü enum dəyəri uydurur və ya yarı yolda <Code>max_tokens</Code>-i bitirir.
          Cavaba sisteminin xaricindən gələn istənilən input kimi yanaş: kodun yoxlayana qədər o <Term>untrusted</Term>-dir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Yoxlamasız istifadə səssiz sınır">
            <Code>JSON.parse(text).total</Code> mətndə və kəsilmiş JSON-da throw edir, bu da yaxşı haldır. Daha pisi:{' '}
            <Code>42 + "42"</Code> <Code>"4242"</Code>-dir, çatışmayan field <Code>undefined</Code>-dır və heç nə throw
            etmir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Ardıcıllıqla yoxla">
            Niyə dayandı (<Code>stop_reason</Code>), sonra JSON-u tap, parse et, sonra hər field-i yoxla: var, düzgün
            type-dadır, aralığın içindədir, icazəli dəyərlərdən biridir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Aydın olanı təmir et, qalanını rədd et">
            Fence-i silmək və ya <Code>"42"</Code>-ni <Code>42</Code>-yə çevirməyin bir mənası var. Çatışmayan total-ın
            heç bir mənası yoxdur: onu rədd et və bir dəfə retry et, xətanı geri göndər ki, model nəyi düzəltməli
            olduğunu bilsin.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Schema formanı məhdudlaşdırır, həqiqəti yox">
            Structured outputs API-yə schema-na uyğun JSON qaytartdırır. Total-ın düz toplanması və ya məhsul id-sinin
            mövcud olması yenə də sənin kodunun işidir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Mətni oxumazdan əvvəl stop_reason-u yoxla. max_tokens JSON-un kəsildiyi deməkdir: limiti qaldır və ya tapşırığı kiçilt, təmir etmə.',
            'Parse et, sonra istifadə etdiyin hər field-i validate et: məcburi key-lər, type-lar, aralıqlar, enum dəyərləri. Schema kitabxanası (Zod, Ajv) və ya iyirmi sətir yoxlama, amma həmişə nəsə.',
            'Yalnız bir mənası olanı təmir et (fence, string içində rəqəmlər). Çatışmayan dəyəri heç vaxt doldurma.',
            'Mesajda validation xətası ilə bir dəfə retry et. Dövrdə yox: yenə fail olanı log et və göstər.',
            'API təklif edən yerdə structured outputs işlət, biznes qaydası yoxlamalarını isə yenə saxla: total-lar, id-lər, tarixlər, icazələr.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="* gizlədir, + üzə çıxarır">
            <Code>"42" * 2</Code> <Code>84</Code>-dür, ona görə vurma string ilə də qaydasında görünür; <Code>+</Code>{' '}
            isə mətni birləşdirir. <Code>null * 3</Code> <Code>0</Code>-dır. Arifmetika səssizcə çevirir: hesablamazdan
            əvvəl <Code>typeof</Code>-u yoxla (quiz 1).
          </Trap>
          <Trap title="Schema düzdür, cavab səhvdir">
            <Code>output_config: &#123; format: &#123; type: 'json_schema', schema &#125; &#125;</Code> ilə cavabın forması
            həmişə düzdür. Item-lər yenə 50-lik total-ın altında 40 edə bilər, sku da kataloqunda heç vaxt olmayan biri ola
            bilər (quiz 2). Strict tool input-ları (tool-da <Code>strict: true</Code>) da eynidir: forma zəmanətlidir,
            məna yox.
          </Trap>
          <Trap title="Təmirlər də təxmindir">
            “İlk <Code>&#123;</Code>-dən son <Code>&#125;</Code>-ə qədər” iki obyektli cavabda da, heç obyekti olmayan
            cavabda da sınır (quiz 3). Təmir alınmayanda rədd et və retry et; üstünə yeni heuristic-lər yığma. Bu, elə{' '}
            <LessonLink course="sec" slug="xss">XSS</LessonLink>-dəki input yoxlamasıdır: kənardan gələn mətn yoxlanana
            qədər data-dır.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunədəki model təqliddir: altı hazır cavab cədvəli və retry-da təmiz cavab, ona görə output hər dəfə
            eynidir. <Code>@anthropic-ai/sdk</Code> ilə real çağırış belədir:{' '}
            <Code>
              client.messages.create(&#123; model: 'claude-opus-5-5', max_tokens: 1024, messages, output_config: &#123;
              format: &#123; type: 'json_schema', schema &#125; &#125; &#125;)
            </Code>
            ; <Code>msg.stop_reason</Code>-u oxu, sonra <Code>msg.content[0].text</Code>-i parse et və eyni yoxlamaları
            işlət.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Eyni field dörd formada qayıdır. qty * 3 və qty + 1 hər biri üçün nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="* hər iki tərəfi rəqəmə çevirir: 2 də, string 2 də 6 verir, null 0 olur. + tərəflərdən biri string olanda mətni birləşdirir, ona görə string 2 üstəgəl 1 21-dir. Çatışmayan qty undefined-dır, arifmetikada undefined NaN verir. Yalnız birinci sətir nəzərdə tutduğundur; hesablamazdan əvvəl typeof-u yoxla."
          />
          <Quiz
            filename="predict.js"
            question="Bu pull request-i approve edərdinmi? Structured outputs açıqdır, ona görə hər cavab schema-ya uyğundur, PR isə qalan yoxlamaları silir. Üç yoxlama hər cavab üçün nə çap edir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Xeyr. Hər cavab schema yoxlamasından keçir. İkincinin item-ləri 50 yox, 40 edir, üçüncü isə kataloqda olmayan Z9 sku-nu sifariş edir. Schema forma və type-lara zəmanət verir; rəqəmlərin uyğun gəlməsi və id-lərin mövcudluğu kodunun yenə yoxladığı biznes qaydasıdır."
          />
          <Quiz
            filename="predict.js"
            question="Təmir mətni ilk {-dən son }-ə qədər saxlayır və parse edir. Hər cavab nə verir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Birinci cavab işləyir: obyektin ətrafındakı mətn atılır. İkincidə iki obyekt var, kəsik birinci obyektdən ikincinin sonuna qədər gedir, arada mətn var və bu JSON deyil. Üçüncüdə mötərizə yoxdur: extract undefined qaytarır, JSON.parse(undefined) isə throw edir. Təmirlər heuristic-dir; biri alınmayanda rədd et və retry et."
          />
        </div>
      </Section>
    </Article>
  )
}
