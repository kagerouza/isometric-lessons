import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Detached DOM nodes". Technical terms (DOM, node, element, detached, GC, WeakRef, listener,
 * state, cache, closure, heap snapshot…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Səhifədə iki siyahı',
    caption:
      'render() 1000 <li> sətirli <ul> qurur və onu body-yə əlavə edir. İki dəfə işləyir: list a və list b, ikisi də document-in hissəsidir.',
  },
  {
    title: 'Tətbiq bir sətri yadda saxlayır',
    caption:
      'state.selected list a-nın 500-cü sətrinə işarə edir, eynilə component-in seçilmiş elementi və ya focus olunmuş element-i saxlaması kimi. Böyük ağaca bir kiçik reference.',
  },
  {
    title: 'Hər iki siyahı səhifədən çıxır',
    caption:
      'remove() hər <ul>-u document-dən çıxarır, a = b = null isə dəyişənləri buraxır. Siyahılar indi detached-dir: səhifədə deyil, hələ azad da olunmayıb.',
  },
  {
    title: 'Səhifədə sətir yoxdur',
    caption:
      'querySelectorAll 0 <li> tapır. DOM ağacı boşdur. Sətirlərin hələ yaddaşda olub-olmaması başqa sualdır və DOM ona cavab verə bilmir.',
  },
  {
    title: 'Real GC-ni gözlə',
    caption:
      'Səhifə gc() çağıra bilmir. untilGC() heç nəyin istinad etmədiyi probe element yaradır və probe yox olana qədər allocate edir. Yox olanda tam GC işləyib.',
  },
  {
    title: 'List b azad olunub, list a yox',
    caption:
      'List b-yə heç nə işarə etmirdi, ona görə GC 1001 node-un hamısını götürdü. List a sağ qaldı: state.selected hələ 500-cü sətrə, 500-cü sətir isə öz <ul>-una çatır.',
  },
  {
    title: 'Bir <li> 1000 sətri saxlayır',
    caption:
      'Hər node öz parent-inə və children-inə işarə edir. 500-cü sətirdən parentNode <ul>-a, children isə hər sətrə çatır. İstənilən node-u saxla, bütün ağacını saxlayırsan.',
  },
  {
    title: 'Düzəliş: sətri burax',
    caption:
      'state.selected = null tətbiqdən list a-ya son yolu silir. Düzəliş DOM-da yox, app state-dədir: remove() öz işini artıq görüb.',
  },
  {
    title: 'İndi list a da gedir',
    caption:
      'Növbəti GC-dən sonra list a-ya WeakRef boşdur. Detached DOM düzəlişini tapdığın kimi sübut et: eyni addımlar, sonra yenə yoxla.',
  },
  {
    title: 'DevTools-da tapmaq',
    caption:
      'Chrome və ya Edge-də Memory paneli detached element-ləri və onların retainer-lərini sıralayır. Heap snapshot-da filter-ə Detached yaz. Path təmizlənəcək dəyişəndə bitir.',
  },
]

export const legend = [
  'bu addımda diqqətdə',
  'səhifədə, istifadədədir',
  'detached, hələ toplanmayıb',
  'detached və yaşadılır: leak',
  'GC işləyib',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Element-i silmək onu document ağacından çıxarır. Onu azad etmir. <Term>Detached</Term> element adi obyektdir
          və garbage collector onu yalnız heç nə ona çatmayanda azad edir: nə dəyişən, nə cache, nə listener, nə də başqa
          node.
        </p>
        <p>
          DOM node-ları sıx bağlıdır: hər node-un <Code>parentNode</Code>, <Code>children</Code> və qonşu bağlantıları
          var. Ona görə silinmiş ağaca bir reference bütün ağaca reference-dir. Seçilmiş sətri, focus olunmuş input-u və
          ya cache-lənmiş element-i saxlayan component onun ətrafındakı hər node-u da saxlayır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-neutral" name="Detached, sonra azad olunub">
            normal hal: element səhifədən çıxıb və kodunda heç nə ona hələ işarə etmir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Detached və saxlanılıb">
            uzunömürlü nəsə hələ ona çatır: app state, id üzrə element-lərin Map-i, <Code>window</Code> və ya{' '}
            <Code>document</Code> üzərində listener, timer-dəki closure.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'remove() və innerHTML = "" node-ları detach edir; yalnız hər reference-i buraxmaq onları azad edir.',
            'Silinmiş ağacın istənilən node-unu saxlamaq parentNode və children vasitəsilə bütün ağacı saxlayır.',
            'Element gedəndə app state və cache-lərdəki element reference-lərini təmizlə.',
            'Element üzərində closure yaradan window və ya document listener-ləri onu yaşadır: unmount-da onları sil.',
            'Leak-ləri DevTools-da tap: Memory paneli, Detached elements və ya heap snapshot filter-inə Detached yaz.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Framework-lər yalnız öz ref-lərini təmizləyir">
            React, Vue və başqaları component unmount olanda sahib olduqları reference-ləri buraxır. Store-a, module
            dəyişəninə və ya üçüncü tərəf kitabxanaya köçürdüyün ref-i təmizləmək sənin işindir.
          </Trap>
          <Trap title="Detached element-lər hələ də işləyir">
            Silinmiş element-i oxuya, dəyişə və yenidən əlavə edə bilərsən (üçüncü quiz). Bu node-ları köçürmək üçün
            faydalıdır və elə buna görə brauzer onları sən saxladıqca azad edə bilmir.
          </Trap>
          <Trap title="Console log obyektləri saxlayır">
            DevTools-da element-i log etmək console açıq olduqca onu yaşadır, ona görə o detached kimi görünür.
            Snapshot çəkməzdən əvvəl console-u təmizlə.
          </Trap>
          <Trap title="Console nə göstərir">
            Səhifə <Code>gc()</Code> çağıra bilmir, ona görə <Code>untilGC()</Code> reference-i olmayan probe element
            toplanana qədər allocate edir, bu isə tam GC-nin işlədiyi deməkdir. Nümunə headless Edge-də işləyir;{' '}
            <Code>done()</Code> checker-ə səhifənin bitdiyini bildirir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.html"
            question="showPanel-i təsdiqləyərdinmi? Panel dərhal silinir. GC-dən sonra o saxlanılırmı?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. resize listener-i heç vaxt silinmir, window səhifə qədər yaşayır və arrow function panel üzərində closure yaradır. O sətir olmadan eyni səhifə freed çap edir. Panel bağlananda listener-i sil və ya addEventListener-ə AbortSignal ötür."
          />
          <Quiz
            filename="predict.html"
            question="Sətirlər id üzrə Map-də cache-lənir, sonra siyahı innerHTML ilə təmizlənir. Nə log olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="innerHTML = '' üç <li>-ni detach edir, amma byId hələ hamısını saxlayır, ona görə onlar GC-dən sağ çıxır və isConnected false-dur. Sətirlər gedəndə entry-ləri sil (və ya byId.clear())."
          />
          <Quiz
            filename="predict.html"
            question="Silinmiş <p> dəyişdirilir, id ilə axtarılır, sonra yenidən əlavə olunur. Nə log olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Detached element canlı obyektdir: textContent hələ dəyişə bilər. getElementById document-də axtarır, ona görə null qaytarır. Eyni element-i əlavə etmək onu yeni mətni ilə geri qoyur."
          />
        </div>
      </Section>
    </Article>
  )
}
