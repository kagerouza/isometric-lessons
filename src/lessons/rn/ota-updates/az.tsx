import type { StepCopy } from '../../../components/LessonPlayer'
import {
  Article,
  Code,
  KeyItem,
  KeyList,
  LessonLink,
  Rules,
  Section,
  Term,
  Trap,
  Traps,
} from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Over-the-air updates". Technical terms (OTA update, binary, bundle, native module, runtime
 * version, runtimeVersion, fingerprint, store, crash, rollout…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'İki binary istifadədə',
    caption:
      'Tətbiqin 1.1 versiyası native barcode scanner əlavə etdi, ona görə store-lardan yeni binary kimi keçdi. Çox telefon hələ də 1.0 işlədir: insanlar tətbiqləri gec yeniləyir, ya da heç yeniləmir.',
  },
  {
    title: 'Native modulları binary müəyyən edir',
    caption:
      'Native kod binary-yə compile olunur. Launch-da A telefonunda Scanner modulu yoxdur, B-də var. JavaScript yeniləməsi native kod əlavə edə bilməz.',
  },
  {
    title: 'JS 1.1-ə scanner lazımdır',
    caption:
      '1.1 JavaScript-i modulu TurboModuleRegistry.getEnforcing ilə istəyir, binary-də olmasa o throw edir. O JS binary 1.1 üçün yazılıb.',
  },
  {
    title: 'Hər telefona OTA yeniləməsi',
    caption:
      'Over-the-air servis (EAS Update, CodePush) store-u keçir: hər telefon ən yeni bundle-ı yükləyir və növbəti launch-da işlədir. Burada hər telefon JS 1.1 alır.',
  },
  {
    title: 'A telefonu çökür',
    caption:
      'Binary 1.0 1.1 üçün yazılmış JavaScript-i işlədir. getEnforcing Scanner tapmır və React Native-in öz error-unu throw edir: modul tapılmadı. Real tətbiqdə, launch-da, bu crash-dir.',
  },
  {
    title: 'B telefonu qaydasındadır',
    caption: 'Binary 1.1-də modul var və scan işləyir. Öz yenilənmiş telefonunda test etmək yalnız bu sətri göstərir.',
  },
  {
    title: 'Runtime-ı uyğunlaşdır',
    caption:
      'Düzəliş runtime version-dur: hər yeniləmə hansı native runtime üçün build olunduğunu deyir, telefon isə yalnız öz runtime-ı üçün olanları alır. Expo onu runtimeVersion adlandırır.',
  },
  {
    title: 'A telefonu öz JS-ini saxlayır',
    caption:
      'A telefonu runtime 1.0-dadır, ona görə yeniləməni keçir və JS 1.0-ı işlətməyə davam edir. Scanner-i store-dan binary 1.1-i quraşdıranda alır.',
  },
  {
    title: 'B telefonu yenilənir',
    caption: 'B telefonu uyğun gəlir, JS 1.1-i alır və scan edir. Eyni yeniləmə, crash yoxdur.',
  },
  {
    title: 'Runtime native kodla dəyişməlidir',
    caption:
      'Yoxlama yalnız label qədər yaxşıdır. Hər native dəyişiklik (modul, permission, SDK yeniləməsi) yeni runtime version tələb edir; Expo-nun fingerprint policy-si onu native fayllardan hesablayır.',
  },
]

export const legend = [
  'indi işləyir / yolda olan yeniləmə',
  'quraşdırılıb, sakit',
  'işləyir / düzəliş',
  'crash / pis rollout',
  'yoxdur',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          React Native tətbiqi ayrı-ayrı göndərilən iki şeydir: App Store və Google Play-dən keçən native binary, və
          onun içində işləyən JavaScript bundle. Over-the-air yeniləmələr store release-i olmadan bundle-ı əvəz edir.{' '}
          <Term>Bundle dəyişə bilər; onun işlədiyi binary isə istifadəçinin quraşdırdığı kimi qalır</Term>, və
          istifadədəki telefonlar eyni anda çox binary versiyası işlədir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Yalnız binary-nin dəyişə bildiyi">
            native modullar və onların metodları, permission-lar, React Native və SDK versiyaları, ikonlar, splash
            ekranları və Info.plist və ya AndroidManifest-dəki hər şey.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="OTA yeniləməsinin dəyişə bildiyi">
            JavaScript və asset-lər: ekranlar, məntiq, mətn, style-lar, şəkillər, yalnız binary-də artıq olan native
            kodu çağırdıqca.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Runtime version">
            native tərəf üçün label. Hər yeniləmə birini daşıyır, telefon isə yalnız özününkü üçün olan yeniləmələri
            alır. Expo-da bu <Code>runtimeVersion</Code>-dur; <Code>fingerprint</Code> policy-si onu native fayllardan
            hesablayır ki, unudulmasın.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Uyğunsuzluq nə edir">
            JavaScript binary-də olmayan native modulu istəyir: <Code>getEnforcing</Code> throw edir, launch-dakı throw
            isə köhnə binary olan hər telefonda crash-dir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Hər native dəyişikliklə runtime version-u dəyiş, və ya fingerprint-ə hesablat; native dəyişikliyi heç vaxt əllə uyğun kimi label-lama.',
            'Native funksiyaları əvvəlcə store-dan göndər; OTA yeniləməsi onları sonra yeni binary-si olan telefonlar üçün aça bilər.',
            'Olmaya bilən native modul üçün getEnforcing yox, TurboModuleRegistry.get və fallback işlət.',
            'Yeniləmələri əvvəlcə istifadəçilərin kiçik hissəsinə göndər və hamıya keçməzdən əvvəl crash rate-lərə bax.',
            'Yeniləməni yalnız öz telefonunda yox, hədəflədiyi ən köhnə binary-də test et.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Label vəddir">
            Runtime version yoxlaması yalnız native kod dəyişəndə version da dəyişirsə işləyir. Eyni branch-da əlavə
            olunan modulu çağıran 1.0 label-lı yeniləmə hər 1.0 telefonunu çökdürür (quiz 1).
          </Trap>
          <Trap title="Crash-i daşımaq onu düzəltmək deyil">
            <Code>getEnforcing</Code>-i sonra, handler-də çağırmaq tətbiqin açılmasına imkan verir, amma ilk toxunuşda
            çökür (quiz 3). Modulu <Code>get</Code> ilə yoxla və fallback təklif et (quiz 2).
          </Trap>
          <Trap title="Sənin telefonun yenidir">
            Developer-lər və tester-lər ən yeni binary-ni işlədir, ona görə uyğunsuzluq onların telefonlarında heç vaxt
            görünmür. O, yeniləməyən istifadəçilərin telefonlarında görünür.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə React Native 0.89-un real JavaScript-ini Jest altında işlədir; <Code>TurboModuleRegistry</Code> və onun
            error mesajı React Native-in özününküdür. Hər binary-nin native modulları test setup-ın{' '}
            <Code>NativeModules</Code>-ına əlavə olunaraq modelləşdirilib, OTA servisi isə bir neçə sətirdə
            modelləşdirilib; telefon və store yoxdur. Web-də eyni problem{' '}
            <LessonLink course="ship" slug="two-versions-at-once">
              Two versions at once
            </LessonLink>{' '}
            dərsindədir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.jsx"
            question="Bu pull request-i approve edərdinmi? O, checkout hotfix-ini runtimeVersion 1.0 ilə OTA yeniləməsi kimi göndərir, ona görə onu yalnız 1.0 telefonları alır. Eyni branch native tərəfdə əlavə olunan Haptics modulunu da işlədir. 1.0 telefonunda nə olur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Çökür. Runtime yoxlaması keçir, çünki label 1.0 deyir, amma binary 1.0 Haptics olmamışdan əvvəl build olunub. Native dəyişikliklərə yeni binary və yeni runtime version lazımdır; hotfix-i Haptics çağırışı olmadan göndər."
          />
          <Quiz
            filename="predict.jsx"
            question="Eyni JS bundle binary 1.0-da (Scanner yoxdur) və 1.1-də işləyir. Scan düyməsi hər birində nə edir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="get throw etmək əvəzinə null qaytarır, ona görə 1.0 kodu yazmağa keçir, 1.1 isə scan edir. Bir bundle iki binary-yə belə xidmət edə bilər."
          />
          <Quiz
            filename="predict.jsx"
            question="1.1 bundle-ını yazmağın iki yolu, ikisi də binary 1.0-da işləyir. Hər biri başlayır, sonra istifadəçi Scan-a toxunur. Nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="eager başlanğıcda, heç bir ekrandan əvvəl throw edir. lazy home screen-i göstərir, sonra toxunuşda throw edir. getEnforcing-i sonra çağırmaq yalnız crash-i daşıyır; fallback ilə get onu aradan qaldırır."
          />
        </div>
      </Section>
    </Article>
  )
}
