import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Slots". Technical terms (slot, light DOM, shadow tree, host, assign, fallback, slotchange,
 * ::slotted, text node, selector…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Host-un uşaqları',
    caption:
      'user-card-ın səhifədə iki uşağı var: <span slot="name"> və <p>. Onlar adi light DOM-dur: onları səhifə yazıb və səhifənin .name rule-u span-a uyğun gəlir.',
  },
  {
    title: 'İki slot-lu shadow tree',
    caption:
      'Shadow tree named slot-u <h3>-ün içinə, default slot-u isə onun altına qoyur. Shadow root yarananda host öz uşaqlarını yox, shadow tree-ni render edir.',
  },
  {
    title: 'Span yerindən tərpənmədi',
    caption:
      'Slot-a qoymaq uşağın harada yaşadığını yox, harada render olunduğunu dəyişir. span.parentNode hələ də user-card-dır və card.querySelector onu light DOM-da tapır.',
  },
  {
    title: 'slot="name" named slot-u seçir',
    caption:
      'Span-ın slot attribute-u <slot name="name">-ə uyğun gəlir, ona görə ora assign olunur və <h3>-ün içində render olunur. assignedSlot uşaqdan onun slot-una işarə edir.',
  },
  {
    title: 'Assign olunub, ona görə fallback yoxdur',
    caption:
      'named.assignedElements() span-ı göstərir. Nəsə assign olunduğu üçün slot-un öz məzmunu, “anonymous”, render olunmur. Heç nə assign olunmasaydı, render olunardı.',
  },
  {
    title: 'Qalan hər şey default slot-a gedir',
    caption: 'Adı olmayan <slot> slot attribute-u olmayan hər uşağı götürür. Burada bu, <p>-dir.',
  },
  {
    title: 'Text node-lar da sayılır',
    caption:
      'assignedNodes() 1 yox, 4 qaytarır: tag-lər arasındakı boşluqlar üç text node-dur və onlar da slot-a düşür. assignedElements() onları ötürür.',
  },
  {
    title: 'Slot olunmuş uşaqlarda səhifə stili qalib gəlir',
    caption:
      'Span hər iki tərəfdən stillənir: səhifədən .name { green }, shadow-dan ::slotted(span) { red; 700 }. Hər ikisi danışanda səhifə qalib gəlir, ona görə yaşıldır; 700 isə ::slotted-dən gəlir.',
  },
  {
    title: 'slotchange-i dinlə',
    caption: 'slotchange slot-a assign olunan node-ların dəsti dəyişəndə həmin slot-da işləyir.',
  },
  {
    title: 'Host-a uşaq əlavə et',
    caption:
      'Yeni <em> user-card-ın light DOM-una qoşulur. Onun slot attribute-u yoxdur, ona görə default slot-a assign olunur. Script davam edir və əvvəlcə "appended" log edir.',
  },
  {
    title: 'slotchange sonra gəlir',
    caption:
      'slotchange append-in içində işləmir. O, növbəyə qoyulur və script bitəndən sonra, hər dəyişiklik üçün bir dəfə işləyir; default slot-da indi p və em var.',
  },
  {
    title: 'Light DOM çöldə yaşayır, içəridə render olunur',
    caption:
      'Slot olunmuş uşaqlar səhifəyə məxsusdur: səhifə query-ləri onları tapır, səhifə stilləri onlarda qalib gəlir. Komponent yalnız onların harada görünəcəyinə qərar verir və ::slotted default-ları əlavə edir.',
  },
]

export const legend = ['bu addımda diqqətdə', 'shadow tree', 'slot-a assign olunub', 'light DOM']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Host-un uşaqları (onun <Term>light DOM</Term>-u) heç vaxt shadow tree-yə köçmür. <Term>Slot</Term> shadow
          tree-dəki yer tutucudur, brauzer isə light uşaqları slot-lara <Term>assign</Term> edir: hər uşaq host-un uşağı
          olaraq qalaraq öz slot-unun yerində render olunur. Səhifə query-lərinin slot olunmuş məzmunu hələ də tapmasının
          və səhifə stillərinin ona tətbiq olunmasının səbəbi budur. Komponent yalnız yeri seçir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-neutral" name="Light DOM">
            host-un səhifənin yazdığı öz uşaqları. Onlar document ağacında qalır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Assign">
            <Code>slot="x"</Code> <Code>{'<slot name="x">'}</Code>-ə gedir; slot attribute-u olmayan uşaqlar, text node-lar
            da daxil, default <Code>{'<slot>'}</Code>-a gedir. Uyğun slot yoxdursa, ümumiyyətlə render olunmur.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Slot">
            <Code>assignedNodes()</Code> / <Code>assignedElements()</Code> onun saxladıqlarını göstərir; onun öz uşaqları
            fallback məzmundur və yalnız heç nə assign olunmayanda görünür.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Slot-a qoymaq ağacı yox, render-i dəyişir: parentNode, querySelector və səhifə selector-ları slot olunmuş uşaqları olduqları yerdə görür.',
            'Slot attribute-u olmayan hər uşaq, boşluq text node-ları da daxil, ilk default slot-a gedir.',
            'Slot olunmuş element üçün səhifə rule-ları ::slotted() rule-larını üstələyir; ::slotted() yalnız səhifənin boş buraxdığını doldurur.',
            '::slotted() yalnız yuxarı səviyyəli assign olunmuş element-lərə uyğun gəlir və bir compound selector qəbul edir: içəridəki descendant-lar yox.',
            'slotchange dəyişiklikdən sonra, append və ya remove-un içində yox, assign olunan node-lar fərqlənəndə işləyir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Fallback assign olunan node deyil">
            Fallback görünəndə <Code>assignedNodes()</Code> boşdur. Həqiqətən render olunanı, fallback da daxil, almaq üçün{' '}
            <Code>{'{ flatten: true }'}</Code> ver.
          </Trap>
          <Trap title="slot=-dakı hərf səhvi məzmunu gizlədir">
            <Code>slot</Code>-u mövcud olmayan slot-u adlandıran uşaq heç yerə assign olunmur və render olunmur. Heç nə
            səni xəbərdar etmir.
          </Trap>
          <Trap title="Nəvələr slot olunmur">
            <Code>::slotted(span)</Code> slot olunmuş <Code>p</Code>-nin içindəki <Code>span</Code>-a uyğun gəlmir. Daha
            dərin məzmunu səhifədən stillə və ya slot olunmuş element-dən inherit etməsinə icazə ver.
          </Trap>
          <Trap title="Konsol nəyi göstərir">
            Nümunə bir script-dən log edir; <Code>slotchange</Code> ondan sonra log edir, çünki event{' '}
            <Code>append</Code>-in içində işləmir, növbəyə qoyulur. Headless Edge-də işləyir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.html"
            question="Host text almazdan əvvəl və sonra slot nə göstərir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Heç nə assign olunmayanda assignedNodes() boşdur, amma flatten: true render olunanı qaytarır: fallback mətnini. textContent təyin etmək host-a text node uşağı verir, onu da default slot götürür."
          />
          <Quiz
            filename="predict.html"
            question="Bir uşaq mövcud olmayan slot-u adlandırır. Nə log olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="b mövcud olmayan “nope” slot-unu istəyir, ona görə assign olunmur (assignedSlot null-dur) və render olunmur: offsetHeight-i 0-dır. i-nin slot attribute-u yoxdur və default slot-a gedir."
          />
          <Quiz
            filename="predict.html"
            question="::slotted(span) mavi istəyir. p və span hansı rəngdədir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Slot-a yalnız p assign olunub, ona görə yalnız ::slotted(p) uyğun gəlir. Span p-nin uşağıdır, slot olunmuş element deyil, ona görə ::slotted(span) heç vaxt tətbiq olunmur və o, qırmızını p-dən inherit edir."
          />
        </div>
      </Section>
    </Article>
  )
}
