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
 * Azerbaijani copy for "Gestures on the JS thread". Technical terms (PanResponder, gesture, touch event, render,
 * setState, Animated, JS thread, UI thread, Gesture Handler, Reanimated, worklet, memo…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'PanResponder',
    caption:
      'PanResponder xam touch event-lərini gesture-a çevirir: barmaq nə qədər yerini dəyişib (dx, dy) və nə qədər sürətlə. Hamısı JavaScript-dir, hər touch event üçün bir dəfə çağırılır.',
  },
  {
    title: 'Native barmağı göndərir',
    caption:
      'Telefonda ekran barmağı saniyədə 60-120 dəfə bildirir, React Native isə hər bildirişi touch history ilə JS-ə ötürür. Burada o history-ni finger() qurur.',
  },
  {
    title: 'Hər hərəkət bir render-dir',
    caption:
      '120 Hz-də 192 ms-lik sürükləmə 24 hərəkətdir. Hər biri JS-də handler-i işlədir, setLeft isə kartı yenidən render edir: barmaq hələ hərəkətdə ikən diff və commit ilə 24 render.',
  },
  {
    title: 'Animated dəyər: render yoxdur',
    caption:
      'x.setValue(dx) kartı Animated vasitəsilə hərəkət etdirir, o da native view-u React render-i olmadan yeniləyir. Eyni 24 hərəkət, 0 render. Animated.event([null, { dx: x }]) eyni işi görür.',
  },
  {
    title: 'Yenə hər hərəkətə bir JS çağırışı',
    caption:
      'Render-lər getdi, amma hər hərəkət yenə JavaScript-ə çatmalı, handler-i işlətməli və dəyəri geri göndərməlidir. Gesture JS thread nə qədər boşdursa, o qədər hamardır.',
  },
  {
    title: 'Hərəkətlər yığılır',
    caption:
      'JS 96 ms məşğuldur, ona görə gələn 12 hərəkət növbədə gözləyir və sonra ardıcıl işləyir. Kart yerində durur, sonra bir frame-də 120-dən 180 px-ə sıçrayır.',
  },
  {
    title: 'JS thread-dən kənarda',
    caption:
      'Gesture kitabxanaları bunu gesture-u UI thread-də tanıyaraq düzəldir. Gesture Handler və Reanimated ilə move callback-i orada işləyən worklet-dir və kartı JS-dən soruşmadan hərəkət etdirir.',
  },
]

export const legend = ['indi işləyir', 'sakit', 'render yoxdur / JS thread-dən kənar', 'boşuna iş / gözləyir', 'boş']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Sürükləmə saniyədə 60-120 touch event-dən ibarət axındır. <Term>PanResponder ilə onların hər biri
          JavaScript-də emal olunur</Term>: event JS thread-ə keçir, handler-in işləyir, dəyişdirdiyi hər şey isə native-ə
          qayıdır. JS thread boş olanda bu qaydasındadır, boş olmayanda isə ilk ilişən budur.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Hər hərəkətə setState">
            hər hərəkət üçün komponenti (və memo olmayan hər child-ı) yenidən render edir. Qiymət state-in altında nə
            asılıbsa, onunla artır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Animated dəyər">
            <Code>x.setValue(dx)</Code> və ya <Code>Animated.event([null, {'{ dx: x }'}])</Code> view-u React render-i
            olmadan hərəkət etdirir. Handler yenə hər hərəkət üçün JS-də işləyir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Məşğul JS thread">
            JS məşğul olanda gələn hərəkətlər növbədə gözləyir və sonra ardıcıl işləyir: view yerində durur, sonra
            sıçrayır.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="UI thread-də">
            React Native Gesture Handler gesture-ları native tanıyır, Reanimated ilə isə move callback-i UI thread-də
            işləyən worklet-dir. JS-ə yalnız onu maraqlandıran bir şey baş verəndə xəbər verilir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Sürükləmənin hər hərəkətində setState çağırma; view-u Animated dəyərlə idarə et.',
            'Sürükləmənin dəyişdirdiyi state-i ağacda mümkün qədər aşağıda saxla, altında asılanı isə memo et.',
            'Nəticəni React state-ə barmaq hərəkətdə ikən yox, onPanResponderRelease-də bir dəfə yaz.',
            'useNativeDriver: true ilə Animated.event yalnız onScroll kimi native event-lərdə işləyir, PanResponder içində yox.',
            'JS işləyərkən hamar qalmalı olan sürükləmə, swipe və pinch üçün Reanimated ilə Gesture Handler işlət.',
            'Sürükləməni real zəif Android telefonda profile et: JS thread ən çox orada məşğuldur.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Səhv yerdəki state">
            Dəyəri ekranda yaşayan slider hər hərəkətdə bütün ekranı yenidən render edir: 10 hərəkət, 30 sətir, 300 sətir
            render-i (quiz 1).
          </Trap>
          <Trap title="PanResponder-də native driver">
            <Code>Animated.event(..., {'{ useNativeDriver: true }'})</Code> funksiya yox, native event-ə bağlamaq üçün
            object qaytarır, ona görə PanResponder ilk hərəkətdə{' '}
            <Code>config.onPanResponderMove is not a function</Code> atır (quiz 2).
          </Trap>
          <Trap title="İki setState bir render-dir">
            Bir event handler-dəki yeniləmələr batch olunur, ona görə hər hərəkətdə x və y-i yazmaq hər hərəkətə iki yox,
            bir render-dir (quiz 3). Yenə də hər hərəkətə birdir.
          </Trap>
          <Trap title="Console nə göstərir">
            PanResponder, Animated və React-in yeniləmələri React Native 0.80-in Jest altında işləyən real
            JavaScript-idir. Touch-ları test responder sisteminin çatdıracağı formada qurur, yığılma isə gözləyən
            hərəkətlərin ardıcıl göndərilməsidir. Gesture Handler və Reanimated burada quraşdırılmayıb, ona görə son addım
            işlədilmir, təsvir olunur. Məşğul JS thread-in niyə zərər verdiyi{' '}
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
            question="Bu pull request-i approve edərdinmi? Slider-in dəyəri ekranın state-ində yaşayır ki, 30 sətirlik qiymət siyahısı sürüklədikcə filter olunsun. 10 hərəkətlik sürükləmə neçə sətir render-inə başa gəlir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="300: hər hərəkət ekranın state-ini yazır, ona görə ekran və 30 sətrin hamısı 10 dəfə render olunur. Approve etmə: sürükləməni Animated dəyərdə və ya lokal state-də saxla, sətirləri memo et, filter-i release-də və ya debounce ilə yaz."
          />
          <Quiz
            filename="predict.jsx"
            question="Move handler useNativeDriver: true ilə Animated.event-dir. İlk hərəkətdə nə olur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Xəta atır. Native driver ilə Animated.event onScroll kimi native event prop-una bağlamaq üçün AnimatedEvent qaytarır. PanResponder-in move event-ləri JavaScript çağırışlarıdır, ona görə o, həmin object-i çağırmağa çalışır. Burada useNativeDriver: false işlət."
          />
          <Quiz
            filename="predict.jsx"
            question="Kart x və y-i iki useState-də saxlayır və hər hərəkətdə ikisini də yazır. 10 hərəkət üçün neçə render?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="10. React bir handler-dən gələn iki yeniləməni bir render-də birləşdirir, ona görə hər hərəkətə iki yox, bir render olur. Bu yenə də hər hərəkətə bir render-dir; Animated.ValueXY onu sıfıra endirərdi."
          />
        </div>
      </Section>
    </Article>
  )
}
