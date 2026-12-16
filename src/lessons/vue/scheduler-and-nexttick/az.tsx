import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "The scheduler and nextTick". Technical terms (scheduler, queue, job, flush, render, effect, DOM,
 * microtask, nextTick, props, watcher…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Mount dərhal render edir',
    caption:
      'mount() App-i render edir, App-in render-i Child-ı yaradır, o da render olunur. Bu ilk render sinxrondur: hər iki sətir mount qayıtmazdan əvvəl çap olunur.',
  },
  {
    title: 'DOM data-ya uyğundur',
    caption: 'html() səhifəni oxuyur: 0 və 0. Hər komponentin render-i oxuduğunu izləyən effect-dir: App b-ni oxudu, Child a-nı.',
  },
  {
    title: 'On yazma, bir job',
    caption:
      'Hər b.value++ App-in render effect-ini trigger edir, amma komponentin effect-i yerindəcə işləmir: queue-ya update job-u qoyur. Doqquz dəfə job artıq oradadır.',
  },
  {
    title: 'DOM hələ köhnədir',
    caption:
      'b 10-dur, amma səhifə hələ 0 deyir: heç nə render olunmayıb. Dəyişiklikdən dərhal sonra DOM-u oxumaq sənə ondan əvvəlki vəziyyəti verir.',
  },
  {
    title: 'Son dəyərlə bir render',
    caption:
      'Queue microtask-da boşalır. App b = 10 ilə bir dəfə render olunur. Child render olunmur: nə props-u dəyişdi, nə də a.',
  },
  {
    title: 'nextTick-dən sonra DOM yenidir',
    caption:
      'nextTick() həmin flush-ın sonu üçün promise qaytarır. O resolve olanda səhifə 10 göstərir. Kod yenilənmiş DOM-u oxumalıdırsa, onu await et.',
  },
  {
    title: 'Əvvəl child-ın job-u',
    caption: 'a.value = 1 yalnız Child-ın render effect-ini trigger edir, ona görə queue-ya birinci Child-ın job-u düşür.',
  },
  {
    title: 'Queue sıralanıb',
    caption:
      'b.value = 11 App-in job-unu queue-ya qoyur. Vue hər job-u komponent id-sinə görə yerləşdirir, parent isə child-larından əvvəl yaradılır, ona görə App indi Child-ın qabağındadır.',
  },
  {
    title: 'Parent-lər child-lardan əvvəl update olunur',
    caption:
      'Flush əvvəl App-i, sonra Child-ı işlədir. Parent-in render-i child-ın props-unu dəyişsəydi, child onun içində update olunardı və öz job-u atılardı, ona görə bir flush-da heç bir komponent iki dəfə render olunmur.',
  },
  {
    title: 'Bir flush, hər ikisi yenidir',
    caption: 'Səhifə 11 və 1-i birlikdə göstərir. Bir flush daxilində DOM heç vaxt parent-in yeni state-ini child-ın köhnəsi ilə göstərmir.',
  },
  {
    title: 'Loop-da await hər dəfə render edir',
    caption:
      'Hər yazmadan sonra await nextTick() queue-ya hər dəfə boşalmaq imkanı verir: üç yazma, üç render. Batching yalnız eyni tick-də edilən yazmalara kömək edir.',
  },
]

export const legend = [
  'indi işləyir və ya render olunur',
  'sakit duran ref və ya queue-dakı job',
  'render olunub, DOM yenidir',
  'DOM data-dan geri qalır, render yenidən ödənilir',
  'buraxılıb, render olunmayıb',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Komponentin render-i effect-dir, amma sənin yazmanın içində yenidən işləmir. Yazma onu trigger edir, trigger isə{' '}
          <Term>scheduler</Term>-in queue-suna bir dəfə update <Term>job</Term>-u qoyur. Queue sənin kodun bitəndən sonra
          microtask-da boşalır: əvvəl <Code>flush: 'pre'</Code> watcher-lər, sonra komponent update-ləri (əvvəl
          parent-lər), sonra <Code>'post'</Code> callback-lər. <Code>nextTick()</Code> həmin flush-ın sonu üçün
          promise-dir. React setState çağırışlarını eyni cür toplayır; Vue isə hər reactive yazmanı toplayır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Hər komponentə bir job">
            artıq queue-da olan komponent yenidən queue-ya düşmür, ona görə on yazma son dəyərlə bir render-ə başa gəlir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="DOM gecikir">
            yazma ilə flush arasında səhifə köhnə vəziyyəti göstərir. DOM-u oxuyan kod gözləməlidir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="id-yə görə sıralanır">
            job-lar komponentlərin yaranma ardıcıllığı ilə işləyir, ona görə parent həmişə child-larından əvvəl update
            olunur, parent-in props-u ilə artıq update olunan child isə yenidən render olunmur.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Yalnız dəyişən">
            props-u və öz data-sı dəyişməyən child ümumiyyətlə render olunmur.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Bir istifadəçi hərəkəti üçün bütün dəyişiklikləri birdən et; aralarında DOM lazım deyilsə, await etmə.',
            'Dəyişiklikdən sonra yeni DOM-u ölçməzdən, focus etməzdən və ya scroll etməzdən əvvəl await nextTick() et.',
            'Kod komponentə aiddirsə, nextTick əvəzinə flush: post ilə watcher və ya onUpdated seç.',
            'setTimeout(0)-ı “render-i gözlə” kimi işlətmə: təsadüfən işləyir və lazım olduğundan gec işləyir.',
            'Test-lərdə yoxlamadan əvvəl hər hərəkətdən sonra await nextTick() et (və ya test kitabxanasının verdiyi helper-i).',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Yazmadan dərhal sonra DOM-u oxumaq">
            <Code>list.push(x)</Code>, sonra <Code>querySelectorAll('li')</Code> köhnə elementləri sayır. Focus, scroll
            və ölçmə kodu elementi tapmır və ya onu köhnə yerində tapır.
          </Trap>
          <Trap title="Yazmadan əvvəl queue-ya düşən microtask-lar">
            Flush da microtask-dır. Yazmandan əvvəl queue-ya düşən <Code>.then()</Code> flush-dan əvvəl işləyir və köhnə
            DOM-u görür; ondan sonra düşən yenisini görür. Təxmin etmək əvəzinə <Code>nextTick</Code> işlət.
          </Trap>
          <Trap title="Loop-da await">
            Yazmalar loop-unda <Code>await</Code> queue-ya hər dəfə boşalmağa imkan verir: n yazma, n render.
            Dəyişiklikləri topla, sonra bir dəfə yaz.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə Node-da real Vue 3.5 ilə işləyir. Komponentlər render funksiyaları işlədir ki, hər render bir sətir çap
            etsin; <Code>html()</Code> checker-in səhifənin HTML-ini qaytaran helper-idir. Quiz-lər <Code>import</Code>{' '}
            sətrini buraxır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu ən yeni mesaja scroll dəyişikliyini approve edərdinmi? Hansı mesaja scroll edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. push yalnız list-in render-ini queue-ya qoyur; DOM-da hələ bir element var, ona görə hello-ya yox, hi-yə scroll edir. send-i async et və list-i sorğulamazdan əvvəl await nextTick() et."
          />
          <Quiz
            filename="predict.js"
            question="İki promise callback-i, biri yazmadan əvvəl, biri sonra, sonra nextTick. Nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="A yazmadan əvvəl queue-ya düşdü, ona görə flush-dan əvvəl işləyir: 0. Yazma flush-ı B-dən qabaq microtask kimi queue-ya qoyur, ona görə B artıq 1 görür. nextTick-dən sonra səhifə 1 göstərir."
          />
          <Quiz
            filename="predict.js"
            question="Watcher n dəyişəndə double-ı yeniləyir. Komponent neçə dəfə update olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Bir dəfə. Watcher-in default flush-ı pre-dir: o eyni flush-da, komponentin job-undan əvvəl işləyir, ona görə render olanda double artıq 10-dur."
          />
        </div>
      </Section>
    </Article>
  )
}
