import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Content Security Policy". Technical terms (Content Security Policy, CSP, header, nonce,
 * inline script, origin, 'self', 'strict-dynamic', XSS, event handler…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Server policy yazır',
    caption:
      'Content-Security-Policy response header-idir. Bu policy deyir: script-i yalnız r4nd0m nonce-unu daşıyırsa və ya eyni origin-dən gələn fayldırsa işlət.',
  },
  {
    title: 'Səhifə onunla gəlir',
    caption:
      'Header / üçün response-la birlikdə gəlir. Bundan sonra brauzer bu səhifədəki hər script-i heç nə işlətməzdən əvvəl onunla yoxlayır.',
  },
  {
    title: 'Nonce-lu script işləyir',
    caption:
      'Birinci <script>-də nonce="r4nd0m" var və o, policy-yə uyğundur. Script işləyir, securitypolicyviolation listener-i qeydiyyata alır və log edir.',
  },
  {
    title: 'Adi inline script bloklanır',
    caption:
      'Nonce yoxdur, ona görə heç vaxt işləmir. Brauzer securitypolicyviolation göndərir, policy-də report-sample olduğu üçün e.sample bloklanmış kodun əvvəlini saxlayır.',
  },
  {
    title: 'Inline handler-lər də inline script-dir',
    caption:
      'onerror="…" atributdakı koddur, atributlar isə nonce daşıya bilməz. Şəkil yüklənmir, handler işləməli idi, amma policy onu bloklayır.',
  },
  {
    title: "'self' faylı buraxır",
    caption:
      '<script src="/app.js">-də də nonce yoxdur, amma o, səhifənin öz origin-indən gəlir və policy-də \'self\' var. Brauzer onu fetch edir.',
  },
  {
    title: 'app.js işləyir',
    caption: 'Server JavaScript ilə cavab verir və o, işləyir. Fayllar haradan gəldiklərinə görə, inline kod isə nonce-una görə qiymətləndirilir.',
  },
  {
    title: 'Etibarlı script başqasını inject edir',
    caption:
      'İkinci nonce script-i işləyir və textContent ilə yeni <script> əlavə edir. XSS payload-u və ya ehtiyatsız innerHTML kodu səhifəyə məhz belə gətirir.',
  },
  {
    title: 'Inject olunmuş script bloklanır',
    caption:
      'O, inline-dır və nonce-u yoxdur, ona görə bloklanır, hətta onu etibarlı script yaratsa belə. Inject olunmuş kod nonce-u təxmin edə bilmir, bütün məqsəd budur.',
  },
  {
    title: 'Üçü işlədi, üçü bloklandı',
    caption:
      'Yalnız server-in zəmanət verdiyi kod işlədi: nonce-lu iki script və onun origin-indən bir fayl. Hər response-da yeni təsadüfi nonce onu təxmin olunmaz saxlayır.',
  },
]

export const legend = ['diqqətdə / yolda', 'qüvvədə olan policy', 'icazə verildi, işlədi', 'bloklandı']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Content Security Policy</Term> server-in səhifə ilə birlikdə göndərdiyi icazə siyahısıdır. Brauzer hər
          hansı script-i işlətməzdən əvvəl policy-dən soruşur: bu koda zəmanət verilib? Fayllar haradan gəldiklərinə
          görə qiymətləndirilir (<Code>'self'</Code>, host). Inline kod isə <Term>nonce</Term> ilə: header-dəki təsadüfi
          token <Code>&lt;script&gt;</Code>-in <Code>nonce</Code> atributu ilə uyğun gəlməlidir. Inject olunmuş kod bu
          response-un nonce-unu bilə bilməz, ona görə hücumçu səhifəyə markup yerləşdirsə belə, o işləmir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="İşləyir">
            nonce-u uyğun gələn <Code>&lt;script&gt;</Code>; policy-nin sadaladığı mənbədən gələn fayl;{' '}
            <Code>'strict-dynamic'</Code> ilə etibarlı script-in yaratdığı script-lər.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Bloklanır">
            nonce-suz inline script-lər, inline event handler-lər (<Code>onclick="…"</Code>),{' '}
            <Code>javascript:</Code> URL-ləri və <Code>eval</Code>, <Code>new Function</Code> kimi string-i koda
            çevirən çağırışlar.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Report olunur">
            hər blok document-də <Code>securitypolicyviolation</Code> göndərir. <Code>'report-sample'</Code> ilə
            event bloklanmış kodun ilk 40 simvolunu daşıyır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Hər response üçün yeni təsadüfi nonce yarat. Bu nümunədəki kimi sabit nonce yalnız sabit output üçün yararlıdır.',
            "Nonce və ya hash olanda 'unsafe-inline' nəzərə alınmır: nonce-u anlayan brauzerlər inline koda toptan etibar etməyi dayandırır.",
            "'strict-dynamic' artıq etibarlı script-in yaratdığı script-lərə etibar edir, host və 'self' mənbələrini isə nəzərə almır.",
            '<meta http-equiv="Content-Security-Policy"> script-src üçün işləyir, amma frame-ancestors və ya reporting təyin edə bilmir və yalnız parse olunandan sonra tətbiq olunur.',
            'Əvvəlcə Content-Security-Policy-Report-Only ilə başla: pozuntular report olunur, heç nə bloklanmır.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Etibarlı script yenə də inject edə bilər">
            Nonce script-inin <Code>textContent</Code> ilə yaratdığı kod yeni inline script-dir və policy-də{' '}
            <Code>'strict-dynamic'</Code> olmasa, bloklanır. Kod string-i qurmaq əvəzinə fayl yükləməyə üstünlük ver.
          </Trap>
          <Trap title="Template-lərdə inline handler-lər">
            <Code>onclick="…"</Code> ilə dolu server template-ləri sərt policy altında sınır. Onları script faylında{' '}
            <Code>addEventListener</Code>-ə köçür; atributlar üçün nonce yoxdur.
          </Trap>
          <Trap title="Nonce-lu səhifəni cache etmək">
            CDN HTML-i cache edirsə, hər ziyarətçi eyni nonce-u alır və o, artıq sirr deyil. Nonce-lu səhifələri
            public cache etmə və ya sabit inline script-lər üçün hash istifadə et.
          </Trap>
          <Trap title="Konsol nəyi göstərir">
            <Code>server · </Code> sətri Node server-idir; <Code>browser · </Code> sətirləri headless Edge-dəki
            səhifənin console-udur. Yalnız <Code>/</Code> üçün request log olunur, çünki sonrakı request-lər hər
            işə salmada brauzerin console-u ilə fərqli sıra ilə qarışır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Policy-yə 'strict-dynamic' əlavə olunur. Inject olunmuş script işləyirmi? /app.js?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="'strict-dynamic' etibarı ötürür: nonce script-inin yaratdığı script işləyir. Amma o, brauzerə 'self' və host mənbələrini də nəzərə almamağı deyir, ona görə nonce-suz /app.js bloklanır."
          />
          <Quiz
            filename="predict.html"
            question="Policy həm nonce, həm də 'unsafe-inline' sadalayır. Nə log olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Nonce olanda 'unsafe-inline' nəzərə alınmır. Nonce-suz script bloklanır, onclick handler-i də, ona görə klik heç nə log etmir. Yalnız iki nonce script-i işləyir."
          />
          <Quiz
            filename="predict.html"
            question="Nonce script-i eval, new Function və JSON.parse çağırır. Hər birinə nə olur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="String-i koda çevirmək üçün 'unsafe-eval' lazımdır, hətta etibarlı script-in içində də, ona görə eval və new Function EvalError atır. JSON.parse yalnız data-nı parse edir, ona görə icazəlidir."
          />
        </div>
      </Section>
    </Article>
  )
}
