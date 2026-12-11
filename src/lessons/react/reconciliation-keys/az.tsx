import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Reconciliation and keys". Technical terms (key, index, fiber, state,
 * render, reconciliation, element, list, commit, DOM…) stay in English, as do code and scene labels.
 */

export const steps: StepCopy = [
  {
    title: 'root.render(<App />)',
    caption: 'İki list eyni item-ləri göstərəcək. Yeganə fərq key-dədir: birincisi array index-ini, ikincisi item-in id-sini istifadə edir.',
  },
  {
    title: 'App render olur',
    caption: 'App items = [Milk, Bread] oxuyur və iki <ul> qaytarır, hər birində hər item üçün bir <Row> element-i.',
  },
  {
    title: 'Index key-li sətirlər mount olur',
    caption: 'Hər Row bir fiber alır və onun done state-i məhz fiber-də yaşayır. Burada fiber-lər 0 və 1 key-ləri altında saxlanır.',
  },
  {
    title: 'Id key-li sətirlər mount olur',
    caption: 'İkinci list fiber-lərini m və b id-ləri altında saxlayır. Hələlik hər iki list eyni görünür və eyni davranır.',
  },
  {
    title: 'Birinci list-də Milk-i işarələ',
    caption: 'Klik 0 key-li fiber-də setDone(true) çağırır. Update App-ə yox, yalnız həmin Row-a növbəyə qoyulur.',
  },
  {
    title: 'Yalnız həmin Row render olur',
    caption: 'React yalnız update-in sahibi olan Row-u render edir. Onun fiber-i indi done = true saxlayır.',
  },
  {
    title: 'İkinci list-də Milk-i işarələ',
    caption: 'Eyni klik, eyni nəticə: m key-li fiber indi done = true saxlayır. Hər iki list-də Milk işarəlidir.',
  },
  {
    title: 'add klik: setItems',
    caption: 'add Eggs-i yeni array-in əvvəlinə qoyur və onu App-ə növbəyə qoyur. Hər sətir bir yer aşağı sürüşəcək.',
  },
  {
    title: 'App yenidən render olur',
    caption: 'App indi hər list üçün üç <Row> element-i qaytarır: Eggs, Milk, Bread. React hər birinin hansı köhnə fiber-ə aid olduğunu həll etməlidir.',
  },
  {
    title: 'Index key-lər: mövqeyə görə',
    caption:
      'React hər yeni element-in key-ini köhnə fiber-lər arasında axtarır. 0 key-i indi Eggs-dir, fiber 0 isə hələ də done = true saxlayır. 2 key-i yenidir, Bread təzə fiber alır.',
  },
  {
    title: 'İşarə Eggs-ə keçdi',
    caption: 'Sətirlər yeni label-ları, amma köhnə state-ləri ilə render olur. Eggs işarəlidir, Milk yox. Halbuki heç kim Eggs-ə klikləməyib.',
  },
  {
    title: 'Id key-lər: kimliyə görə',
    caption:
      'İkinci list-də m və b key-ləri köhnə fiber-lərini tapır, onlar sadəcə bir yer aşağı keçir. e key-inin fiber-i yoxdur, ona görə Eggs yuxarıda yeni fiber mount edir.',
  },
  {
    title: 'State öz item-i ilə getdi',
    caption: 'Milk işarəsini saxlayır, yeni Eggs isə işarəsiz başlayır. State item ilə qaldı, çünki key onunla qaldı.',
  },
  {
    title: 'Commit: fərqli DOM işi',
    caption:
      'Index key-lər: React iki <li>-nin mətnini yenidən yazdı və birini sona əlavə etdi. Id key-lər: yuxarıya bir <li> əlavə etdi, qalanlarına toxunmadı. Ekranda eyni mətn, fərqli state.',
  },
]

export const legend = ['render olur / yeni fiber', 'bu dəfə render olub', 'köhnə fiber key ilə tapılıb', 'state update növbədə']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Component-in hər render-də təzə element ağacı qaytarır. Bu element-lər birdəfəlik təsvirlərdir. Qalan şey React-in
          hər component üçün saxladığı <Term>fiber</Term>-dir və state məhz fiber-də yaşayır. <Term>Reconciliation</Term>{' '}
          React-in hər yeni element üçün onun hansı köhnə fiber-i davam etdirdiyini həll etməsidir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Eyni tip, eyni yer">
            köhnə fiber təkrar istifadə olunur. State-i qalır, yalnız props dəyişir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="O yerdə fərqli tip">
            köhnə fiber və altındakı hər şey state ilə birlikdə unmount olur, yenisi mount olur.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="List-də yer key-dir">
            qardaş element-lər arasında React sıraya yox, key-ə görə uyğunlaşdırır. Key fiber-in adıdır.
          </KeyItem>
        </KeyList>
        <p>
          Yəni key performans üçün ipucu deyil. O, hansı state-in hansı item-ə aid olduğunu həll edir.{' '}
          <Code>key={'{i}'}</Code> ilə "sətir 0" "birinci nə varsa" deməkdir, ona görə yuxarıya əlavə etmək sətir 0-ın
          state-ini yeni item-ə verir.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'React yeni ağacı köhnəsi ilə səviyyə-səviyyə müqayisə edir. Hər mövqedə element-in tipinə, list-dəki qardaşlar üçün isə key-ə baxır.',
            'Eyni tip və eyni key: fiber qalır, state qalır, props yenilənir.',
            'Fərqli tip və ya əvvəl olmayan key: köhnə alt ağac unmount olur, təzəsi mount olur. <div> → <section> dəyişikliyi içindəki bütün component-lərin state-ini sıfırlayır.',
            'Key-lər yalnız qardaşlar arasında unikal və sabit olmalıdır: eyni item hər render-də eyni key-i almalıdır.',
            'Component-in key-ini qəsdən dəyişmək onun state-ini sıfırlamağın təmiz yoludur, məsələn <Form key={userId} />.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Sıra dəyişəndə index key-lər sınır">
            Əlavə etmək, silmək, sort və ya filter dəyişiklikdən sonrakı bütün index-ləri sürüşdürür, ona görə state
            (checkbox-lar, input-lar, açıq/bağlı flag-lar) və uncontrolled DOM dəyərləri item ilə yox, mövqe ilə qalır. Index
            key-lər yalnız heç vaxt sırası dəyişməyən və sətirlərində state olmayan list-lər üçün təhlükəsizdir.
          </Trap>
          <Trap title="Təsadüfi key-lər hər şeyi sıfırlayır">
            Render-də <Code>key={'{Math.random()}'}</Code> və ya <Code>key={'{crypto.randomUUID()}'}</Code> hər dəfə yeni
            key verir, ona görə hər sətir hər render-də unmount və yenidən mount olur: state itir, DOM yenidən qurulur, focus
            gedir. Id-ləri bir dəfə, data yarananda yarat.
          </Trap>
          <Trap title="Component-i başqasının içində təyin etmək">
            <Code>App</Code>-in içində yazılmış <Code>function Row()</Code> hər App render-ində yeni funksiyadır. React üçün
            bu eyni yerdə fərqli tipdir, ona görə Row-un state-i hər dəfə sıfırlanır. Component-ləri modulun yuxarı
            səviyyəsində təyin et.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Eyni child, fərqli wrapper: Counter nə log edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="İki klik n-i 2-yə çatdırır. Checkbox eyni yerdə <div>-i <section>-a dəyişir: fərqli tip, ona görə React div-i Counter-i ilə birlikdə unmount edir və təzə Counter-li təzə section mount edir, o da 0-dan başlayır."
          />
          <Quiz
            question="İki fərqli Counter, bir mövqe: nə log olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation={
              'Hər iki branch eyni yerdə key-siz Counter render edir. React üçün bu yeni name prop-u alan eyni fiber-dir, ona görə 2 state-i B-yə keçir. Onları ayırmaq üçün key="A" və key="B" əlavə et.'
            }
          />
          <Quiz
            question="Index key-lər və silmə: hansı sətir işarəlidir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="A-nı silmək 0 və 1 key-lərini saxlayır, 2 key-i isə unmount olur. Fiber 0-da done = true idi və indi B-ni render edir. Ona görə B A-ya aid olan işarəni göstərir, C-nin köhnə fiber-i (2 key-i) isə yox olur."
          />
        </div>
      </Section>
    </Article>
  )
}
