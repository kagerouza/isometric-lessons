import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "One browser isn't all browsers". Technical terms (user-agent, UA sniffing, feature detection,
 * @supports, engine, Baseline, Styles, fallback…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'User-agent string-ini sniff etmək',
    caption: 'Birinci yoxlama UA string-ini uyğunlaşdıraraq “bu Chrome-dur?” soruşur. Kodun nəyə ehtiyacı olduğunu yox, yalnız brauzerin özünü necə adlandırdığını soruşur.',
  },
  {
    title: 'Feature detection əsl sualı verir',
    caption: 'İkinci yoxlama “<dialog>-un showModal-ı varmı?” soruşur. Obyektin özünə baxır, ona görə istənilən brauzerdə, istənilən adla düzgündür.',
  },
  {
    title: 'Edge-də hər ikisi bəli deyir',
    caption: 'Edge-in UA-sında Chrome var, ona görə sniff keçir, showModal da var, ona görə detection keçir. Burada razılaşmaları sniff barədə heç nə sübut etmir.',
  },
  {
    title: 'JavaScript-dən CSS.supports',
    caption: 'CSS.supports CSS parser-indən declaration-ı başa düşüb-düşmədiyini soruşur. display: grid burada başa düşülür; yalnız Firefox-a aid prefix-li property yox, ona görə false-dur.',
  },
  {
    title: 'UA string-ini dəyiş, sniff çevrilir',
    caption: 'Network conditions → User agent Firefox string-i təyin edir və səhifə reload olur. Eyni engine, eyni feature-lər: detection yenə true deyir, sniff isə indi false deyir və fallback-ə keçir.',
  },
  {
    title: 'Styles bölməsində @supports',
    caption: 'Styles @supports (display: grid) içindəki grid rule-unu, altında isə üstündən xətt çəkilmiş adi flex rule-unu göstərir. Grid-i olmayan brauzer bloku ötürüb flex-i saxlayardı.',
  },
  {
    title: 'Heç tətbiq olunmamış blok',
    caption: '-moz bloku Styles-da ümumiyyətlə yoxdur: şərti burada false-dur, ona görə rule-ları heç vaxt uyğun gəlmir. Styles bu brauzerin tətbiq etdiyini göstərir, başqa brauzerlərə öz DevTools-ları lazım olmasının səbəbi budur.',
  },
  {
    title: 'String brauzer deyil',
    caption: 'Tab hələ də Firefox ad etiketi ilə Chromium işlədir. UA override-ları sənin sniff kodunu yoxlayır, başqa heç nəyi. Firefox və Safari davranışı üçün Firefox və Safari-ni aç.',
  },
]

export const legend = ['indi işdədir', 'sakit duran kod', 'dəstəklənir, tətbiq olunub, düzdür', 'sniff-dən yanlış cavab', 'burada dəstəklənmir, tətbiq olunmayıb']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Demək olar hər brauzeri üç engine işlədir: <Term>Blink</Term> (Chrome, Edge, Opera, Samsung Internet),{' '}
          <Term>Gecko</Term> (Firefox) və <Term>WebKit</Term> (Safari və iOS-dakı hər brauzer). Sənin DevTools-un onlardan
          birini göstərir. Orada işləyən kod digərlərində sına bilər: feature yoxdur, fərqli davranır və ya kodun brauzeri
          adından təxmin edib və səhv edib. Sonuncunun düzəlişi təxmin etməyi dayandırmaqdır: brauzerdən lazım olan şeyin
          onda olub-olmadığını soruş.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="UA sniffing">
            navigator.userAgent-i uyğunlaşdırmaq. Köhnə uyğunluq səbəblərindən hər engine-in string-i digərlərini də
            xatırladır, ona görə uyğunlaşma göründüyündən daha tez-tez səhv olur.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Feature detection">
            <Code>'showModal' in HTMLDialogElement.prototype</Code>, <Code>'serviceWorker' in navigator</Code>,{' '}
            <Code>CSS.supports()</Code>: məhz feature olanda true.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="@supports">
            CSS versiyası: içindəki rule-lar yalnız şərt parse olunub doğru olanda tətbiq olunur. Styles yalnız tətbiq
            olunmuş blokları göstərir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Baseline">
            MDN və web.dev-dəki etiket: “Baseline widely available” bütün əsas engine-lərdə ən azı 30 aydır işlədiyini,
            “newly available” isə hamısının dəstəklədiyini, amma bu yaxında başladığını bildirir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="DevTools-un nəyi deyə bildiyini və bilmədiyini oxumaq">
        <p>
          Chromium-un DevTools-u Chromium üçün cavab verir. Styles bu engine-in tətbiq etdiyi <Code>@supports</Code>{' '}
          bloklarını göstərir; Styles-da olmayan blok burada ötürülüb və başqa yerdə tətbiq oluna bilər. Console sənin
          detection kodunu bu engine-ə qarşı işlədir. User-agent override (Network conditions və ya device preset) yalnız
          string-i dəyişir, bu da onu sniff kodunu yoxlamaq üçün yaxşı, qalan hər şey üçün yararsız edir. Feature-dən
          istifadə etməzdən əvvəl onu axtar: MDN-in uyğunluq cədvəli və caniuse.com hər engine-in versiyasını və məlum
          bug-larını sadalayır, Baseline nişanı isə xülasə verir. Sonra inkişaf etdirmədiyin engine-lərdə əllə yoxla: Gecko
          üçün Firefox, WebKit üçün Safari (Mac-də və ya real iPhone-da).
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Brauzerləri yox, feature-ləri aşkarla: işlətmək üzrə olduğun obyekti, metodu və ya CSS property-ni yoxla.',
            'CSS-i əvvəl işləyən default ilə yaz, sonra onu @supports içində yaxşılaşdır.',
            'Yeni bir şeyə güvənməzdən əvvəl Baseline və ya caniuse-a bax; “newly available” köhnə versiyalardakı istifadəçiləri yenə əhatə etmir.',
            'Safari-də əllə yoxla: date və form input-ları, overflow içində position: sticky, URL zolağı ilə 100vh, autoplay və audio, köhnə versiyalarda flexbox gap və iOS-dakı hər şey (iOS-da hər brauzer WebKit-dir).',
            'Firefox-da əllə yoxla: scrollbar stilləri, form control-larının görünüşü və MDN-də “Chromium only” işarəli hər feature.',
            'Bir Firefox və bir Safari pəncərəsini yalnız release-dən əvvəl yox, gündəlik işində saxla.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Hamı Chrome və Safari deyir">
            Edge-in UA-sında Chrome, Safari və Edg var (quiz 1); Chrome-unkunda Safari var; iOS-dakı hər brauzer WebKit
            bildirir. <Code>/Safari/</Code> testi Chrome və Edge-ə də uyğun gəlir (quiz 3), ona görə belə qorunan “Safari
            düzəlişləri” hər yerdə işləyir.
          </Trap>
          <Trap title="@supports düzgünlüyü yox, parse-ı yoxlayır">
            Property-ni parse edən, amma onda bug-ı olan brauzer <Code>@supports</Code>-dan keçir. O, feature-in olduğunu
            deyir, Chrome-unku kimi davrandığını yox. Bunun üçün yenə real brauzerdə test lazımdır.
          </Trap>
          <Trap title="iOS bir engine-dir">
            iPhone-da Chrome və Firefox Blink və ya Gecko yox, WebKit işlədir. iOS-da Safari-dəki bug “iOS-da Chrome”-da da
            bug-dır və Android-də Chrome-u test etmək onu əhatə etmir.
          </Trap>
          <Trap title="Console-un göstərdiyi">
            Nümunə localhost:5300-də xidmət olunan kiçik saytdır və headless Edge-də açılır.{' '}
            <Code>page.emulate({'{'} ua {'}'})</Code> <Code>Emulation.setUserAgentOverride</Code>-dır, Network conditions-un
            user-agent sahəsinin arxasındakı çağırış; <Code>page.styles()</Code> isə <Code>CSS.getMatchedStylesForNode</Code>.
            Burada yalnız Chromium işləyir, ona görə çap olunanların heç biri Firefox və ya Safari output-u deyil: Firefox
            string-i sadəcə string-dir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu Edge-də işləyir. Üç UA testi nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Edge-in UA string-i Edg əlavə olunmuş Chrome string-idir, Chrome-unku isə artıq Safari deyir. Hər test true-dur, ona görə heç biri bunun hansı brauzer olduğunu demir."
          />
          <Quiz
            filename="predict.js"
            question="Styles bölməsi .cards üçün hansı rule-ları göstərir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Bu engine-də grid var, ona görə @supports not (display: grid) false-dur və onun float rule-u heç görünmür. :has()-ı dəstəkləyir, ona görə selector() bloku tətbiq olunur və padding rule-u göstərilir. Yalnız tətbiq olunmuş bloklar görünür."
          />
          <Quiz
            filename="predict.js"
            question="Bu PR-ı təsdiq edərdinmi? UA /Safari/-yə uyğun gələndə Safari workaround class-ı əlavə edir."
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Xeyr. Chrome və Edge UA string-lərində Safari saxlayır, ona görə workaround burada, Edge-də və hər Chromium brauzerində işə düşür. Bunun yerinə bug-ı və ya çatışmayan feature-i aşkarla və düzəlişi Safari-nin özündə yoxla."
          />
        </div>
      </Section>
    </Article>
  )
}
