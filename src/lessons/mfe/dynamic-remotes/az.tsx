import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Choosing remotes at runtime". Technical terms (remote, host, manifest, build, deploy, runtime,
 * entry, chunk, prod, beta…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Bir config, iki deploy',
    caption:
      'cart/ və beta/ bir webpack config-i paylaşır, ona görə hər ikisi ./Cart açan cart adlı container-dir. Yalnız kod fərqlidir: prod :3001-də, növbəti versiya :3002-də.',
  },
  {
    title: 'Host heç bir remote adlandırmır',
    caption:
      'Host config-ində ad var, başqa heç nə: remote yox, URL yox. Plugin yenə federation runtime-ı build-ə qoyur, ona görə kod sonradan öyrəndiyi remote-ları yükləyə bilir.',
  },
  {
    title: 'Səhifə başlayanda manifest-i oxu',
    caption:
      'bootstrap.js öz server-indən /remotes.json-u fetch edir: { name, entry } siyahısı. Orada hansı faylın durduğunu host build olunanda yox, deploy zamanı həll edirlər.',
  },
  {
    title: 'Siyahıdakını register et',
    caption:
      'registerRemotes siyahını runtime-a verir: statik remotes config-inin build zamanı doldurduğu eyni cədvələ. Hələ heç nə fetch olunmur: yalnız adlar və ünvanlar yazılır.',
  },
  {
    title: 'URL-lə yox, adla yüklə',
    caption:
      "loadRemote('cart/Cart') cart adını axtarır, həmin entry-ni, sonra Cart chunk-ını fetch edir və module-u qaytarır. Kod hansı module olduğunu deyir; manifest isə harada olduğunu.",
  },
  {
    title: 'Hər mühitin deploy-u manifest yazır',
    caption:
      'Driver deploy pipeline-ı oynayır: remotes.json-u host-un dist-inə yazır, cart-ı bu və ya digər port-a yönəldir. Host-un JavaScript-i yenidən build olunmur, toxunulmur.',
  },
  {
    title: 'Beta səhifəsi beta cart-ı yükləyir',
    caption:
      'Beta manifest-i yerində olanda səhifə remotes.json-u, sonra :3002-dən remoteEntry.js-i və Cart chunk-ını fetch edir və beta build-ini göstərir.',
  },
  {
    title: 'Eyni build, prod manifest-i',
    caption:
      'Prod deploy-u başqa manifest yazır və səhifə reload olunur. Eyni main.js indi cart-ı :3001-dən yükləyir. Beta-nı prod-a keçirmək rebuild yox, manifest dəyişikliyidir.',
  },
  {
    title: 'Build-də ünvan yoxdur',
    caption:
      'Driver host-un main.js-ini fetch edir və orada heç bir :300x ünvanı tapmır. Bir artifact hər mühitdə işləyir; onlar arasında yalnız remotes.json fərqlənir.',
  },
]

export const legend = ['indi işdədir', 'sakit duran fayl və ya ayar', 'yükləndi, işlədi, göründü', 'app-lar arasında keçir', 'build olunub, burada istifadə olunmur']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Statik <Code>remotes</Code> yazısı remote-un URL-ini host-un build-inə yazır. Bu, build-i bir mühitə bağlayır:
          staging, prod və hər preview öz host build-ini tələb edərdi. <Term>Dinamik remote-larla</Term> build-də yalnız
          federation runtime olur. Səhifə başlayanda o <Term>manifest</Term>-i oxuyur (burada deploy-un host-un
          faylları yanına yazdığı JSON faylı), siyahıdakıları register edir və module-ları adla yükləyir. Bir dəfə build
          et, sonra remote-ları hər mühit üçün seç.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Manifest">
            <Code>{'{ name, entry }'}</Code> siyahısı. Bu kod yox, konfiqurasiyadır: hər mühitin deploy-u özününkünü
            yazır, dəyişmək üçün build lazım deyil.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="registerRemotes">
            runtime-ın remote cədvəlini doldurur, statik config-in doldurduğu eyni cədvəli. Heç nə fetch etmir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="loadRemote('cart/Cart')">
            adı axtarır, entry-ni və chunk-ı fetch edir, module-u qaytarır (bacarmasa reject edir).
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Ünvan data-dır">
            <Code>main.js</Code>-də URL yoxdur. Cart-ı yeni server-ə köçürmək və ya beta-nı prod-a keçirmək bir JSON
            faylının dəyişməsidir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Manifest haradan gəlir">
        <p>
          Nümunə onu host-un öz origin-indən verir, ona görə CORS lazım deyil və o, host-un deploy-u ilə dəyişir.
          Komandalar onu istifadəçiyə görə cavab verən kiçik service-də də saxlayır: canary-lər və müştəriyə görə remote-lar
          belə işləyir, istifadəçilərin 10%-i yeni build-ə yönələn <Code>entry</Code> alır. Onu nə versə də, caching-i
          qısa saxla, <Code>remoteEntry.js</Code> ilə eyni səbəbdən (bax:{' '}
          <LessonLink course="mfe" slug="deploys-and-caching">
            deploy-lar və caching
          </LessonLink>
          ): cache-dəki manifest köhnə build-ə işarə etməyə davam edir. <Code>loadRemote</Code> promise olduğu üçün
          çatışmayan və ya çökmüş remote tuta biləcəyin reject-dir; bu,{' '}
          <LessonLink course="mfe" slug="remote-down">
            növbəti dərsin
          </LessonLink>{' '}
          mövzusudur.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Host-u bir dəfə build et, remote-ları hər mühit üçün build config-indən yox, manifest-dən seç.',
            'Manifest-i runtime-da fetch et; onu bundle-a import etmək ünvanları yenə build-ə yazır.',
            'Hər remote-u ilk loadRemote-dan əvvəl register et; sonra dəyişmək üçün { force: true } ver və xəbərdarlıq gözlə.',
            'Kodda adla yüklə (cart/Cart); URL-ləri yalnız manifest-də saxla.',
            'Manifest-ə qısa caching ver və uğursuz loadRemote-u emal olunmalı adi nəticə kimi qəbul et.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyər tələlər">
        <Traps>
          <Trap title="İkinci dəfə register səssizdir">
            Artıq olan ad üçün ikinci <Code>registerRemotes</Code> <Code>{'{ force: true }'}</Code> verməsən heç nə
            etmir: nə xəta, nə xəbərdarlıq (quiz 1). <Code>force</Code> ilə entry-ni əvəz edir və bunun gözlənilməz
            xətalara səbəb ola biləcəyi barədə xəbərdarlıq edir.
          </Trap>
          <Trap title="Nisbi entry səhifəyə görə həll olunur">
            <Code>http</Code> ilə başlamayan <Code>entry</Code> manifest-in yox, səhifənin origin-inə görə həll olunur.
            Manifest-i başqa server saxlayırsa, tam URL-lər yaz.
          </Trap>
          <Trap title="Console nəyi göstərir">
            Hər app real webpack 5 və <Code>@module-federation/enhanced</Code> ilə build olunub, kiçik statik server-lə
            verilir və headless Edge-də açılır. Driver-dəki <Code>write('host/dist/remotes.json', …)</Code> deploy
            addımını təmsil edir: host-un build olunmuş fayllarının yanına fayl qoyur və heç nəyi rebuild etmir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Host cart-ı iki dəfə register edir: əvvəl prod, sonra beta. Səhifə hansı build-i göstərir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Birinci register qalib gəlir. { force: true } olmadan registerRemotes artıq tanıdığı adı ötürür və bu barədə heç nə demir, ona görə beta URL-i heç istifadə olunmur."
          />
          <Quiz
            filename="predict.js"
            question="Manifest remote-u basket adlandırır, kod isə cart/Cart yükləyir. Nə baş verir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="loadRemote cart adlı remote tapmır, ona görə :3001-ə heç bir request getməzdən əvvəl RUNTIME-004 ilə reject edir. Koddakı ad və manifest-dəki ad müqavilədir."
          />
          <Quiz
            filename="predict.js"
            question="Bu PR-ı təsdiqləyərdinmi? remotes.json-u fetch etmək əvəzinə import edir. Prod nə göstərir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Xeyr. import JSON-u host build olunanda bundle-a köçürür, ona görə mənbə faylındakı beta ünvanı hər yerə gedir, deploy-un yazdığı prod manifest-i isə heç oxunmur. Bir request qənaət, mühitlər itirildi."
          />
        </div>
      </Section>
    </Article>
  )
}
