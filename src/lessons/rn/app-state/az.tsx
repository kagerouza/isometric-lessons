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
 * Azerbaijani copy for "Background and foreground". Technical terms (AppState, active, background, inactive, listener,
 * subscription, interval, timer, effect, cleanup, socket…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'OS-u nümunə oynayır',
    caption:
      'React Native-in test setup-ı AppState-i mock edir, ona görə OS-u nümunə oynayır: send() change event-i çatdırır, away() isə heç bir timer işlətmədən saatı irəli çəkir, suspend olunmuş tətbiq bunu belə görür.',
  },
  {
    title: 'Prices hər 30 s sorğulayır',
    caption: 'Ekran mount olanda qiymətləri yükləyir, sonra hər 30 saniyədən bir. Ekranda data heç vaxt 30 s-dən köhnə olmur.',
  },
  {
    title: 'İstifadəçi başqa tətbiqə keçir',
    caption:
      'On saniyə sonra istifadəçi mesaja cavab verir. Tətbiq background-a keçir, bir az sonra OS onu suspend edir: JavaScript dayanır, ona görə interval da dayanır.',
  },
  {
    title: 'On dəqiqə kənarda',
    caption: 'Saat on dəqiqə irəli gedir. Tətbiqdə heç nə işləmir, ona görə qiymətlərin köhnəldiyini heç nə görmür.',
  },
  {
    title: 'Qayıdış, köhnə qiymətlərlə',
    caption:
      'İstifadəçi qayıdır və ekran onu tərk etdiyi kimidir: 610 saniyəlik qiymətlər. Interval dayandığı yerdən davam edir, hələ 20 saniyəsi var.',
  },
  {
    title: '19 s sonra hələ köhnədir',
    caption:
      'Qayıdışdan 19 saniyə sonra ekran hələ də köhnə qiymətləri göstərir, artıq 629 s-lik. Səhm və ya çatdırılma ekranında istifadəçi elə bu anda onlara əsasən hərəkət edir.',
  },
  {
    title: 'Dəyişikliyə qulaq as',
    caption:
      'FreshPrices həm də AppState-ə subscribe olur. Tətbiq yenə active olanda data-nın yaşını yoxlayır və 30 s-dən köhnədirsə dərhal yükləyir.',
  },
  {
    title: 'Qayıdışda təzə',
    caption:
      'Eyni on dəqiqə kənarda. Qayıdışda listener istifadəçi köhnə bir şey oxuya bilməmiş işləyir, və data 0 saniyəlikdir.',
  },
  {
    title: 'Və təzə qalır',
    caption: '19 saniyə sonra data 19 s-likdir, və interval bundan sonra onu 30 s daxilində saxlayır.',
  },
  {
    title: 'Listener-i sil',
    caption:
      'addEventListener subscription qaytarır. Cleanup onu interval ilə birlikdə silir; unutsan, ekrana hər gəliş heç vaxt getməyən yeni listener əlavə edir.',
  },
]

export const legend = ['indi işləyir / gələn event', 'sakit və ya suspend olunub', 'təzə / düzəliş', 'ekranda köhnə data', 'silinib']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          İstifadəçi telefon tətbiqindən çıxanda o bağlanmır; background-a keçir və bir az sonra OS onu suspend edir.{' '}
          <Term>Suspend olunmuş tətbiqdə heç bir JavaScript işləmir: nə timer-lər, nə şəbəkə callback-ləri, nə də
          render-lər.</Term> İstifadəçi qayıdanda tətbiq dayandığı yerdən davam edir, dəqiqələr və ya günlər əvvəlki
          data ilə. <Code>AppState</Code> tətbiqin bunu necə öyrəndiyidir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="State-lər">
            <Code>active</Code> (öndə, istifadə olunur), <Code>background</Code> (öndə başqa tətbiq və ya home screen
            var), iOS-da isə aradakı anlar üçün <Code>inactive</Code>: Control Center, gələn zəng, tətbiq dəyişdirici.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Suspend olunub, dayandırılmayıb">
            timer-lər background-da işləmir və qayıdışda geridə qalanı tamamlamır; interval sadəcə qalan vaxtı ilə davam
            edir. OS-un bağladığı socket-lər yenidən qoşulana qədər bağlı qalır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Düzəliş">
            <Code>AppState.addEventListener('change', …)</Code> ilə subscribe ol, <Code>active</Code>-ə qayıdanda
            köhnələ bilən şeyi (data, session, socket) yenilə. Kənarda olarkən işləməməli olanı dayandır.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Təmizlə">
            <Code>addEventListener</Code> subscription qaytarır; effect-in cleanup-ında <Code>remove()</Code>-u çağır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Hər ekranın kodunun iki sətri arasında saatlarla suspend oluna biləcəyini fərz et; vaxta bağlı hər şey qayıdışda yenidən yoxlanmalıdır.',
            'active-ə keçiddə köhnələ bilən data-nı yenilə (minimum yaşla, ki, tez keçidlər yenidən fetch etməsin) və socket-ləri yenidən qoş.',
            'Hər active-də yox, background-dan active-ə keçiddə yenilə: iOS Control Center və zənglər üçün inactive → active bildirir.',
            'Hər AppState subscription-ını effect-in cleanup-ında sil.',
            'Vacib iş üçün background JavaScript-ə güvənmə: platformanın background task-larını və ya push notification-ları işlət, onların da öz limitləri var.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Hər gəlişə bir listener">
            Cleanup-sız subscription ekrandan uzun yaşayır. Ekranı üç dəfə aç, tətbiqə bir qayıdış üç dəfə yeniləyir, artıq
            olmayan ekranlardan (quiz 1).
          </Trap>
          <Trap title="inactive background deyil">
            Control Center-i aşağı çəkmək və ya zəngə cavab vermək <Code>inactive</Code>, sonra <Code>active</Code>{' '}
            göndərir. Yalnız <Code>active</Code>-i yoxlamaq bunlar üçün də yeniləyir; əvvəlki state-i yadda saxla (quiz 2).
          </Trap>
          <Trap title="Interval düzəliş kimi görünür">
            30 saniyəlik sorğu data-nın heç vaxt 30 s-dən köhnə olmadığını düşündürür. Suspend-dən sonra o, növbəti tick-ə
            qədər kənarda keçən vaxt qədər köhnədir (addım 6).
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə React Native 0.80-in real JavaScript-ini (komponentlər, effect-lər və renderer) React Native-in test
            setup-ı ilə Jest altında işlədir, o isə AppState-i mock edir: OS-u nümunə oynayır, change event-lərini canlı
            listener-lərə çatdırır və timer işlətmədən saatı irəli çəkir, suspend olunmuş tətbiq məhz bunu görür. Telefon
            yoxdur; Android-də suspend-in vaxtı fərqlidir, qaydalar isə yox. Effect cleanup-ın özü{' '}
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
            question="Bu pull request-i approve edərdinmi? Prices AppState-ə subscribe olur və tətbiq active olanda yeniləyir. İstifadəçi Prices-i üç dəfə açır, hər dəfə geri qayıdır, sonra başqa tətbiqə keçib qayıdır. Neçə yeniləmə olur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="3, ona görə xeyr. Effect subscription-ını heç vaxt silmir, ona görə hər gəliş arxada listener qoyur, ekran unmount olandan sonra da işləyən. Subscription-ı saxla və return () => sub.remove() yaz."
          />
          <Quiz
            filename="predict.jsx"
            question="Prices yalnız background-dan active-ə keçiddə yeniləyir. İstifadəçi Control Center-i açıb bağlayır, sonra başqa tətbiqə keçib qayıdır. Neçə yeniləmə olur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="1. Control Center inactive → active-dir, əvvəlki state yoxlaması onu nəzərə almır; yalnız background → active yeniləyir."
          />
          <Quiz
            filename="predict.jsx"
            question="Prices qayıdışda yalnız data-sı 30 saniyədən köhnədirsə yenidən yükləyir. İstifadəçi 20 saniyəlik, sonra 50 saniyəlik çıxır. Nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="mount-da load, 20 s-dən sonra load yoxdur (data 20 s-likdir), 50 s-dən sonra isə load. Minimum yaş tez tətbiq keçidlərinin yenidən fetch etməsinin qarşısını alır."
          />
        </div>
      </Section>
    </Article>
  )
}
