import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Events across the shadow boundary". Technical terms (event, target, listener, shadow root,
 * shadow tree, host, composed, bubbles, retarget, composedPath, CustomEvent, phase…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Komponentin içində düymə',
    caption:
      'x-btn-in shadow tree-si <button id="inner"> saxlayır. İki listener gözləyir: biri shadow root-da, biri çöldə, document-də.',
  },
  {
    title: 'Click düymədən başlayır',
    caption:
      'inner.click() real target-i shadow tree-nin dərinliyindəki düymə olan click göndərir. İstənilən bubble edən event kimi o, root-a doğru qalxır.',
  },
  {
    title: 'İçəridə target düymədir',
    caption:
      'Shadow root-da listener düymə ilə eyni ağacdadır, ona görə event.target inner-dir. Komponentin içindəki kod öz element-lərini görür.',
  },
  {
    title: 'Çölə çıxanda target retarget olunur',
    caption:
      'click composed-dur, ona görə shadow root-dan çıxıb host-da davam edir. Buradan etibarən event.target host-a yenidən yazılır: document inner-i yox, host-u görür.',
  },
  {
    title: 'composedPath() bütün səfəri danışır',
    caption:
      'composedPath() event-in keçdiyi hər node-u sadalayır: düymədən yuxarı shadow root, host, body, html, document və window.',
  },
  {
    title: 'Retarget içərini gizli saxlayır',
    caption:
      'Səhifə üçün komponent bir element-dir: click-lər x-btn-dən gəlir. Closed shadow root daha da irəli gedir: çöldən composedPath() host-da dayanır.',
  },
  {
    title: 'Custom event, composed: false',
    caption:
      'new CustomEvent("pick", { bubbles: true, composed: false }) yaratdığın event-lər üçün default-dur. O, düymədən shadow root-a qədər bubble edir və root-un listener-i onu eşidir.',
  },
  {
    title: 'O, shadow root-da dayanır',
    caption:
      'Composed olmamaq o deməkdir ki, shadow tree-dən heç vaxt çıxmır. Document listener-i işləmir: çıxmaq üçün təkcə bubbles: true kifayət deyil.',
  },
  {
    title: 'composed: true sərhədi keçir',
    caption:
      'İkinci pick composed-dur. O, root-a qədər bubble edir, host-a keçir və document-ə çatır, çıxarkən click kimi retarget olunur.',
  },
  {
    title: 'İki flag, iki sual',
    caption:
      'bubbles: o, target-indən yuxarı qalxırmı? composed: shadow tree-dən çıxa bilərmi? Səhifə üçün nəzərdə tutulan komponent event-inə hər ikisi lazımdır. click və input kimi brauzer UI event-ləri artıq composed-dur.',
  },
]

export const legend = ['composed event / diqqətdə', 'shadow tree / composed deyil', 'listener eşitdi', 'document']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Shadow tree-dəki event <Term>composed path</Term> ilə hərəkət edir: shadow tree boyunca yuxarı, sonra, çıxmağa
          icazə varsa, host və document boyunca davam edir. Sərhəddə iki şey baş verir. <Term>Composed</Term> olmayan
          event-lər shadow root-da dayanır. Keçən event-lər isə <Term>retarget</Term> olunur: çöldəki hər listener{' '}
          <Code>event.target</Code>-i host kimi görür, ona görə komponent tək element kimi görünür.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="composed: true">
            shadow tree-dən çıxa bilər. Brauzer UI event-ləri (click, input, keydown, focus…) composed-dur.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="composed: false">
            <Code>new Event</Code> və <Code>new CustomEvent</Code> üçün default. Necə bubble etməsindən asılı olmayaraq
            shadow root-un içində qalır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Retarget">
            hər listener öz ağacındakı ən yaxın target-i görür. İçəridə: düymə. Çöldə: host. <Code>composedPath()</Code>{' '}
            real marşrutu göstərir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'bubbles event-in target-indən yuxarı qalxıb-qalxmadığına, composed isə shadow sərhədini keçə bilib-bilmədiyinə qərar verir.',
            'Səhifə üçün nəzərdə tutulan komponent event-inə hər ikisi lazımdır: new CustomEvent(name, { bubbles: true, composed: true }).',
            'Shadow root-dan çöldəki listener-lər event.target-i host kimi, içəridəkilər isə orijinal target kimi görür.',
            'composedPath() open shadow tree-lərin node-larını daxil edir; çöldən baxanda closed tree-nin içindəki node-lar çıxarılır.',
            'Bubble etməyən composed event belə host-un özünə target phase-də çatır, çünki orada onun target-i host-dur.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Event delegation host-u görür">
            Səhifə səviyyəsində <Code>{"e.target.matches('button')"}</Code> komponentlərin içindəki düymələr üçün işləmir:
            target host-dur. Root open-dursa, element-i tapmaq üçün <Code>e.composedPath()</Code> istifadə et.
          </Trap>
          <Trap title="Yenidən göndərilən event-lərə hər iki flag lazımdır">
            Click-i öz event-i kimi yenidən göndərən komponent <Code>composed: true</Code> verməlidir, əks halda səhifənin
            listener-i heç vaxt işləmir və heç nə xəta bildirmir.
          </Trap>
          <Trap title="event.target saxladığın müddətdə dəyişir">
            Retarget hər listener üçün ayrıca hesablanır. İçəridəki listener-də <Code>e.target</Code>-i saxlayıb sonra çöl
            koddan oxumaq daxili element-i verir, çöl kod isə ona çata bilmir.
          </Trap>
          <Trap title="Konsol nəyi göstərir">
            Shadow root <Code>#document-fragment</Code> (onun nodeName-i) kimi çap olunur, <Code>window</Code>-un isə
            nodeName-i yoxdur, ona görə nümunə onu əl ilə adlandırır. Headless Edge-də işləyir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.html"
            question="Listener host-dadır. event.target və composedPath()-in ilk elementi nədir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Host öz shadow tree-sindən çöldədir, ona görə onun listener-i retarget olunmuş target-i görür: x-a. Root open-dur, ona görə composedPath() yenə də real target-dən, <b>-dən başlayır."
          />
          <Quiz
            filename="predict.html"
            question="Bir open root, bir closed. Document listener-i hər dəfə nə görür?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Open root üçün path b, shadow root, x-a, body, html, document, window-dur: 7. Closed üçün içəridəki node-lar çöl listener-lərindən gizlədilir, ona görə path host-dan başlayır: x-b, body, html, document, window."
          />
          <Quiz
            filename="predict.html"
            question="Bubble etməyən composed event. Onu kim eşidir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="composed onun shadow tree-dən çıxmasına icazə verir, host-da isə retarget olunur, ona görə host onun target-idir: host listener-i target phase-də (2) işləyir. O, bubble etmir, ona görə document-ə heç vaxt çatmır."
          />
        </div>
      </Section>
    </Article>
  )
}
