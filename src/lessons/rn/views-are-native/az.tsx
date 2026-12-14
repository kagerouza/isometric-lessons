import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Views are native". Technical terms (View, Text, StyleSheet, style, props, native view,
 * cascade, flex, Yoga, span, host component…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Style-lar object-dir',
    caption:
      'CSS faylı və selector yoxdur. Style xüsusiyyətlərdən ibarət adi object-dir, StyleSheet.create isə sadəcə object-ləri ötürmək üçün geri verir.',
  },
  {
    title: 'Sonuncu qalib gəlir',
    caption:
      'style prop array ola bilər. StyleSheet.flatten onu React Native kimi soldan sağa birləşdirir: wide sonra gəlir, ona görə padding 16-dır; color card-dan qalır.',
  },
  {
    title: 'Hər element native view-dur',
    caption:
      'View native view-a (UIView və ya android.view.View), Text isə native text view-a çevrilir. div-lər və DOM yoxdur.',
  },
  {
    title: 'View öz style-ını alır',
    caption: 'View məhz card object-ini alır: padding 8 və color red. Başqa yerdən heç nə əlavə olunmur.',
  },
  {
    title: 'View-dan cascade yoxdur',
    caption:
      'label heç bir style almır. View-dakı color: red heç nə etmir: View-da mətn yoxdur və View-dan içindəki Text-ə heç nə axmır. label default rəngdə görünür.',
  },
  {
    title: 'Text içində Text miras alır',
    caption:
      'price yaşıldır, içindəki cur-un isə öz style-ı yoxdur. Telefonda cur da yaşıl görünür: iç-içə Text span-ları olan bir native text olur, span-lar isə xarici Text-dən miras alır.',
  },
  {
    title: 'Ağac native tiplərdir',
    caption:
      'toJSON React Native-in native tərəfə verdiyi host ağacını göstərir: iki Text uşağı olan View. Ekrana HTML yox, bu ağac çatır.',
  },
  {
    title: 'Layout default-ları da fərqlidir',
    caption:
      'Hər View flex container-dir. Layout engine Yoga default olaraq column, stretch və flexShrink 0 işlədir, web-dən fərqli. Yoga native kodda işləyir, ona görə Jest-in çap edəcəyi ölçü yoxdur.',
  },
]

export const legend = [
  'indi yaradılır',
  'sakit style və ya view',
  'tətbiq olunan style',
  'gözlədiyi heç nəyi almır',
  'boş',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          React Native HTML render etmir. <Term>Hər host component native view-a çevrilir</Term> (View, native text
          view, image view) və <Term>hər view yalnız ona ötürdüyün style-ı alır</Term>. Selector, cascade və view-lar
          arasında miras yoxdur. Yeganə istisna Text-dir: Text içində Text span-ları olan tək native text-ə çevrilir və
          span-lar xarici Text-dən miras alır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Style array-ləri">
            <Code>style={'{[a, b, cond && c]}'}</Code> soldan sağa birləşir; hər xüsusiyyətdə sonrakı object qalib
            gəlir, <Code>false</Code>, <Code>null</Code> və <Code>undefined</Code> elementləri ötürülür.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Cascade yoxdur">
            View-dakı <Code>color</Code> və ya <Code>fontFamily</Code> içindəki Text-ə ötürülmür. Ortaq mətn style-ını
            hər Text-ə qoy və ya app üçün bir Text komponenti düzəlt.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Default olaraq flexbox">
            hər View uşaqlarını Yoga ilə düzür: <Code>flexDirection: 'column'</Code>, <Code>alignItems: 'stretch'</Code>
            , <Code>flexShrink: 0</Code>. <Code>display: block</Code>, float və grid yoxdur.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Hər string-i <Text> içinə qoy; View-da çılpaq string telefonda xətadır.',
            'Cascade olacağına ümid etmək əvəzinə font və rəngi daşıyan bir neçə app komponenti (AppText, Title) düzəlt.',
            'Style-ları array ilə birləşdir və override-ı sona qoy; istəyə bağlı hissələr üçün cond && style işlət.',
            'Style object-lərini komponentdən kənarda və ya StyleSheet.create-də saxla ki, hər render-də yeni olmasınlar.',
            'Column layout gözlə: sətirlər üçün flexDirection: "row" lazımdır, uşaqlar isə sən deməsən kiçilmir.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Heç vaxt çatmayan font">
            Ekranın kök View-una <Code>fontFamily</Code> qoymaq onun altındakı Text-də heç nəyi dəyişmir (quiz 1).
          </Trap>
          <Trap title="undefined da override edir">
            Array-də sonra gələn <Code>padding: undefined</Code> olan object əvvəlki padding-i undefined ilə əvəz edir
            (quiz 3). Əvəzinə key-i yazma.
          </Trap>
          <Trap title="View-da string">
            <Code>{'<View>hello</View>'}</Code> telefonda “Text strings must be rendered within a &lt;Text&gt;
            component” ilə düşür. Burada işlədilən Jest mock-ları bunu yoxlamır, ona görə nümunə xətanı göstərə bilmir.
          </Trap>
          <Trap title="Console nə göstərir">
            StyleSheet və renderer React Native 0.80-in real JavaScript-idir; native view-lar test mock-larıdır, ona
            görə çıxış hər view-un aldığı props-u göstərir. İç-içə Text arasında miras və bütün layout (Yoga) native
            kodda baş verir, Jest-də isə o yoxdur, ona görə çap ediləcək ölçü və ya ekrandakı rəng yoxdur.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.jsx"
            question="Bu pull request-i approve edərdinmi? O, fontFamily-ni bir dəfə kök View-a qoyur ki, “hər Text Inter işlətsin”. title hansı font-u alır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. fontFamily-ni View alır, Text isə onu heç oxumur: View-dan cascade yoxdur. title default font-da qalır. Ortaq AppText komponenti işlət və ya font-u hər Text style-ına qoy."
          />
          <Quiz
            filename="predict.jsx"
            question="Düymənin style array-i: əvvəl red, sonra button style-ı, false olan disabled bayrağı və sonda primary. flatten nə verir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="padding 12 ilə blue. Hər sonrakı object əvvəlkini xüsusiyyət-xüsusiyyət override edir, ona görə red gray-ə, gray isə blue-ya uduzur; false ötürülür."
          />
          <Quiz
            filename="predict.jsx"
            question="Sonrakı style padding-i undefined edir. Flatten-dən sonra nə qalır?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="padding undefined-dir: key sonrakı object-də var, ona görə 8-i əvəz edir. Override istəmədiyin vaxt key olmasın deyə style-ı spread et və ya elə qur."
          />
        </div>
      </Section>
    </Article>
  )
}
