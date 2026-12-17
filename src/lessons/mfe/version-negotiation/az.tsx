import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Which version wins". Technical terms (singleton, share scope, requiredVersion, strictVersion,
 * range, major, package, runtime, build, remote, host, chunk…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Bir library, iki install',
    caption:
      'Hər app-in öz node_modules-u var. Host greet 1.4.0 qurub; webpack build zamanı bu rəqəmi package-in package.json-undan oxuyur.',
  },
  {
    title: 'Cart yeni major-a keçib',
    caption:
      'Cart komandası greet 2.1.0-a yeniləyib. İki komanda, iki release qrafiki: real məhsulda bu qəza deyil, adi vəziyyətdir.',
  },
  {
    title: 'Cart ^2.0.0 istəyir',
    caption:
      "shared greet-i singleton kimi siyahıya alır: bütün səhifə üçün bir nüsxə. requiredVersion cart-ın kodunun yazıldığı range-dir: istənilən 2.x.",
  },
  {
    title: 'Host ^1.0.0 istəyir',
    caption:
      'Host da greet-i singleton kimi paylaşır, amma onun kodu 1.x üçün yazılıb. İki range üst-üstə düşmür: heç bir versiya ikisini birdən ödəyə bilməz.',
  },
  {
    title: 'Hər iki versiya təklif olunur',
    caption:
      'Səhifə başlayanda host share scope-a 1.4.0-ı, cart-ın init-i isə 2.1.0-ı qeyd edir. Hələ heç nə yüklənməyib: bunlar təklifdir, hər birinin fetch yolu ilə.',
  },
  {
    title: 'singleton ən yüksəyini götürür',
    caption:
      'Host greet-i import edir. Singleton olduğu üçün runtime hamı üçün bir versiya seçir və təklif olunanların ən yüksəyini götürür: 2.1.0. Bu host-un range-ini pozur, ona görə xəbərdarlıq edir və davam edir.',
  },
  {
    title: 'Host heç istəmədiyi major-u işlədir',
    caption:
      'Host-un kodu indi greet 2.1.0-ı çağırır. Bunu yalnız console-dakı xəbərdarlıq göstərir; 2.x-in kifayət qədər uyğun olub-olmaması şansa qalır.',
  },
  {
    title: 'Hamı üçün bir nüsxə',
    caption:
      'Cart da eyni 2.1.0-ı alır, singleton-un vəd etdiyi də budur. Host-un 1.4.0-ı təklif olundu, amma heç fetch olunmadı: server-dən yalnız cart-ın greet chunk-ı çıxdı.',
  },
]

export const legend = ['indi işdədir', 'sakit duran fayl və ya ayar', 'yükləndi, seçildi, bir dəfə paylaşıldı', 'təklif olunub və ya tələb ödənməyib', 'təklif olunub, heç yüklənməyib']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Library-ni paylaşan hər app öz versiyasını səhifənin <Term>share scope</Term>-una təklif kimi qoyur. Kod
          library-ni import edəndə runtime təkliflər arasından seçir. Seçimi dörd ayar həll edir: hər tərəfin təklif
          etdiyi <Code>version</Code> (sən təyin etməsən, qurulmuş package.json-dan oxunur), hər tərəfin qəbul etdiyi{' '}
          <Code>requiredVersion</Code> range-i, library-nin <Code>singleton</Code> olub-olmaması və uyğunsuzluğun fatal
          olub-olmaması (<Code>strictVersion</Code>).
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Singleton deyil">
            hər app öz range-inə uyğun gələn ən yüksək təklif olunmuş versiyanı alır. Üst-üstə düşməyən range-lər iki
            nüsxə verir, hər app-ə bir: utility üçün normaldır, React üçün fatal.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="singleton">
            bütün səhifə üçün bir versiya: kim təklif etsə də, ən yüksəyi. Range-i ondan kənarda qalan hər app console-da
            xəbərdarlıq alır və onu yenə də işlədir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="strictVersion">
            bu xəbərdarlığı onu təyin edən app üçün xətaya çevirir. Xəta həmin app library-ni import edəndə atılır, ona
            görə onun kodu heç işləmir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="requiredVersion yoxdur">
            build onu tapa bilmədiyini deyir (adətən app-in package.json dependencies-indən gəlir), runtime-da isə
            istənilən versiya səssizcə qəbul olunur.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Kim qərar verməlidir">
        <p>
          Singleton-da səhifə hər hansı app-in release etdiyi ən yeni versiyanı işlədir. Yəni ən yeni remote növbəti
          deploy-unda host da daxil olmaqla hamını səssizcə yeniləyir. Adi həll singleton-ların versiyalarına bir sahib
          (adətən host) təyin etmək, remote-lara geniş range-lər vermək və yeni major istəyən remote-u razılaşdırılmış
          release kimi qəbul etməkdir. Production-da yuxarıdakı kimi xəbərdarlıq hələ sadəcə çökməmiş real
          uyğunsuzluqdur.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'requiredVersion-u saxla: o, default olaraq package.json-dan gəlir və onsuz heç bir uyğunsuzluq bildirilmir.',
            'Singleton versiya xəbərdarlığını səs-küy yox, bug kimi qəbul et: bir app üçün build olunmadığı kodu işlədir.',
            'Singleton-da kim təklif etsə də, ən yüksək təklif olunmuş versiya qalib gəlir.',
            'strictVersion-u yalnız uyğunsuzluğun həmin app-i dayandırmalı olduğu yerdə işlət; o, xəbərdarlığı atılan xətaya çevirir.',
            'Paylaşılan singleton-u host və remote-larda birlikdə yenilə və ya remote-lar host-un range-ini qəbul etsin.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyər tələlər">
        <Traps>
          <Trap title="Host yox, ən yüksək versiya qalib gəlir">
            Versiyaları dəyişdirsən (host 2.1.0, cart 1.4.0) yenə 2.1.0 yüklənir, bu dəfə host-dan, xəbərdarlıq isə cart-ı
            adlandırır. Host olmaq app-ə heç bir üstünlük vermir.
          </Trap>
          <Trap title="strictVersion sınacaq tərəfə aiddir">
            Nümunədə <Code>strictVersion</Code>-u cart-da təyin etmək heç nəyi dəyişmir: 2.1.0 cart-ın range-ini ödəyir.
            Yalnız host-un tələbi ödənmir, ona görə onu xətaya yalnız host-un flag-i çevirə bilər, quiz 2-də olduğu kimi.
          </Trap>
          <Trap title="İki nüsxə həmişə pis deyil">
            <Code>singleton</Code> olmadan quiz 1 hər iki versiyanı yükləyir və hər app istədiyini alır. State-siz library
            üçün bu düzgündür, byte-lar bahasına. React üçün isə{' '}
            <LessonLink course="mfe" slug="shared-singletons">
              iki nüsxə bug-ını
            </LessonLink>{' '}
            geri qaytarır.
          </Trap>
          <Trap title="Console nəyi göstərir">
            Nümunə real webpack 5 və <Code>@module-federation/enhanced</Code> ilə build olunur, :3000 (host) və :3001
            (cart) üzərində verilir və headless Edge-də açılır. <Code>greet</Code> hər app-in öz node_modules-una fərqli
            versiyada yazılmış iki fayllıq package-dir. Xəbərdarlığın sonundakı artıq <Code>)</Code> runtime-ın öz
            mesajındadır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Versiyalar və range-lər eynidir, amma heç bir app greet-i singleton etmir. Hər app hansı versiyanı alır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Hər biri öz range-inə uyğun ən yüksək təklif olunmuş versiyanı alır: host 1.4.0, cart 2.1.0. Xəbərdarlıq yoxdur, səhifədə isə greet-in iki nüsxəsi var."
          />
          <Quiz
            filename="predict.js"
            question="Host strictVersion: true əlavə edir. Səhifə nə çap edir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Runtime yenə 2.1.0-ı seçir, host-un strict range-i isə onu rədd edir, ona görə import xəta atır. Host-un bootstrap-ı heç işləmir, cart da heç mount olunmur."
          />
          <Quiz
            filename="predict.js"
            question="Bu PR-ı təsdiqləyərdinmi? O, console xəbərdarlığı getsin deyə hər iki config-dən requiredVersion-u silir."
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Xeyr. Runtime xəbərdarlığı yox oldu, amma host yenə greet 2.1.0 işlədir və indi bunu heç nə bildirmir. Əvəzində hər iki build xəbərdarlıq edir. Mesajı yox, versiyaları düzəlt."
          />
        </div>
      </Section>
    </Article>
  )
}
