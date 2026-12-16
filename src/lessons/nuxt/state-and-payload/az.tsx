import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "State and the payload". Technical terms (state, payload, useState, ref, request, setup,
 * hydration, mismatch, serialize…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Module səviyyəsində ref',
    caption:
      'useCart fayl ilk dəfə import olunanda bir dəfə yaradılan ref qaytarır. Server-də bu, hər server prosesinə bir dəfə deməkdir və useCart-ı çağıran hər request eyni array-i alır.',
  },
  {
    title: 'useState: hər request-ə bir',
    caption:
      'Key ilə useState dəyəri cari request-in Nuxt app-ı daxilində yaradır. Hər request öz boş mine-ı ilə başlayır və dəyər brauzer üçün saxlanılır.',
  },
  {
    title: 'Birinci request',
    caption: 'Birinci request hər iki array-ə tea əlavə edir. Hər ikisi tea render edir; hələlik aralarında fərq yoxdur.',
  },
  {
    title: 'İkinci request birincini görür',
    caption:
      'Növbəti request jam əlavə edir. mine yeni array-dir, ona görə jam saxlayır. shared isə əvvəlki request-dən tea-nı hələ də saxlayır: real server-də bu, başqa istifadəçinin data-sıdır.',
  },
  {
    title: 'useState payload-a düşür',
    caption:
      'Hər useState dəyəri səhifəyə, Nuxt-un hydrate etməzdən əvvəl oxuduğu script tag-ına serialize olunur. devalue işlədir, ona görə Date və ya Set string kimi yox, Date və Set kimi gəlir.',
  },
  {
    title: 'Brauzer səhifəni açır',
    caption:
      '/?add=egg-i açmaq əvvəlcə server-də render edir: shared tea jam egg olur, mine egg-dir. Payload mine, seen və tags-ı daşıyır; module ref onun içində yoxdur.',
  },
  {
    title: 'Brauzerin öz module-u var',
    caption:
      'Setup brauzerdə yenidən işləyir. Onun module ref-i təzə boş array-dir, ona görə shared server-in render etdiyi yox, sadəcə egg-dir. Mətn fərqlənir və hydration mismatch bildirir.',
  },
  {
    title: 'Setup side effect-ləri iki dəfə işləyir',
    caption:
      'mine payload-dan artıq egg ilə gəldi, brauzerin setup-ı isə egg-i yenə push edir. useState dəyərləri daşıyır; setup kodunun hər iki tərəfdə işləməsinin qarşısını almır.',
  },
  {
    title: 'Date və Set yolu sağ çıxır',
    caption:
      'onMounted yalnız brauzerdə işləyir. seen hələ də Date-dir, tags isə Set: devalue onları payload-dan yenidən qurdu. Adi JSON payload hər ikisini string-ə və ya {}-ə çevirərdi.',
  },
  {
    title: 'Hər request-ə, payload-da, bir dəfə',
    caption:
      'Səhifə brauzerin hesabladığını göstərir. Server state-ini module dəyişənlərində yox, useState-də (və ya Pinia-da) saxla və setup-ı hər iki tərəfdə işləməyə təhlükəsiz et.',
  },
]

export const legend = ['işdə olan state və ya request', 'dayanmış state, payload-da', 'nəzərdə tutulduğu kimi gəldi', 'sızdı, iki dəfə əlavə olundu, mismatch', 'iştirak etmir']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Nuxt səhifəsi setup-ını iki dəfə işlədir: bir dəfə server-də HTML yaratmaq üçün, bir dəfə brauzerdə onu hydrate
          etmək üçün. İki işləmə fərqli proseslərdədir, ona görə state-i <Term>o biri tərəfə daşımaq</Term> lazımdır.
          Payload budur: Nuxt hər <Code>useState</Code> dəyərini (və hər <Code>useFetch</Code> nəticəsini) səhifəyə
          serialize edir, brauzer isə boş başlamaq əvəzinə ondan başlayır. Server prosesi isə bütün istifadəçilərə xidmət
          edir, ona görə module səviyyəsindəki hər şey hamısı arasında paylaşılır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Module səviyyəli ref">
            server prosesinə bir: request-lər və istifadəçilər arasında paylaşılır və heç vaxt brauzerə göndərilmir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="useState(key)">
            hər request-ə bir, key-ə görə: eyni key ilə hər çağırış eyni ref-i alır və dəyər payload-da gedir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="devalue">
            payload formatı. Date, Set, Map, BigInt, təkrarlanan və dairəvi reference-lər sağ qalır; class instance-ları
            və funksiyalar isə yox.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Setup hər iki tərəfdə işləyir">
            payload effect-ləri yox, dəyərləri bərpa edir: setup-da state-i dəyişən kod brauzerdə yenidən işləyir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Server-də işləyən heç nədə (composable-lar, util-lər, server kodu) istifadəçiyə aid data-nı module səviyyəli dəyişəndə saxlama.',
            'Component-lər arasında paylaşılan state üçün unikal, aydın key ilə useState və ya Pinia store işlət (Nuxt-da o da hər request-ə birdir).',
            'useState-ə yalnız adi data qoy: object, array, Date, Map, Set. Class-ın data-sını saxla, instance-ı lazım olan yerdə yenidən qur.',
            'Setup-ın yuxarısında request-dən gələn state-i dəyişmə (push, artırma): bunu yalnız server-də et və ya dəyəri hesabla.',
            'Payload-ı kiçik saxla: useState-dəki hər şey HTML-in içində hər ziyarətçiyə göndərilir.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Sənin maşınında işləyir">
            Dev-də bir nəfər klikləyəndə module səviyyəli ref istifadəçiyə aid state kimi görünür. O, yalnız iki istifadəçi
            eyni server prosesinə gələndə sızır, production-da isə məhz bu baş verir.
          </Trap>
          <Trap title="Birinci initializer qalib gəlir">
            Bu request-də nəsə artıq <Code>count</Code> yaradıbsa, <Code>useState(&apos;count&apos;, () =&gt; 5)</Code>{' '}
            heç nə etmir: ikinci initializer heç vaxt işləmir. Təsadüfən eyni key seçən iki component bir dəyəri paylaşır.
          </Trap>
          <Trap title="Class instance-ları render-i sındırır">
            <Code>useState</Code>-ə <Code>new Money(450)</Code> qoymaq bütün request-i server-də 500 və{' '}
            <Code>DevalueError: Cannot stringify arbitrary non-POJOs</Code> ilə uğursuz edir. Əvəzinə{' '}
            <Code>{'{ cents: 450 }'}</Code> saxla. Pinia-nın da eyni limiti var;{' '}
            <LessonLink course="vue" slug="ssr-and-hydration">
              Vue hydration dərsi
            </LessonLink>{' '}
            mismatch-ləri ümumilikdə göstərir.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə real Nuxt 4.7 ilə build olunur (production build); iki request HTML-i oxuyur, sonra headless Edge
            üçüncünü açır. <Code>browser · </Code> sətirləri Edge-də işləyib. Production build yalnız{' '}
            <Code>Hydration completed but contains mismatches.</Code> çap edir, hansı mətnin fərqləndiyini yox: dev build
            daha çox deyərdi. Qalanını driver, <Code>run.js</Code> çap edir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu useUser-i approve edərdinmi? Ana səhifəni request edir, sonra Ben. Hər biri nə görür?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. user module səviyyəli ref-dir, ona görə server onu request-lər arasında saxlayır. Ana-nın request-i onu doldurur, Ben-in request-i isə user-in artıq dəyəri olduğu üçün cookie-ni ötürür: Ben ana görür. Hər request-in özününkü olsun deyə useState('user', …) işlət."
          />
          <Quiz
            filename="predict.js"
            question="A və B hər ikisi fərqli başlanğıc dəyərlərlə useState('count') çağırır. Nə render olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Çağırış yox, key qərar verir. A birinci işləyir və count-u 0 kimi yaradır; B eyni ref-i alır və onun initializer-i heç vaxt işləmir. Əlaqəsiz state-ə fərqli key-lər ver."
          />
          <Quiz
            filename="predict.js"
            question="Server useState-ə Map qoyur. Hydration-dan sonra brauzer nə log edir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Payload devalue ilə serialize olunur, o da Map-i Map kimi yenidən qurur. JSON.stringify onu {}-ə çevirərdi və get uğursuz olardı."
          />
        </div>
      </Section>
    </Article>
  )
}
