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
 * Azerbaijani copy for "Storage and secrets". Technical terms (AsyncStorage, Keychain, Keystore, token, key, bundle,
 * build, bytecode, string table, env variable, backup, server…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Daxil ol, token-i saxla',
    caption:
      'İstifadəçi daxil olur və tətbiq session token-i alır. O, restart-dan sonra da qalmalıdır, ona görə kod onu adi key-value store olan AsyncStorage ilə saxlayır.',
  },
  {
    title: 'AsyncStorage adi fayldır',
    caption:
      'AsyncStorage JSON-u tətbiqin qovluğuna yazır; real olanı iOS-da fayl, Android-də SQLite işlədir. Heç nə şifrələnmir: token orada mətn kimi durur.',
  },
  {
    title: 'Env variable-da key',
    caption:
      'Ödəniş çağırışına API key lazımdır. O, .env-dəki EXPO_PUBLIC_PAY_KEY-dən gəlir, ona görə mənbə kodunda və repository-də yoxdur.',
  },
  {
    title: 'Build onu inline edir',
    caption:
      'Tətbiqin runtime-da oxuduğu variable tətbiqdə olmalıdır. Bundler göndərdiyi JavaScript-də process.env.EXPO_PUBLIC_PAY_KEY-i "sk_live_42" string-i ilə əvəz edir.',
  },
  {
    title: 'Hermes string-i saxlayır',
    caption:
      'React Native-in real Hermes compiler-i JavaScript-i bytecode-a çevirir. Bytecode şifrələmə deyil: string literal-lar olduğu kimi string table-a düşür.',
  },
  {
    title: 'Faylları olan hər kəs ikisini də oxuyur',
    caption:
      'Tətbiqin fayllarını telefon backup-ı, root olunmuş telefon və ya yüklənmiş tətbiqi olan hər kəs kimi axtar: token oxunur, key isə bundle-dadır.',
  },
  {
    title: 'Token-lər Keychain-ə',
    caption:
      'Token üçün düzəliş: iOS-da Keychain, Android-də Keystore, expo-secure-store və ya react-native-keychain kimi kitabxana ilə. OS onu tətbiqin fayllarından kənarda şifrələyir.',
  },
  {
    title: 'Key-lər server-ində qalır',
    caption:
      'Key üçün düzəliş: tətbiq öz server-ini çağırır, key server-dədir və ödəniş provider-ini o çağırır. Bundle-da yalnız /api/charge yolu var.',
  },
  {
    title: 'Oxunan heç nə yoxdur',
    caption: 'Eyni axtarış heç birini tapmır: tətbiqin fayllarında token yox, bundle-da key yox.',
  },
  {
    title: 'PUBLIC public deməkdir',
    caption:
      'Expo bu variable-ları səbəbsiz EXPO_PUBLIC_ adlandırmır: bundle-dakı hər şey hər istifadəçiyə gedir. Orada yalnız public olmalı, tətbiq və ya domain ilə məhdudlaşdırılmış key-lər olmalıdır.',
  },
]

export const legend = [
  'indi işləyir',
  'sakit',
  'təhlükəsiz saxlanıb / düzəliş',
  'faylları olan hər kəs oxuya bilər',
  'yoxdur',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Mobil tətbiq sənin idarə etmədiyin cihazda işləyir, və <Term>onda göndərdiyin hər şeyi, öz qovluğuna yazdığı
          hər şeyi cihazı və ya yükləməni əldə edən oxuya bilər</Term>: telefon backup-ı, root və ya jailbreak olunmuş
          telefon, ya da laptop-da açılmış tətbiq paketi. Gizli görünən, amma gizli olmayan iki yer AsyncStorage və
          JavaScript bundle-dır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="AsyncStorage">
            adi key-value store: iOS-da fayl, Android-də SQLite, şifrələmə yoxdur. Ayarlar və cache data üçün yaxşıdır,
            token-lər və şəxsi data üçün yox.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Keychain və Keystore">
            OS-un cihaza bağlı şifrəli store-ları. Onlara <Code>expo-secure-store</Code> və ya{' '}
            <Code>react-native-keychain</Code> ilə çat; session və refresh token-lərini ora qoy.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Bundle">
            JavaScript-inin işlətdiyi hər string ondadır, bundler-in <Code>EXPO_PUBLIC_</Code> və ya{' '}
            <Code>react-native-config</Code> variable-larından inline etdiyi dəyərlər də. Hermes bytecode onları string
            table-da saxlayır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Server">
            gizli key sənin işlətdiyin server-də qalır. Tətbiq istifadəçinin token-ini göndərir; server onu yoxlayır və
            provider-i key ilə çağırır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Token-ləri və şəxsi hər şeyi Keychain və ya Keystore-da saxla, heç vaxt AsyncStorage-də yox.',
            'Tətbiqdəki hər dəyəri public say. Tətbiqin runtime-da ehtiyac duyduğu key tətbiqdədir.',
            'Gizli key-ləri server-ində saxla və onu tətbiqdən çağır; yalnız public olmalı, app id, bundle id və ya domain ilə məhdudlaşdırılmış key-ləri göndər.',
            'Encoding-ə və ya obfuscation-a güvənmə: key-i decode edən kod onunla birlikdə gedir.',
            'Sign-out-da token-ləri secure storage-dən sil, qısa ömürlü access token və refresh token-ə üstünlük ver.',
            'Review edəndə secret-i mənbədə yox, build olunmuş bundle-da axtar: .env-dən gələn variable repo-da yoxdur, tətbiqdə isə var.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="“O .env-dədir, kodda yox”">
            Bu key-i git-dən kənarda saxlayır, bu yaxşıdır. Bundler isə onun dəyərini yenə tətbiqə yazır (quiz 1).
          </Trap>
          <Trap title="Encoding gizlətmək deyil">
            Base64 string-i görmək və bir sətirdə decode etmək asandır; tətbiqin özünün decode edə bildiyi hər şey də
            belədir (quiz 2).
          </Trap>
          <Trap title="Compiler nəyi atır">
            Comment-lər, heç vaxt işlədilməyən kod və <Code>if (__DEV__)</Code> blokları release bundle-da yoxdur.
            Runtime yoxlamasının, məsələn feature flag-in arxasındakı key qalır (quiz 3).
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə React Native 0.80-in test setup-ı ilə Jest altında işləyir. Heç bir kitabxana quraşdırılmadığı üçün
            AsyncStorage və Keychain modelləşdirilib; model AsyncStorage real olan kimi adi JSON yazır. Build realdır:
            esbuild variable-ı inline edir, React Native-in öz Hermes compiler-i isə release build-lər kimi{' '}
            <Code>-O</Code> ilə axtarılan bundle-ı yaradır. Server tərəfində eyni qaydalar{' '}
            <LessonLink course="sec" slug="secrets">
              Secrets
            </LessonLink>{' '}
            dərsindədir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.jsx"
            question="Bu pull request-i approve edərdinmi? O, maps key-ini .env-ə köçürür ki, repository-də və tətbiqdə olmasın. Key release bundle-dadırmı?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Bəli, ona görə təsvir yarıdan düzdür. .env key-i git-dən kənarda saxlayır, amma EXPO_PUBLIC_ variable-ları build zamanı bundle-a inline olunur. Maps key-i tətbiqə məhdudlaşdırılıbsa public ola bilər; gizli key isə server-inə köçməlidir."
          />
          <Quiz
            filename="predict.jsx"
            question="Bunu approve edərdinmi? Key indi mənbədə base64-encoded-dir. Açıq key bundle-dadırmı, və ondakı base64 string-ləri nəyə decode olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Açıq mətn yoxdur, amma encode olunmuş string string table-dadır və dərhal key-ə decode olunur. Xeyr: encoding onu grep-dən gizlədir, baxan adamdan yox."
          />
          <Quiz
            filename="predict.jsx"
            question="Mənbənin dörd versiyasının hər biri key-i çəkir. hermesc -O ilə release build-dən sonra hansılarında o qalır?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Yalnız runtime yoxlamasının arxasındakında. Comment-lər bytecode-a çatmır, optimizer işlədilməyən constant-ı silir, release build-də __DEV__ false-dur, ona görə o blok silinir. Date.now() < 0 build zamanı həll oluna bilmir, ona görə kod və onun key-i göndərilir."
          />
        </div>
      </Section>
    </Article>
  )
}
