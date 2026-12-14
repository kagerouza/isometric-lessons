import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Sampling and temperature". Technical terms (token, logit, softmax, sampler, sampling,
 * temperature, top_p, top_k, prompt, structured output, eval, JSON schema, enum, cache…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Hər söz üçün xal',
    caption:
      '"Your order is" verildikdə model söz qaytarmır. O, bildiyi hər söz üçün xal qaytarır. Burada siyahıda üçü var: ready 2, late 1, lost 0.',
  },
  {
    title: 'Xallar ehtimala çevrilir',
    caption:
      'Softmax hər xalı e-nin qüvvəti kimi götürür və cəmə bölür. Xallar cəmi 1 olan ehtimallara çevrilir: ready 0.67, late 0.24, lost 0.09. "lost" az ehtimallıdır, mümkünsüz deyil.',
  },
  {
    title: 'Sonra seçim',
    caption:
      'Sampler 0 ilə 1 arasında təsadüfi ədəd götürür və siyahı boyu gedib hər ehtimalı çıxır. İlk ədəd 0.012-dir: "ready"-nin içində tükənir, ona görə söz ready olur.',
  },
  {
    title: 'Eyni prompt, başqa cavablar',
    caption:
      'Eyni siyahıdan səkkiz seçim. Üçüncü ədəd 0.977-dir, ready və late-i keçir (0.91), ona görə sifariş lost olur. Təsadüfi ədəddən başqa heç nə dəyişməyib.',
  },
  {
    title: 'Temperature xalları bölür',
    caption:
      'Softmax-dan əvvəl hər xal temperature-a bölünür. 0.2-də xallar 10, 5 və 0 olur, aralarındakı fərqlər beş dəfə genişlənir.',
  },
  {
    title: 'Aşağı temperature: demək olar greedy',
    caption:
      'ready 0.99 alır və səkkiz seçimin hamısı ready-dir. Sabit görünür, amma late-in hər çağırışda yenə 150-də 1 şansı var. Aşağı temperature dəyişkənliyi nadir edir, yox etmir.',
  },
  {
    title: 'Yüksək temperature: daha yastı',
    caption:
      '3-də xallar 0.67, 0.33 və 0-a kiçilir, ehtimallar bir-birinə yaxınlaşır: 0.45, 0.32, 0.23. Az ehtimallı sözlər xeyli ehtimallı olur.',
  },
  {
    title: 'Daha çox sürpriz',
    caption:
      'Temperature 3-də səkkiz seçim: iki dəfə lost, bir dəfə late. Kodun bunların hər birini eyni inamla alır.',
  },
  {
    title: 'Cari Claude temperature-u rədd edir',
    caption:
      'Cari Claude modelləri (Opus 5.5, Sonnet 5.5) temperature, top_p və ya top_k-ya 400 xətası ilə cavab verir. Sampling yenə hər çağırışda baş verir; sadəcə parametri sən seçmirsən.',
  },
  {
    title: 'Dəyişkənliyə görə dizayn et',
    caption:
      'Ona görə cavabı heç vaxt bir dəqiq sətirlə test etmə və eyni prompt-un eyni cavabı verəcəyini fərz etmə. Structured output istə, onu yoxla və hər yaxşı cavabı qəbul edən eval-larla test et.',
  },
]

export const legend = [
  'diqqətdəki seçim və ya parametr',
  'prompt və ehtimallar',
  'ən ehtimallı söz',
  'az ehtimallı söz / 400',
  'demək olar şansı yoxdur',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Cavabın hər mövqeyi üçün model öz lüğətindəki hər token-ə xal (<Term>logit</Term>) verir.{' '}
          <Term>Softmax</Term> xalları ehtimallara çevirir, <Term>sampler</Term> isə təsadüfi ədədlə o siyahıdan bir
          token çəkir. Token əlavə olunur və növbəti token üçün hər şey yenidən işləyir. <Term>Temperature</Term> xalları
          softmax-dan əvvəl bölür: 1-dən aşağı olanda siyahını ən yaxşı seçimə doğru itiləşdirir, 1-dən yuxarı olanda
          yastılaşdırır. Aldığın cavab mümkün olan çoxlu cavablardan bir seçimdir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Model ehtimal qaytarır">
            Söz yox: hər mümkün növbəti token üçün ehtimal. Eyni prompt eyni ehtimalları verir; dəyişən seçimdir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Ehtimallı demək qəti demək deyil">
            0.67-lik favorit üç seçimdən birini uduzur. Uzun cavabda kiçik şanslar toplanır: hər token-in ən yaxşı
            seçiminin 0.99 şansı varsa, 200 token-lik cavabın hamısının onu seçmə şansı təxminən 0.13-dür.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Az ehtimallı seçim eyni görünür">
            0.09-luq söz heç bir işarəsiz gəlir. Kodun mətnə baxaraq nadir seçimi adi seçimdən ayıra bilmir, sonrakı
            hər token isə onun üstündə qurulur.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Temperature paylanmanı dəyişir, nəticəyə zəmanət vermir">
            Aşağı temperature ən yaxşı seçimi üstün edir, yüksək temperature ehtimalları yayır. Cari Claude modelləri
            (Opus 5.5, Sonnet 5.5…) <Code>temperature</Code>, <Code>top_p</Code> və <Code>top_k</Code>-nı 400 ilə rədd
            edir; sampling yenə hər çağırışda baş verir.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Demək olar sıfır sıfır deyil">
            Temperature 0.2-də nümunə <Code>late 0.01</Code> və <Code>lost 0.00</Code> çap edir. Heç biri əslində sıfır
            deyil: 0.00 yuvarlaqlaşdırmadır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Eyni prompt-dan hər dəfə fərqli cavab gözlə. Kodu gördüyün bir run-a görə yox, buna görə qur.',
            'Cari Claude modellərinə temperature, top_p və ya top_k göndərmə: request 400 ilə fail olur. Köhnə modellər və başqa provider-lər bunları qəbul edir, amma orada da temperature 0 eyni output vədi deyil.',
            'Cavab bir neçə dəyərdən biri olmalıdırsa, structured output (JSON schema və ya enum) istə və kodda yoxla.',
            'Dəqiq sətirləri yox, xüsusiyyətləri test et: “order 42-ni çəkir”, “düzgün JSON-dur”, “kateqoriya bu dördündən biridir”. Bir run-ı yox, halların dəstini (eval) qiymətləndir.',
            'İki yer eyni cavabı göstərməlidirsə, onu bir dəfə yarat və saxla. Modeli iki dəfə çağırıb ümid etmə.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Pull request-də keçən test">
            Modelin cavabını bir dəqiq sətirlə müqayisə edən test ona köçürülmüş run-da keçir və bir müddət sonra, ona heç
            toxunmayan commit-də fail olur (quiz 2). Bu, dizayndan gələn{' '}
            <LessonLink course="testing" slug="flaky-tests">
              flaky test
            </LessonLink>
            -dir. Hər yaxşı cavab üçün doğru olmalı olanı yoxla,{' '}
            <LessonLink course="testing" slug="property-based">
              property-based test
            </LessonLink>{' '}
            kimi.
          </Trap>
          <Trap title="“Temperature 0 deterministik deməkdir”">
            Onu qəbul edən modellərdə belə bu “ən yaxşı seçimi götür” deməkdir, xallar isə paylaşılan hardware-də run-lar
            arasında azca tərpənə bilər. Bayt-bayt eyni output-a güvənən kod ən gec model yenilənəndə sınır.
          </Trap>
          <Trap title="Cavabı fərz edən cache">
            Cavabı prompt-a görə cache-ləmək qənaət üçün normaldır, amma bir seçimi dondurur. Təzə cavabı cache-dəki ilə
            yoxlayan və ya fərqli cavabı xəta sayan kod heç vaxt sabit olmamış output-a mərc gəlir.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunədəki model üç baldan ibarət sabit cədvəldir, təsadüfi ədədlər isə seed-li generator-dan gəlir, ona görə
            output hər run-da eynidir; real model təxminən 100 000 token-lik siyahıdan çəkir. Softmax, temperature və
            seçim real hesabdır. <Code>@anthropic-ai/sdk</Code> ilə real çağırış{' '}
            <Code>client.messages.create(&#123; model: 'claude-opus-5-5', max_tokens: 1024, messages &#125;)</Code>{' '}
            olur, temperature-suz: <Code>temperature: 0</Code> əlavə etsən, cari modellər 400 ilə cavab verir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Sampler siyahı boyu gedir və hər ehtimalı təsadüfi r ədədindən çıxır, ta ki sıfırdan aşağı düşənə qədər. Hər r hansı sözü seçir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="yes 0-dan 0.5-ə qədər, no 0.5-dən 0.8-ə qədər, maybe isə qalanını tutur. 0.5 0.5-dən kiçik deyil, ona görə 0.5 − 0.5 = 0 sıfırdan aşağı deyil və gediş no-ya keçir. 0.79 hələ no-nun içindədir; 0.95 maybe-yə düşür."
          />
          <Quiz
            filename="predict.js"
            question="Bu pull request-i approve edərdinmi? O, botun çatdırılma cavabını yoxlayan test əlavə edir. CI dörd run-da nə çap edir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Xeyr. Cavab seçimdir: üç ifadədən ikisi düzdür, amma dəqiq müqayisədən keçmir, ona görə test keçir, keçir, sonra heç nəyi dəyişməyən commit-də fail olur. Hər yaxşı cavabda olanı test et (order 42 və “today” var), ya da structured output istə və sahələri müqayisə et."
          />
          <Quiz
            filename="predict.js"
            question="İki seçimin xalı 1 və 0-dır. Ən yaxşısı hər temperature-da hansı ehtimalı alır və nə vaxtsa dəqiq 1 olurmu?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Kiçik temperature-a bölmək fərqi genişləndirir: e/(e+1) 0.73-dür, e²/(e²+1) 0.88, 0.1-də isə 0.99995-dir və 1.00 kimi çap olunur. O heç vaxt dəqiq 1 deyil, ona görə digər seçim yenə çəkilə bilər."
          />
        </div>
      </Section>
    </Article>
  )
}
