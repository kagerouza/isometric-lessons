import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "DOM events". Technical terms (event, listener, capture, bubble, target, path, default action,
 * delegation, propagation, phase…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Altı listener, bir click',
    caption:
      'spy() window-a, <ul>-a və birinci <li>-yə iki click listener qoyur: biri capture phase üçün, biri bubbling üçün. Hər biri { once: true }-dur. Hələ heç nə işləməyib.',
  },
  {
    title: 'Capture: window-dan aşağı',
    caption:
      'li.click() target-i <li> olan click göndərir. Amma event oradan başlamır: window-dan başlayıb aşağı enir. Əvvəlcə window və <ul> üzərindəki capture listener-lər işləyir. document-də listener yoxdur, event oradan səssiz keçir.',
  },
  {
    title: 'Target-də, phase 2',
    caption:
      '<li>-nin özündə eventPhase 2-dir, AT_TARGET, onun hər iki listener-i üçün. Target-də capture flag-i rol oynamır: ikisi də əlavə olunduqları sıra ilə işləyir.',
  },
  {
    title: 'Bubble: yenidən window-a qədər',
    caption:
      'Sonra event eyni yolu tərsinə qalxır. <ul> və window üzərindəki bubble listener-lər işləyir. Aşağı capture, target, yuxarı bubble: yoldakı hər listener bir dəfə növbə alır.',
  },
  {
    title: 'once: true hamısını sildi',
    caption:
      'Hər spy listener { once: true } ilə əlavə olunmuşdu, ona görə brauzer onu ilk çağırışdan sonra sildi. Səhifədəki növbəti click altısının heç birinə çatmır.',
  },
  {
    title: 'Bütün siyahı üçün bir listener',
    caption:
      'Delegation: <ul>-da tək listener, ikinci <li> hələ yaranmamış əlavə olunub. Sonra insertAdjacentHTML <li><b>two</b></li> əlavə edir. Ona heç bir listener bağlanmayıb.',
  },
  {
    title: 'closest element-i tapır',
    caption:
      '<b>-yə click <ul>-a qədər bubble edir, orada e.target <li> yox, <b>-dir. e.target.closest("li") vurulan element-ə qədər yuxarı qalxır. Bir listener istənilən vaxt əlavə olunan element-lərə xidmət edir.',
  },
  {
    title: 'preventDefault yenə də bubble edir',
    caption:
      'keep-in handler-i preventDefault() çağırır. Event yoluna davam edir: document onu defaultPrevented true ilə eşidir. Yalnız brauzerin sonra edəcəyi iş ləğv olunur, ona görə location.hash boş qalır.',
  },
  {
    title: 'stopPropagation bunun əksidir',
    caption:
      'stop-un handler-i stopPropagation() çağırır. Event document-ə heç çatmır, onun listener-i susur. Default-u heç kim ləğv etməyib, ona görə link açılır: hash #stop olur.',
  },
  {
    title: 'İki ayrı açar',
    caption:
      'Propagation event-i kimin eşidəcəyini həll edir; default action isə brauzerin sonra etdiyi işdir. stopPropagation səfəri bitirir, preventDefault action-u ləğv edir. Biri o birini nəzərdə tutmur.',
  },
]

export const legend = [
  'event indi buradadır',
  'listener gözləyir',
  'listener işlədi / default action işlədi',
  'çatmadı / action ləğv olundu',
  'listener yoxdur',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Event dispatch olunanda əvvəlcə onun <Term>path</Term>-i hesablanır: target və <Code>window</Code>-a qədər
          bütün valideynləri. Path heç bir listener işləməzdən əvvəl sabitlənir. Sonra event onu üç hissədə gəzir:{' '}
          <Code>window</Code>-dan aşağı (<Term>capture</Term>), target-in özündə və yenidən yuxarı (<Term>bubble</Term>).{' '}
          <Code>event.eventPhase</Code> hansı olduğunu deyir: 1, 2 və ya 3. Gəzinti bitəndə brauzer event-in{' '}
          <Term>default action</Term>-unu işlədir (link-ə keçir, formu göndərir, checkbox-u dəyişir), əgər kimsə{' '}
          <Code>preventDefault()</Code> çağırmayıbsa.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Propagation">
            event-i kimin eşidəcəyi. <Code>stopPropagation()</Code> gəzintini cari node-dan sonra bitirir;{' '}
            <Code>stopImmediatePropagation()</Code> həmin node-dakı qalan listener-ləri də buraxır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Default action">
            gəzintidən sonra brauzerin etdiyi iş. <Code>preventDefault()</Code> onu ləğv edir və{' '}
            <Code>defaultPrevented</Code>-i qoyur; event yenə də yolundakı hər listener-ə çatır.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Delegation">
            hər element-ə bir listener əvəzinə konteynerə bir listener. Sonradan əlavə olunan element-ləri də tutur,
            çünki listener içəridəki hər click-in bubble edib keçdiyi node-dadır. <Code>e.target.closest()</Code>{' '}
            element-i tapır; <Code>e.currentTarget</Code> isə konteynerdir.
          </KeyItem>
        </KeyList>
        <p>
          Shadow tree-dən çıxan event-lər yolda retarget olunur: bax{' '}
          <LessonLink course="web" slug="shadow-events">
            Events across the shadow boundary
          </LessonLink>
          .
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'addEventListener(type, fn, true) və ya { capture: true } aşağı gedən yolda dinləyir; default isə yuxarı gedən yolda.',
            'Target-in özündə hər iki növ işləyir, əlavə olunduqları sıra ilə (eventPhase 2).',
            'Hər event bubble etmir: focus, blur, mouseenter və load etmir. Focus-u delegate etmək üçün focusin / focusout istifadə et.',
            '{ once: true } listener-i ilk çağırışdan sonra silir. { passive: true } preventDefault çağırmayacağına söz verir, ona görə scroll heç vaxt listener-i gözləmir.',
            'el.click() və dispatchEvent() listener-ləri sinxron işlədir və eyni yolu gedir, amma e.isTrusted false olur.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Capture listener-də stopPropagation">
            Valideyndəki capture listener propagation-u dayandırsa, target və ondan sonrakı hər şey susur. Bunu edən
            analytics və modal kitabxanaları bütün səhifədə delegation-u sındırır.
          </Trap>
          <Trap title="e.target ən içdəki element-dir">
            Button-un içindəki ikona click etsən, target ikon olur. Delegate olunmuş listener-də{' '}
            <Code>e.target.tagName</Code> yoxlamaq bu click-ləri buraxır; <Code>closest()</Code> buraxmır.
          </Trap>
          <Trap title="Passive listener ləğv edə bilməz">
            Chrome və Edge window, document və body üzərindəki <Code>touchstart</Code>, <Code>touchmove</Code> və{' '}
            <Code>wheel</Code> listener-lərini default olaraq passive edir. Orada <Code>preventDefault()</Code> konsolda
            xəbərdarlıqla nəzərə alınmır, ona görə öz scroll lock-un səssizcə işləmir.
          </Trap>
          <Trap title="Nümunə nəyi simulyasiya edir">
            Click-lər siçandan yox, <Code>el.click()</Code>-dən gəlir. Sintetik event-lər eyni capture, target, bubble
            yolunu gedir və link-ə sintetik click də link-i açır, hash buna görə dəyişir. Səhifə headless Edge-də,
            http://localhost üzərindən işləyir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.html"
            question="Box öz capture listener-ində propagation-u dayandırır. Button-a click olunanda nə log olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Capture yuxarıdan aşağı ilk işləyir, ona görə box-un capture listener-i event button-a çatmazdan əvvəl işləyir. Oradakı stopPropagation gəzintini bitirir: nə button-un listener-i, nə də box-un bubble listener-i işləyir."
          />
          <Quiz
            filename="predict.html"
            question="Link-in listener-i passive-dir və preventDefault çağırır. Nə log olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Passive listener ləğv etməyəcəyinə söz verib, ona görə preventDefault() nəzərə alınmır: defaultPrevented false qalır, brauzer link-i açır və hash #next olur."
          />
          <Quiz
            filename="predict.html"
            question="Button-un iki listener-indən birincisi stopPropagation çağırır. Nə log olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="stopPropagation event-in növbəti node-a keçməsini dayandırır, amma cari node-dakı hər listener yenə işləyir. İkinci button listener-i işləyir; box onu heç eşitmir. stopImmediatePropagation ikincini də buraxardı."
          />
        </div>
      </Section>
    </Article>
  )
}
