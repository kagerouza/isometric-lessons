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
 * Azerbaijani copy for "The keyboard and two platforms". Technical terms (Platform, Platform.select, keyboard event,
 * KeyboardAvoidingView, behavior, padding, frame, layout, listener, window, adjustResize, edge-to-edge…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Bir fayl, iki platforma',
    caption:
      'Platform.select tətbiqin işlədiyi OS üçün dəyəri qaytarır. Burada: iOS-da padding, Android-də behavior yoxdur, çünki orada sistem klaviatura üçün window-u kiçildir.',
  },
  {
    title: 'Hansı OS?',
    caption:
      'Platform.OS tətbiq başlayanda təyin olunan adi string-dir. Buradakı console iOS run-ıdır; son addım eyni faylın Android kimi işlədilməsini göstərir.',
  },
  {
    title: 'Will və Did',
    caption:
      'keyboardWillShow klaviatura sürüşüb gəlməzdən əvvəl, keyboardDidShow isə sonra işləyir. Android yalnız Did event-lərini göndərir, ona görə keyboardWillShow-u gözləyən kod orada heç vaxt işləmir.',
  },
  {
    title: 'View öz frame-ini öyrənir',
    caption:
      'Native view-u yerləşdirir: o, 844 px-lik ekranı doldurur. KeyboardAvoidingView bu frame-i saxlayır, çünki onu klaviaturanın yuxarı kənarının düşdüyü yerlə müqayisə edəcək.',
  },
  {
    title: 'Klaviatura görünür',
    caption:
      'iOS-da əvvəl klaviaturanın son frame-i ilə Will gəlir, sonra Did. KeyboardAvoidingView Will-ə qulaq asır ki, klaviaturanın öz animasiyası ilə eyni vaxtda hərəkət edə bilsin.',
  },
  {
    title: 'Padding: üst-üstə düşən hissə',
    caption:
      'Klaviaturanın yuxarısı y 508-dədir, view isə 844-də bitir, ona görə onlar 336 px üst-üstə düşür. paddingBottom: 336 input-u klaviaturanın üstünə qaldırır.',
  },
  {
    title: 'Yenə gizlədi',
    caption:
      'keyboardWillHide klaviatura sürüşüb getməzdən əvvəl padding-i təmizləyir. Keyboard.isVisible() Did event-lərini izləyir.',
  },
  {
    title: 'Eyni fayl Android-də',
    caption:
      'Android kimi işlədiləndə fayl yalnız keyboardDidShow yazır və hər iki dəfə paddingBottom: none: behavior olmadan view heç nə əlavə etmir, çünki window-un özü 508-ə qədər kiçilir.',
  },
]

export const legend = ['indi işləyir', 'sakit', 'görünür / düzəliş', 'örtülüb / buraxılıb', 'burada heç vaxt olmur']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Klaviatura ekranının aşağısının üstünə sürüşən native view-dur. <Term>React Native öz-özünə heç nəyi onun
          yolundan çəkmir: sən keyboard event-ləri və KeyboardAvoidingView alırsan, iki platforma isə fərqli event-lər
          göndərir və window-u fərqli idarə edir.</Term> Bir fayl hər ikisinə xidmət edir, fərqli olduqları yerdə{' '}
          <Code>Platform.OS</Code> və <Code>Platform.select</Code> ilə.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="iOS">
            klaviatura animasiya olunmazdan əvvəl <Code>keyboardWillShow</Code>, sonra <Code>keyboardDidShow</Code>{' '}
            göndərir. Window ölçüsünü saxlayır, ona görə nəsə padding əlavə etməli və ya məzmunu hərəkət etdirməlidir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Android">
            yalnız Did event-lərini göndərir. React Native-in default <Code>windowSoftInputMode=adjustResize</Code>-ı ilə
            Android window-u kiçildir, ona görə layout artıq klaviaturanın üstündə bitir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="KeyboardAvoidingView">
            öz frame-ini klaviaturanın yuxarı kənarı ilə müqayisə edir və üst-üstə düşən hissəni padding, height və ya
            position kimi əlavə edir. Frame-i parent-ə nisbətəndir, ona görə üstündəki məzmun (header){' '}
            <Code>keyboardVerticalOffset</Code> tələb edir.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Platform.select">
            <Code>ios</Code> və ya <Code>android</Code>-i, sonra <Code>native</Code>-i, sonra <Code>default</Code>-u
            seçir. Böyük fərqlər üçün <Code>File.ios.js</Code> və <Code>File.android.js</Code>-i bundler seçir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'iOS-da behavior="padding" işlət; Android-də window kiçilmirsə istisna olmaqla onu yazma.',
            'keyboardVerticalOffset-i view-un üstündəki hər şeyin hündürlüyünə bərabər et (naviqasiya header-i, status bar sahəsi).',
            'Hər iki platformada işləməli olan məntiq üçün keyboardDidShow və keyboardDidHide-a qulaq as; Will event-ləri yalnız iOS-dadır.',
            'Hər Keyboard listener-ini effect-in cleanup-ında sil: subscription.remove().',
            'Uzun formaları keyboardShouldPersistTaps="handled" ilə ScrollView-a qoy ki, düyməyə toxunuş yalnız klaviaturanı bağlamasın.',
            'Hər platformanın real telefonunda, kiçik ekran daxil, real klaviatura ilə test et.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Header frame-də deyil">
            100 px-lik header-in altında view-un frame-i parent-inin 0-ından başlayır, ona görə o, 100 px az padding
            hesablayır və input örtülü qalır (quiz 1).
          </Trap>
          <Trap title="Edge-to-edge Android">
            Edge-to-edge çəkilən tətbiq (Android 15 hədəflənəndə default) adjustResize ilə kiçilmir, ona görə klaviatura
            orada da məzmunu örtür. behavior-u silməzdən əvvəl müasir Android-də yoxla.
          </Trap>
          <Trap title="Listener-lər ekranlardan çox yaşayır">
            Cleanup-sız effect-dəki <Code>Keyboard.addListener</Code> ekran unmount olunandan sonra da işləyir. İki dəfə
            gir, hər keyboard event-i handler-i iki dəfə işlədəcək (quiz 3).
          </Trap>
          <Trap title="Console nə göstərir">
            Platform, Keyboard və KeyboardAvoidingView React Native 0.89-un Jest altında işləyən real JavaScript-idir.
            Native tərəf modelləşdirilib: hər OS-un göndərdiyi layout və keyboard event-lərini test göndərir, Android-də
            window-un kiçilməsi isə OS-un işidir, burada göstərilmir. Console iOS run-ıdır; son addım eyni faylın Android
            kimi işlədilməsini sitat gətirir. View-un hər platformada nə olduğu haqqında{' '}
            <LessonLink course="rn" slug="views-are-native">
              Views are native
            </LessonLink>{' '}
            dərsinə bax.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.jsx"
            question="Bu pull request-i approve edərdinmi? Chat 100 px-lik header-in altındadır, PR isə onu behavior padding ilə KeyboardAvoidingView-a bükür. Klaviatura input-un nə qədərini yenə örtür?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="100 px, header-in hündürlüyü. View-un frame-i ekranın içində, header-in altında ölçülür, ona görə o, ekranda olduğundan 100 px yuxarıda bitdiyini düşünür. keyboardVerticalOffset={100} (və ya real header hündürlüyü) əlavə et, padding 336 olacaq."
          />
          <Quiz
            filename="predict.jsx"
            question="Android kimi işlədilir. Platform.select-də ios və native key-ləri var. View hansı behavior-u alır və klaviatura görünəndə hündürlüyü nə olur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Burada android key-i yoxdur, ona görə select native-ə keçir: height. height behavior-u hündürlüyü frame-in başlanğıc hündürlüyü minus üst-üstə düşən hissə edir: 844 − 336 = 508."
          />
          <Quiz
            filename="predict.jsx"
            question="Composer useEffect-də cleanup-sız Keyboard listener əlavə edir. İstifadəçi onu açır, çıxır, geri qayıdır və klaviatura bir dəfə görünür. Listener neçə dəfə işləyir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="İki dəfə: biri ekrandakı üçün, biri isə unmount olunmuş, amma listener-ini və state setter-ini hələ də saxlayan üçün. Effect-dən () => sub.remove() qaytar, sub = Keyboard.addListener(...) olsun."
          />
        </div>
      </Section>
    </Article>
  )
}
