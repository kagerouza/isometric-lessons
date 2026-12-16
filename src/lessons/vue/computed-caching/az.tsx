import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Computed caching". Technical terms (computed, getter, cache, dirty, effect, render, template,
 * method, watcher…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Təyin etmək heç nə işlətmir',
    caption:
      'computed() getter-i saxlayır və onu dirty işarələyir. Hələ heç kim total-ı soruşmayıb, ona görə getter işləməyib: runs hələ 0-dır. Computed lazy-dir.',
  },
  {
    title: 'İlk oxuma onu işlədir',
    caption:
      'total.value-nu oxumaq onu dirty tapır, ona görə getter bir dəfə işləyir. O price və qty-ni oxuyur, onlar asılılığa çevrilir, nəticə 20 isə cache-ə düşür.',
  },
  {
    title: 'Sonrakı oxumalar cache-dən gəlir',
    caption:
      'Daha iki oxuma, runs isə hələ 1-dir. Son run-dan bəri asılı olduğu heç nə dəyişməyib, ona görə Vue getter-i çağırmadan cache-dəki 20-ni qaytarır.',
  },
  {
    title: 'Dəyişiklik onu yalnız dirty edir',
    caption:
      'qty.value = 3 heç nəyi yenidən hesablamır. O total-ı dirty işarələyir və orada dayanır: runs hələ 1-dir. total-ı heç kim yenidən oxumasa, getter heç vaxt işləməz.',
  },
  {
    title: 'Növbəti oxuma yenidən hesablayır',
    caption:
      'total.value-nu indi oxumaq onu dirty tapır, getter-i ikinci dəfə işlədir və 30-u cache-ə qoyur. Arada neçə dəyişiklik olsa da, oxuma bir run üçün ödəyir.',
  },
  {
    title: 'Method-un cache-i yoxdur',
    caption:
      'twice setup-dan qaytarılan adi funksiyadır. Template onu çağıra bilər, amma hər çağırış onu yenidən işlədir: Vue-nun onun nəticəsini saxlamağa yeri yoxdur.',
  },
  {
    title: 'Komponentdə computed',
    caption:
      'dbl eyni işi computed kimi görür. O komponentə məxsusdur və komponent unmount olanda dayanır. total kimi, render onu oxuyana qədər gözləyir.',
  },
  {
    title: 'Bir render, hər birinə iki oxuma',
    caption:
      'Template hər birini iki dəfə işlədir. twice() iki dəfə işləyir; dbl bir dəfə, ikinci oxuma cache-dəndir. Bahalı getter ilə fərq məhz budur.',
  },
  {
    title: 'Dəyişiklik dbl-i dirty edir',
    caption:
      'n.value++ dbl-i dirty işarələyir və sonraya bir re-render növbəyə qoyur. Hələ heç bir getter və ya method işləməyib; onları render oxuyacaq.',
  },
  {
    title: 'Hər render method-u yenidən çağırır',
    caption:
      'Re-render dörd dəfə 4 göstərir. twice daha iki dəfə işlədi (cəmi 4), dbl bir dəfə (cəmi 2). Hər re-render, səbəbi nə olursa olsun, template-dəki hər method üçün yenidən ödəyir.',
  },
]

export const legend = [
  'indi işləyir',
  'sakit duran mənbə və ya say',
  'cache-dən gəldi və ya lazım olduğu üçün yenidən hesablandı',
  'dirty, və ya boş yerə təkrar görülən iş',
  'hələ işləməyib',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Code>computed</Code> cache-i və <Term>dirty</Term> bayrağı olan getter-dir. O, ötən dərsdəki effect-lər
          kimidir, bir fərqlə: asılılığı dəyişəndə yenidən işləmir, yalnız özünü dirty işarələyir və öz oxuyanlarına xəbər
          verir. Getter kimsə <Code>.value</Code>-nu oxuyanda və bayraq qalxıq olanda işləyir. React-in{' '}
          <Code>useMemo</Code>-su növbəti render-də yenidən hesablayır; computed isə növbəti oxumada, harada olursa olsun.
        </p>
        <KeyList>
          <KeyItem swatch="bg-neutral" name="Lazy">
            computed təyin etmək heç nə işlətmir. Heç kimin oxumadığı computed heç vaxt işləmir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Cache-lənir">
            dəyişikliklər arasında istənilən sayda oxuma bir run-a başa gəlir. Template onu beş dəfə işlədə bilər.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Dirty olur, yenidən işləmir">
            ardıcıl on dəyişiklik onu on dəfə dirty edir və sıfır dəfə işlədir; növbəti oxuma onu bir dəfə işlədir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Eyni dəyər, xəbər yoxdur">
            yenidən hesablanan dəyər cache-dəkinə bərabərdirsə (<Code>Object.is</Code> ilə), onu oxuyan effect-lər
            yenidən işləmir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Template-də çağırılan method əvəzinə, template və ya effect-in oxuduğu, state-dən törəyən hər şey üçün computed işlət.',
            'Getter-ləri təmiz saxla: fetch yox, başqa state-ə yazma yox, event qeyd etmək yox. Onlar sonra, bir dəfə və ya heç vaxt işləyə bilər.',
            'Computed-a yazma. İki tərəfli dəyər lazımdırsa, ona get və set ver, set isə mənbəyə yazsın.',
            'Yeni dəyəri yalnız nəsə dəyişəndə qaytar: hər dəfə təzə array quran getter eyni-dəyər qısayolundan istifadə edə bilmir.',
            'Data dəyişəndə nəsə baş verməlidir? Bu watcher-dir, növbəti dərs.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Getter-də side effect-lər">
            Getter daxilində analytics, storage-ə yazmaq və ya başqa ref-ləri dəyişmək yalnız kimsə onu oxuyanda və hər
            dəyişikliyə bir dəfə işləyir. Bu side effect-i render-dən asılı edir, onu isə qabaqcadan bilmək olmur.
          </Trap>
          <Trap title="Template-də method-lar">
            <Code>{'{{ format(price) }}'}</Code> komponentin hər render-ində işləyir, səbəbi nə olursa olsun: əlaqəsiz
            input-a basılan hərf onu re-render edir və yenidən ödəyir. Ucuz formatlama üçün bu normaldır; uzun list-i
            filtrləmək üçün computed işlət.
          </Trap>
          <Trap title="Vue-nun izləyə bilmədiyi şeyləri oxumaq">
            <Code>{'computed(() => Date.now())'}</Code> və ya <Code>localStorage</Code> oxuyan getter ilk dəyəri
            həmişəlik cache-ləyir, çünki onu dirty etmək üçün reactive heç nə dəyişmir.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə Node-da real Vue 3.5 ilə işləyir; komponent runtime <Code>template</Code> string-i işlədir,{' '}
            <Code>html()</Code> və <Code>tick()</Code> isə checker-in helper-ləridir (səhifənin HTML-i və{' '}
            <Code>await nextTick()</Code>). Quiz-lər <Code>import</Code> sətrini buraxır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu analytics dəyişikliyini approve edərdinmi? Neçə event qeyd olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. İki dəyişiklik badge-i yalnız dirty edir, ona görə heç nə qeyd olunmur; sonra iki oxuma bir run-a başa gəlir, yəni bir event. Say baxışlardan yox, badge-i nə vaxt və neçə dəfə oxuduqlarından asılıdır. Event-i watcher-də və ya badge-in göstərildiyi yerdə qeyd et."
          />
          <Quiz
            filename="predict.js"
            question="n dörd dəfə dəyişir. isBig-i oxuyan effect neçə dəfə işləyir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Əvvəldə bir dəfə və isBig true olanda bir dəfə. n = 2 və n = 3 isBig-i yenidən hesablayır, amma o hələ false-dur, ona görə oxuyanlarına xəbər verilmir. n = 30 onu true saxlayır."
          />
          <Quiz
            filename="predict.js"
            question="Kod computed-a yazır. Nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Setter-i olmayan computed read-only-dir: Vue xəbərdarlıq edir və yazmanı nəzərə almır, ona görə o hələ Hi Ana oxuyur. first-i dəyişmək onu dirty edir, növbəti oxuma Hi Cem verir."
          />
        </div>
      </Section>
    </Article>
  )
}
