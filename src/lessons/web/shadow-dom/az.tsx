import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Shadow DOM". Technical terms (shadow root, shadow tree, host, selector, query, inherit,
 * custom property, ::part, :host, mode, style…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Səhifə və onun stilləri',
    caption:
      'Səhifədə üç rule və iki element var: <p> və <x-card>. Hələlik bir ağac var, document, və hər rule onun içindəki hər elementə çata bilir.',
  },
  {
    title: 'attachShadow ikinci ağac əlavə edir',
    caption:
      'attachShadow x-card-a shadow root verir: ayrıca ağacın başlanğıcı. O, document ağacından kənarda, host-dan asılır. Qırıq xətt yeganə bağlantıdır.',
  },
  {
    title: 'Shadow tree-nin öz stilləri var',
    caption:
      'innerHTML shadow root-u doldurur: <style>, <p> və <h3>. Həmin <style> yalnız bu ağacın içində işləyir; səhifənin öz <p>-si onu heç vaxt görmür.',
  },
  {
    title: 'Səhifənin <p>-si qırmızı və qalındır',
    caption:
      'Burada yenilik yoxdur: səhifənin p { color: red; font-weight: bold } rule-u səhifənin <p>-sinə uyğun gəlir. Shadow stilinin italic-i çölə sızmır, ona görə normal qalır.',
  },
  {
    title: 'Eyni rule sərhəddə dayanır',
    caption:
      'Shadow <p> də <p>-dir, amma səhifə selector-ları shadow tree-nin içində heç vaxt uyğun gəlmir. Rule sərhəddə dayanır: qırmızı yox, qalın yox.',
  },
  {
    title: 'Host teal yox, navy-dir',
    caption:
      'x-card hər iki tərəfdən uyğun gəlir: çöldə x-card { color: navy }, içəridə :host { color: teal }. Host üçün çöldəki rule qalib gəlir, ona görə səhifə komponenti həmişə yenidən stilləyə bilər.',
  },
  {
    title: 'Inherit olunan dəyərlər içəri keçir',
    caption:
      'Inheritance ağacı izləyir və shadow <p> host-un altındadır. O, x-card-dan navy-ni inherit edir, italic-i isə shadow stilindən alır. Weight 400 qalır: onu heç nə təyin etmədi.',
  },
  {
    title: '::part bir qapı açır',
    caption:
      '<h3>-də part="title" var, yəni komponent onu export edir. x-card::part(title) içəri çatan yeganə səhifə selector-udur və yalnız belə işarələnmiş element-lərə çatır.',
  },
  {
    title: ':host səhifənin boş buraxdığını doldurur',
    caption:
      'Səhifə x-card-ın display-ini heç vaxt təyin etmir, ona görə :host { display: block } işləyir. :host komponentin default-udur; səhifənin öz rule-ları danışdığı yerdə qalib gəlir.',
  },
  {
    title: 'Query-lər də sərhəddə dayanır',
    caption:
      'document.querySelectorAll("p") 2 yox, 1 tapır. DOM query-ləri document ağacını gəzir və shadow root-a heç vaxt girmir. Bilərəkdən içəri girmək üçün host.shadowRoot istifadə et.',
  },
  {
    title: 'Shadow tree onun uşaqları deyil',
    caption:
      'host.children boşdur. Shadow tree append olunmayıb, attach olunub: x-card-ın hələ də öz uşaq element-i yoxdur. Slot-lar məhz burada lazım olur.',
  },
  {
    title: 'Bir sərhəd, keçməyin üç yolu',
    caption:
      'Selector-lar və query-lər shadow root-da dayanır. Onu üç şey keçir: inherit olunan dəyərlər, export olunan element-lər üçün ::part və host-un özünə çöldən yazılan rule-lar.',
  },
]

export const legend = ['bu addımda diqqətdə', 'shadow tree', 'stil həll olundu / inherit olundu', 'document']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Shadow root</Term> bir element-dən, onun <Term>host</Term>-undan asılan ikinci DOM ağacıdır. O, append
          olunmur, attach olunur: host-un uşaqları dəyişmir və document ağacı onu içinə almır. Document ağacını gəzən hər
          şey (səhifə stylesheet-lərindəki selector-lar, <Code>querySelector</Code>) host-da dayanır. Brauzer yenə də
          shadow tree-ni host-un yerində render edir, cascade və inheritance isə iki ağacı host vasitəsilə bağlayır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-neutral" name="Sərhəddə dayanır">
            səhifə selector-ları, o cümlədən <Code>*</Code> və adi tag selector-ları; <Code>document</Code>-dən edilən
            DOM query-ləri; id-lər, onlar yalnız öz ağaclarında unikal olmalıdır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Sərhədi keçir">
            host vasitəsilə inherit olunan property-lər (<Code>color</Code>, <Code>font</Code>…); onlar kimi inherit
            olunan custom property-lər; komponentin <Code>part</Code> ilə işarələdiyi element-lər üçün{' '}
            <Code>::part()</Code>.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Host-un özü">
            hər iki tərəfdən uyğun gəlir. Səhifə rule-ları komponentin <Code>:host</Code> rule-larını üstələyir, ona görə{' '}
            <Code>:host</Code> səhifənin dəyişə biləcəyi default-dur. <Code>!important</Code> ilə sıra tərsinə çevrilir və
            komponent qalib gəlir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Shadow root-dakı stillər yalnız onun içində, səhifə stilləri isə yalnız onun çölündə işləyir, host element istisna olmaqla.',
            'Inheritance flat tree-ni izləyir: shadow element host-dan elə inherit edir ki, sanki host-un uşağıdır.',
            'Custom property-lər də inherit olunur, ona görə var(--accent) komponenti çöldən theme etməyin nəzərdə tutulan yoludur.',
            '::part(name) export olunmuş element-i çöldən stilləyir; o, daha da zəncirlənə bilməz (::part(a) span etibarsızdır).',
            'mode: "closed" yalnız host.shadowRoot-u script-lərdən gizlədir. Stillər hər iki mode-da eyni cür encapsulate olunur.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="* ilə reset rəngi yenə də sızdırır">
            <Code>{'* { color: red }'}</Code> shadow tree-nin içində heç vaxt uyğun gəlmir, amma host-a uyğun gəlir, rəng
            isə inherit olunur. <Code>margin</Code> kimi inherit olunmayan property-lər brauzerin default-larında qalır.
          </Trap>
          <Trap title="Closed mode təhlükəsizlik deyil">
            Closed root yenə də səhifənin JavaScript dünyasında yaşayır. Komponentdən əvvəl işləyən kod{' '}
            <Code>attachShadow</Code>-u dəyişə bilər. Ondan içəri əl uzatmağın qarşısını almaq üçün istifadə et, sirləri
            qorumaq üçün yox.
          </Trap>
          <Trap title="Font-lar və @font-face">
            Shadow root-un içindəki <Code>@font-face</Code> rule-ları bütün brauzerlərdə etibarlı tətbiq olunmur. Font-ları
            səhifədə elan et və <Code>font-family</Code>-nin içəri inherit olunmasına icazə ver.
          </Trap>
          <Trap title="Konsol nəyi göstərir">
            <Code>getComputedStyle</Code> resolved dəyərləri qaytarır: rəngləri <Code>rgb()</Code> kimi, font weight-ləri
            rəqəm kimi. Nümunə headless Edge-də, http://localhost üzərindən işləyir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.html"
            question="Closed shadow root və səhifə rule-u p { color: red }. Nə log olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Closed mode çöldəki script-lər üçün host.shadowRoot-u null edir, amma bu kod root-u attachShadow-dan saxlayıb. Səhifənin p rule-u yenə də sərhəddə dayanır, içəridə isə rəngi heç nə təyin etmir, ona görə shadow p default qara olur."
          />
          <Quiz
            filename="predict.html"
            question="Səhifə * { color: red; margin: 0 } deyir. Shadow <p> hansı rəngi və yuxarı margin-i alır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="* shadow tree-nin içində uyğun gəlmir, ona görə margin: 0 heç vaxt <p>-yə çatmır və o, default 1em (16px) saxlayır. Amma * host x-a-ya uyğun gəlir, rəng isə host-dan shadow tree-yə inherit olunur."
          />
          <Quiz
            filename="predict.html"
            question="İki host eyni shadow stilini istifadə edir: p { color: var(--accent, red) }. Hər <p> hansı rəngdədir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Custom property-lər color kimi sərhədi keçərək inherit olunur. Host a --accent: green-i :root-dan inherit edir; host b öz --accent: blue-sunu təyin edir. Qırmızı fallback heç vaxt istifadə olunmur."
          />
        </div>
      </Section>
    </Article>
  )
}
