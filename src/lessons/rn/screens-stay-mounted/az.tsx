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
 * Azerbaijani copy for "Screens stay mounted". Technical terms (stack, screen, mount, unmount, effect, cleanup,
 * interval, focus, blur, push, pop, timer, listener…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Ekranlar stack-i',
    caption:
      'Nümunə stack navigator-u bir neçə sətirdə modelləşdirir. React Navigation-ın native stack-i kimi, push yeni ekranı üstə çəkir, alttakını isə mount olunmuş saxlayır.',
  },
  {
    title: 'Orders server-i sorğulayır',
    caption:
      'Orders mount olanda interval başladır, unmount olanda onu təmizləyir. Tam görünür: effect öz arxasınca təmizlik edir.',
  },
  {
    title: 'Ekranda beş saniyə',
    caption: 'İstifadəçi sifarişlərə baxarkən siyahı saniyədə bir dəfə sorğu göndərir: 5 saniyədə 5 sorğu. İş budur.',
  },
  {
    title: 'Push: Orders mount olunmuş qalır',
    caption:
      'İstifadəçi sifarişi açır. Details üstə push olunur, amma Orders unmount olmur: hələ də tree-dədir, yeni ekranın altında, və effect-i cleanup etməyib.',
  },
  {
    title: 'Bir dəqiqəlik gizli sorğu',
    caption:
      'Details ekranında bir dəqiqə: heç kimin görmədiyi siyahı üçün 60 sorğu. Telefonda bu batareya, mobil data və server yüküdür.',
  },
  {
    title: 'Yenə geri',
    caption: 'Pop Details-i silir, Orders yenə ekrandadır və hələ də sorğu göndərir. İstifadəçi tərəfdən heç nə səhv görünmürdü.',
  },
  {
    title: 'Yalnız focus-da işlə',
    caption:
      'FocusedOrders focused flag-i alır və interval-ı yalnız ən üst ekran olanda başladır. focused false olanda effect-in cleanup-ı interval-ı təmizləyir.',
  },
  {
    title: 'Details altında heç nə',
    caption:
      'Push focused-i false edir, cleanup işləyir, və Details altındakı dəqiqə heç bir sorğu göndərmir. Ekran hələ də mount olunub; yalnız onun işi dayandı.',
  },
  {
    title: 'Yenə ekranda, yenə sorğu',
    caption:
      'Pop onu yenə focused edir, effect yenə işləyir və sorğular davam edir: 5 saniyədə 5 sorğu. React Navigation-da bunun üçün hook useFocusEffect-dir.',
  },
  {
    title: 'Unmount yenə təmizləyir',
    caption:
      'Ekran nəhayət silinəndə cleanup həmişəki kimi işləyir. Mount olunmuş görünən demək deyil: yalnız istifadəçi üçün olan işi mount-a yox, focus-a bağla.',
  },
]

export const legend = [
  'ekranda, işləyir',
  'mount olunub, örtülüb',
  'işləməli olan iş / düzəliş',
  'heç kimin görmədiyi ekran üçün iş',
  'təmizlənib, unmount olunub',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Web-də səhifədən çıxmaq onu unmount edir. React Native stack-ində isə yox: <Term>push yeni ekranı üstə
          çəkir, köhnəsini isə mount olunmuş saxlayır</Term>, ki, istifadəçi ona dərhal geri sürüşə bilsin. Onun state-i
          qalır, timer-ləri, subscription-ları və listener-ləri də. Unmount-da cleanup edən effect düzgündür, amma yenə də
          heç kimin görmədiyi ekran üçün işləyir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Mount olunmuş görünən deyil">
            başqasının altındakı stack ekranı hələ də tree-dədir. Effect-ləri cleanup etməyib və komponentləri hələ də
            yenidən render oluna bilər.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Nə işləməyə davam edir">
            <Code>setInterval</Code> sorğuları, WebSocket və location subscription-ları, sensor listener-ləri, dövrdə
            animasiyalar: yalnız mount-da işləyən effect-də başladılan hər şey.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Focus">
            navigator-lar ekrana focus-u nə vaxt alıb itirdiyini deyir. React Navigation-ın{' '}
            <Code>useFocusEffect</Code>-i effect-i focus-da, cleanup-ı blur-da işlədir; <Code>useIsFocused</Code> flag-i
            verir.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Unmount yenə olur">
            pop, reset və ya tab navigator-un <Code>unmountOnBlur</Code> tipli seçimləri unmount edir və adi cleanup
            onda işləyir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Ekrandakı hər effect-dən soruş: ekran örtülü olanda bu işləməlidirmi? Sorğular, canlı data və sensorlar adətən yox.',
            'Yalnız istifadəçi üçün olan işi focus-da başlat, blur-da dayandır (cleanup ilə useFocusEffect); mount effect-lərini qalmalı olan setup üçün saxla.',
            'İstifadəçi başqa yerdə olarkən data köhnələ bilirsə, arxa planda sorğulamaq əvəzinə focus-da yenidən fetch et.',
            'Tab-lar da açılmış hər tab-ı mount olunmuş saxlayır: eyni qaydalar istifadəçinin tərk etdiyi tab-a da aiddir.',
            'Review edəndə yalnız unmount-da təmizlənib-təmizlənmədiyini yox, örtülü ekranın altında nəyin işlədiyini (sorğular, render-lər, listener-lər) say.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="“Cleanup edir, deməli leak yoxdur”">
            Cleanup düzgündür, amma ekran başqasının altında olduqca heç vaxt işləmir. Heç kimin görmədiyi siyahı üçün
            dəqiqədə on iki sorğu (quiz 1) yaddaşın yox, batareya və data-nın leak-idir.
          </Trap>
          <Trap title="Focus effect-ləri hər dəfə işləyir">
            Focus-a bağlı effect ekrana hər qayıdışda işləyir: üç focus, üç fetch (quiz 3). Təzə data üçün adətən istədiyin
            budur, birdəfəlik setup üçün isə yox.
          </Trap>
          <Trap title="Pop unmount edir">
            İstifadəçi geri qayıdanda üstdəki ekran silinir və cleanup-ı dərhal işləyir (quiz 2). Problem yalnız alttakı
            ekranlardadır.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə React Native 0.80-in real JavaScript-ini (komponentlər, effect-lər və renderer) React Native-in test
            setup-ı ilə Jest altında işlədir. React Navigation quraşdırılmadığı üçün stack navigator bir neçə sətirdə
            modelləşdirilib, timer-lər isə Jest-in fake timer-ləridir, ona görə bir dəqiqə dərhal keçir. Telefon yoxdur.
            Effect-lərin vaxtı{' '}
            <LessonLink course="react" slug="effect-timing">
              When effects run
            </LessonLink>{' '}
            dərsindədir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.jsx"
            question="Bu pull request-i approve edərdinmi? Orders hər 5 saniyədən bir sorğu göndərir və effect clearInterval qaytarır, ona görə deyilir ki, leak yoxdur. Details ekranında bir dəqiqədə neçə sorğu olur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="12, ona görə xeyr. Cleanup yalnız unmount-da işləyir, Details-i push etmək isə Orders-i altda mount olunmuş saxlayır. Interval-ı focus-da başlat, blur-da təmizlə (useFocusEffect), və ya ekran qayıdanda yenidən fetch et."
          />
          <Quiz
            filename="predict.jsx"
            question="Details 1 saniyəlik interval başladır. İstifadəçi onu açır və geri qayıdır. Nə çap olunur və sonrakı 10 saniyədə neçə tick olur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Pop üstdəki ekranı unmount edir, ona görə cleanup dərhal işləyir və interval təmizlənir: tick yoxdur. Yalnız altda qalan ekranlar işləməyə davam edir."
          />
          <Quiz
            filename="predict.jsx"
            question="Orders focused-ə bağlı effect-də fetch edir. İstifadəçi iki dəfə detalı açıb geri qayıdır. Neçə fetch olur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="3: ilk focus-da bir dəfə, hər qayıdışda bir dəfə. Focus effect-ləri ekran hər qayıdanda işləyir; bu, data-nı yeniləmək üçün düzgün, birdəfəlik setup üçün isə səhvdir."
          />
        </div>
      </Section>
    </Article>
  )
}
