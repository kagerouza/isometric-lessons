import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Tokens, not words". Technical terms (token, tokenizer, byte-pair encoding, merge, context window,
 * max_tokens, rate limit, prompt, API, UTF-8, byte…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Hərflərdən başla',
    caption:
      'Tokenizer modeldən əvvəl öyrədilir. O, hər sözü tək hərflərə bölməklə başlayır: "where" beş hissədir. Burada öyrənmə mətni iki ingiliscə cümlə və iki azərbaycanca sözdür.',
  },
  {
    title: 'Hər cütü say',
    caption:
      'O, öyrənmə mətnindəki hər qonşu hissə cütünü sayır. "h e" qalib gəlir: "where"-də iki dəfə, "the"-də də iki dəfə var. Öyrənmə mətnində tez-tez rast gələn cütlər qalib gəlir, sonra hansı dildə yazmağından asılı olmayaraq.',
  },
  {
    title: 'Birləşdir, sonra təkrarla',
    caption:
      'Qalib cüt hər yerdə bir hissəyə çevrilir və sayma yenidən başlayır. Hər raund bir merge qaydası əlavə edir: "h e", sonra "i s", sonra "r d", sonra "w he"…',
  },
  {
    title: 'Tez-tez işlənən sözlər bir token olur',
    caption:
      '32 raunddan sonra birləşdiriləcək heç nə qalmır. Öyrənmə mətnində tez-tez rast gələn hər söz indi tək token-dir. Bu qaydalar siyahısı tokenizer-in özüdür.',
  },
  {
    title: 'İngiliscə: hər sözə bir token',
    caption:
      'Encoding qaydaları yeni mətndə təkrar işlədir. "where is my order ?" beş sözdür və beş token-dir, çünki hər söz öyrənmə mətnində var idi.',
  },
  {
    title: 'Azərbaycanca: dağılır',
    caption:
      'Eyni sual azərbaycanca üç söz və on iki token-dir. "sifariş" öyrədilmişdi, ona görə bütöv qalır; "-im" və "haradadır" öyrədilməmişdi, ona görə cütlərə və tək hərflərə düşür.',
  },
  {
    title: 'Token başına ödəyirsən',
    caption:
      'API-lər söz və ya mesaj başına yox, token başına pul alır. Milyon input token üçün $4 olsa, milyon ingiliscə sual $20, eyni suallar azərbaycanca isə $48 tutur.',
  },
  {
    title: 'Window da tez dolur',
    caption:
      'Hər limit token-lədir: context window, cavab üçün max_tokens, dəqiqəlik rate limit-lər. Daha çox token-ə bölünən mətn hər birinə daha az söz sığdırır və hər birinə daha tez çatır.',
  },
  {
    title: 'Real tokenizer-lər, eyni forma',
    caption:
      'Real tokenizer-lər böyük qarışıq mətndən təxminən 100 000 qayda öyrənir, ona görə fərq 12-yə 5-dən kiçikdir, amma əksər dillər üçün yenə var. API ilə say, heç vaxt simvol və ya sözlə yox.',
  },
]

export const legend = [
  'diqqətdəki cüt və ya mətn',
  'sakit duran mətn və qaydalar',
  'bir token-də bütöv söz',
  'hissələrə bölünmüş söz / qiymət',
  'bitib',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Model heç vaxt sənin simvollarını və ya sözlərini görmür. Hər şeydən əvvəl <Term>tokenizer</Term> mətni sabit
          siyahıdakı hissələrə kəsir, model də bu hissələri bir-bir oxuyur və yazır. Siyahı öyrənmə mətnindən{' '}
          <Term>byte-pair encoding</Term> ilə öyrənilir: tək hərflərdən (əslində byte-lardan) başla, ən çox rast gələn
          qonşu cütü birləşdir, təkrarla. O mətndə tez-tez olan nə varsa bir token-ə çevrilir; qalan hər şey daha kiçik
          hissələrlə yazılır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Tez-tez rast gələn mətn ucuzdur">
            Öyrənmə mətnində çox olan sözlər, yazılışlar və dillər hərəsi bir token-ə düşür.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Nadir mətn bahadır">
            Başqa dillər, hərf səhvləri, uzun rəqəmlər, nadir adlar və koddakı identifier-lər çox hissəyə bölünür.
            Azərbaycanca şəkilçilər (<Code>-im</Code>, <Code>-dır</Code>, <Code>-lar</Code>) hər sözü bir az fərqli edir,
            ona görə daha az söz bütöv token olur.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Hər limit token-lədir">
            Qiymət, context window, cavab üçün <Code>max_tokens</Code> və dəqiqəlik rate limit-lər hamısı token sayır.
            Cümləyə daha çox token düşməsi onların hər birində daha çox qiymət və daha az yer deməkdir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Təxmin etmə, ölç">
            API hər cavabda <Code>usage.input_tokens</Code> və <Code>usage.output_tokens</Code> qaytarır, token counting
            endpoint-i isə request-i göndərməzdən əvvəl sayır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Büdcəni və qiyməti token-lə hesabla, heç vaxt simvol, söz və ya mesajla yox.',
            'API ilə say (token counting endpoint-i və ya hər cavabdakı usage), “token təxminən 4 simvoldur” kimi göz qaydası ilə yox.',
            'Qiyməti və limitləri istifadəçilərinin yazdığı dillərlə yoxla, yalnız ingiliscə yox.',
            'Hər request üçün usage.input_tokens və usage.output_tokens-i log et ki, yalnız aylıq hesabı yox, hər funksiyanın qiymətini görəsən.',
            'Fərqli modellər fərqli tokenizer işlədə bilər: model dəyişəndə yenidən say.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Simvol byte deyil">
            Tokenizer-lər UTF-8 byte-larından başlayır. <Code>"ş"</Code> bir simvoldur, amma iki byte-dır, emoji isə
            JavaScript-də iki simvol və dörd byte-dır (quiz 3). Əsas Latın hərflərindən kənar mətn hələ bir merge
            olmamış daha çox hissədən başlayır.
          </Trap>
          <Trap title="Rəqəmlər və id-lər pis bölünür">
            <Code>1234567</Code>, UUID və ya base64 sətri nadir hallarda bir token olur. Prompt-a id-lərlə dolu böyük JSON
            yapışdırmaq uzunluğunun göstərdiyindən xeyli baha başa gəlir.
          </Trap>
          <Trap title="Model niyə hərfləri saya bilmir">
            Model <Code>order</Code>-i beş hərf kimi yox, bir hissə kimi görür. Yazılış, hərf sayı və ya sətri tərsinə
            çevirmək haqqında suallar onun üçün məhz buna görə çətindir: bunu koda tapşır.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunədəki tokenizer real byte-pair encoding dövrüdür, amma iki cümlə üzərində öyrədilib, ona görə saylar
            yalnız təsviri xarakter daşıyır: real tokenizer-lər böyük qarışıq mətndən təxminən 100 000 merge öyrənir və
            xeyli az bölür. Forma isə qalır: eyni sual azərbaycanca ingiliscədən çox token tutur. Real sayları API-dən al,
            məsələn <Code>@anthropic-ai/sdk</Code> ilə{' '}
            <Code>client.messages.countTokens(&#123; model: 'claude-opus-5-5', messages &#125;)</Code>.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Tokenizer bu dörd merge qaydasını bu ardıcıllıqla öyrənib. order, orders və hərf səhvli ordr necə bölünür?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Encoding qaydaları ardıcıllıqla təkrarlayır. order sona qədər birləşib bir token olur. orders order və s olur. Hərf səhvində d e cütü heç vaxt yaranmır, ona görə sonrakı qaydalar işləmir və o üç hissədə qalır: hərf səhvi sözün özündən çox token tutur."
          />
          <Quiz
            filename="predict.js"
            question="Bu pull request-i approve edərdinmi? O, modeli çağırmazdan əvvəl adi “token başına 4 simvol” təxmini ilə token büdcəsini yoxlayır. Hər sual üçün nə qərar verir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Xeyr. Təxmin hər ikisi üçün eynidir, 5, çünki hər iki sual təxminən 20 simvoldur, ona görə hər ikisi keçir. Azərbaycanca sual əslində 12 token-dir, 8 limitindən çox. Simvol təxmini ingiliscə üçün təxminən düzdür, əksər başqa dillər üçün isə səhv. API ilə say və ya geniş ehtiyat saxla."
          />
          <Quiz
            filename="predict.js"
            question="Tokenizer-lər UTF-8 byte-larından başlayır. Hər sətir üçün length və byte uzunluğu nə çap edir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="ş və ə UTF-8-də hərəsi iki byte-dır, ona görə sifariş 8 byte, şəkər də 8 byte-dır. Emoji bir işarədir, JavaScript-də iki simvol (surrogate pair) və dörd byte. Sadə ASCII olmayan mətn merge dövrünə daha çox hissədən başlayır."
          />
        </div>
      </Section>
    </Article>
  )
}
