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
 * Azerbaijani copy for "Animated and the native driver". Technical terms (Animated, native driver, JS driver, frame,
 * JS thread, UI thread, timing, sequence, loop, listener, transform, opacity, layout…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Frame saatı',
    caption:
      'Telefon hər 16 ms-dən bir yeni frame istəyir. Burada onu 16 ms-lik timer əvəz edir, jsFrames isə JS thread-də işləyən hər frame callback-ini sayır.',
  },
  {
    title: 'Məşğul JS thread',
    caption:
      'JS böyük setState işlədəndə və ya böyük cavabı parse edəndə heç bir timer və frame callback işləyə bilmir. blockJS bunu modelləşdirir: saat 200 ms irəliləyir, başqa heç nə olmur.',
  },
  {
    title: 'JS driver',
    caption:
      'useNativeDriver olmadan Animated dəyəri hər frame-də JavaScript-də hesablayır və yeni opacity-ni view-a göndərir. Hər frame-ə JS thread lazımdır.',
  },
  {
    title: 'Üç frame keçdi',
    caption:
      '48 ms-dən sonra JS üç frame işlədib, opacity 0.07-dir. İndiyə qədər hər frame ekrana vaxtında çatıb.',
  },
  {
    title: 'Blok: sıçrayış',
    caption:
      'JS 200 ms məşğuldur, ona görə təxminən 12 frame yeni dəyər almır. JS boşalanda növbəti frame əyrinin indi harada olmalı olduğunu hesablayır: 0.07 birdən 0.96 olur.',
  },
  {
    title: '300 ms üçün 7 frame',
    caption:
      '60 Hz-də 300 ms-lik fade təxminən 19 frame-dir. JS 7-sini çəkdi. Telefonda bu görünən ilişmədir və animasiya zamanı JS məşğul olanda hər dəfə baş verir.',
  },
  {
    title: 'Native driver: bir dəfə göndərilir',
    caption:
      'useNativeDriver: true ilə Animated bütün əyrini əvvəlcədən hesablayır və native-ə bir çağırışla göndərir: 19 frame. Bundan sonra onları UI thread oynadır.',
  },
  {
    title: 'Blok heç nəyi dəyişmir',
    caption:
      'JS eyni 200 ms məşğuldur. JS-in öz opacity nüsxəsi 0.00 qalır: dəyər artıq native-indir. Telefonda UI thread bütün bu müddətdə frame çəkməyə davam edir.',
  },
  {
    title: 'Sıfır JS frame',
    caption:
      'Bütün fade JavaScript-də bircə frame callback-i olmadan keçdi. Native driver-in mənası budur: məşğul JS thread animasiyanı ilişdirə bilmir.',
  },
  {
    title: 'Nəyi idarə edə bilir',
    caption:
      'Native driver yalnız layout tələb etməyən props-u götürür: transform, opacity, rənglər, border radius. width və ya top üçün React Native “not supported by native animated module” yazır: əvəzinə transform: scale və ya translate işlət.',
  },
]

export const legend = ['indi işləyir', 'sakit dəyər', 'JS thread-dən kənar / çəkildi', 'bloklandı / atıldı', 'boş']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Animasiya hər frame-də yeni dəyərdir. Sual onu kimin hesablamasıdır.{' '}
          <Term>JS driver-də hər frame-i JavaScript hesablayır, ona görə hər frame JS thread-i gözləyir; native driver-də
          JavaScript animasiyanı bir dəfə təsvir edir, UI thread isə onu oynadır.</Term> Onda məşğul JS thread tətbiqinin
          məntiqini gecikdirir, ekrandakı animasiyanı yox.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="JS driver">
            hər frame üçün bir frame callback: dəyəri hesabla, view-a göndər. JS məşğuldursa, frame-lər buraxılır və dəyər
            əyrinin indi olmalı olduğu yerə sıçrayır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Native driver">
            <Code>useNativeDriver: true</Code>. Animated dəyəri və onun interpolation-larını native node-lara çevirir və
            timing üçün əvvəlcədən hesablanmış bütün əyrini bir çağırışla göndərir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Dəyər kimindir">
            native animasiya zamanı dəyər native tərəfdə yaşayır; JS-in nüsxəsi tərpənmir. JS listener-i native-i hər
            frame-i JS-ə geri göndərməyə məcbur edir, bu isə JS thread-ə yenə iş qoyur.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Nəyi idarə edə bilmir">
            layout tələb edən hər şeyi: <Code>width</Code>, <Code>height</Code>, <Code>top</Code>, margin-lər, flex.
            Əvəzinə <Code>transform</Code> (scale, translate) və <Code>opacity</Code>-ni animasiya et.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Yalnız transform, opacity və ya rənglərə toxunan hər Animated.timing, spring və decay-ə useNativeDriver: true ötür.',
            'Ölçü və mövqe dəyişikliyini width və ya top-u animasiya etmək əvəzinə transform: scale və translate ilə göstər.',
            'Lazım deyilsə native-driven dəyərə JS listener əlavə etmə; dəyəri end callback-də oxu.',
            'Animasiyanı end callback-dən yenidən başlatmaq əvəzinə Animated.loop işlət: native animasiyanın loop-u native qalır.',
            'Ağır JS işini (parse, böyük state yeniləmələri) animasiyanın hamar görünməli olduğu anlardan kənarda saxla, ya da InteractionManager və ya timeout ilə sonraya planla.',
            'Jestlə idarə olunan və ya layout animasiyaları üçün JS driver əvəzinə worklet-ləri UI thread-də işlədən kitabxana (Reanimated) işlət.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Sequence-lər JS-dən keçir">
            <Code>Animated.sequence</Code> hər addımı əvvəlki bitəndə JavaScript-dən başladır (quiz 1). O anda JS
            məşğuldursa, boşluq görünür. Bir native animasiyanın <Code>Animated.loop</Code>-u iteration sayı ilə bir dəfə
            göndərilir (quiz 2).
          </Trap>
          <Trap title="JS-driven animasiya özünü buraxa bilər">
            JS driver dəyəri saatdan hesablayır, ona görə JS animasiyadan uzun müddət məşğul olsa, aldığı ilk frame artıq
            sonluqdur: heç bir animasiya olmur (quiz 3).
          </Trap>
          <Trap title="Dəstəklənməyən props yalnız log yazır">
            <Code>width</Code>-də <Code>useNativeDriver: true</Code> ilə React Native 0.89 “Style property ’width’ is not
            supported by native animated module” yazır. Animasiya tərpənməyəndə console-u oxu.
          </Trap>
          <Trap title="Console nə göstərir">
            Animated və onun native-driver kodu React Native 0.89-un Jest altında işləyən real JavaScript-idir;
            NativeAnimatedModule React Native-in test mock-udur, ona görə nümunə JS-in ona etdiyi çağırışları sayır. UI
            thread və ekran yoxdur: frame saatı 16 ms-lik timer-dir, məşğul JS thread heç bir timer işləmədən irəliləyən
            saatdır, dəyərlər isə view olmadan animasiya olunur. Bir məşğul thread-in niyə önəmli olduğu{' '}
            <LessonLink course="rn" slug="two-threads">
              The JS thread and the UI thread
            </LessonLink>{' '}
            dərsindədir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.jsx"
            question="Bu pull request-i approve edərdinmi? Hər addım native driver işlədir, ona görə deyilir ki, bütün intro UI thread-də işləyir. JS native animasiyanı neçə dəfə başladır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Üç dəfə, və onlardan ikisi sonra, JS-dən olur. Hər addım UI thread-də oynayır, amma sequence növbətini əvvəlki bitdiyini bildirəndə JavaScript-də başladır. O anda JS məşğuldursa, intro addımlar arasında dayanır. Bu qeydlə approve et və ya JS işini introdan kənarda saxla."
          />
          <Quiz
            filename="predict.jsx"
            question="Eyni 100 ms-lik native animasiya, indi iterations: 3 ilə Animated.loop içində. Neçə native start?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Bir. Tək native animasiyanın ətrafındakı loop native-ə iterations: 3 ilə bir dəfə göndərilir və native onu JS-dən soruşmadan təkrarlayır."
          />
          <Quiz
            filename="predict.jsx"
            question="160 ms-lik JS-driven fade ekran mount olunanda başlayır, mount isə JS-i 1 s məşğul saxlayır. View nə alır?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Bir frame, artıq 1-də. JS driver dəyəri keçən vaxtdan hesablayır; ilk boş frame-ə qədər 1000 ms keçib, ona görə fade çəkilməmiş bitib. Native driver ilə UI thread onu məşğul saniyə ərzində oynadardı."
          />
        </div>
      </Section>
    </Article>
  )
}
