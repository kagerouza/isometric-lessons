import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Reading a stack trace". Technical terms (stack trace, call stack, frame, await, promise,
 * callback, timer, microtask, event loop…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Call stack bir qüllədir',
    caption:
      '17-ci sətir loadUser-i çağırır. Hər çağırış stack-in üstünə bir frame qoyur: əvvəlcə top level, sonra loadUser. Ən üstdəki frame işləyəndir.',
  },
  {
    title: 'JSON.parse throw edir',
    caption:
      'loadUser parse-ı, parse JSON.parse-ı çağırır və JSON.parse "{bad" üzərində throw edir. Error həmin anda bütün qülləni yadda saxlayır. Bu yaddaş stack trace-dir.',
  },
  {
    title: 'Yuxarıdan oxu',
    caption:
      'Trace qülləni yuxarıdan aşağı sıralayır. JSON.parse built-in-dir, ona görə ilk faydalı sətir sənin kodundakı ilk sətirdir: parse, 11-ci sətir. Aşağıdakı sətirlər onu kimin çağırdığını deyir.',
  },
  {
    title: 'route getUser-i çağırır',
    caption:
      'Sonra top level 30-cu sətirdə route()-u çağırır, route isə getUser-i. Təzə qüllədə iki frame. getUser fetchRaw()-u await etmək üzrədir.',
  },
  {
    title: 'await frame-ləri stack-dən götürür',
    caption:
      'await-də getUser dayanır və frame-i stack-dən çıxır. route getUser-i await edir və o da çıxır. İkisi də indi suspended promise kimi gözləyir. Stack yenə boşdur.',
  },
  {
    title: 'later() timer planlaşdırır',
    caption:
      'Top level davam edir: later() tick ilə setTimeout çağırır və dərhal qayıdır. tick timer queue-da gözləyir. later frame-i artıq yoxdur.',
  },
  {
    title: 'getUser boş stack-də davam edir',
    caption:
      'fetchRaw resolve olub, ona görə getUser microtask kimi davam edir. Onun frame-i stack-ə tək qayıdır: route hələ də suspended-dir və getUser-in bitməsini gözləyir.',
  },
  {
    title: 'parse yenə throw edir',
    caption:
      'getUser parse-ı çağırır və JSON.parse throw edir. Bu dəfə real stack cəmi üç frame hündürlüyündədir: getUser-i kimin çağırdığını deyən heç nə yoxdur.',
  },
  {
    title: '"at async" yenidən qurulur',
    caption:
      'V8 getUser-dən onu await edən funksiyaya qədər await zəncirini izləyir və "at async route" əlavə edir. Bu stack frame deyil: nəticənin getdiyi yerdir.',
  },
  {
    title: 'tick event loop-dan işləyir',
    caption:
      'Timer işə düşür və event loop tick-i boş stack-də çağırır. tick parse-ı çağırır və JSON.parse üçüncü dəfə throw edir.',
  },
  {
    title: 'later trace-də yoxdur',
    caption:
      'Trace tick-də bitir. later onu planlaşdırdı, amma timer işə düşməzdən çox əvvəl qayıtdı, setTimeout isə yenidən qurmaq üçün await zənciri saxlamır. Çağıran sadəcə itir.',
  },
  {
    title: 'Üç trace, bir bug',
    caption:
      'Hər trace-i eyni cür oxu: built-in-ləri keç, kodunun ilk frame-indən başla, sonra aşağı get. "at async" sətrindən yuxarıda real stack var; aşağıda isə await zənciri.',
  },
]

export const legend = ['indi işləyir', 'stack-dədir', 'kodunun ilk frame-i', 'throw etdiyi yer', 'gözləyir, yenidən qurulub və ya yoxdur']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Stack trace</Term> error obyekti yaranan anda call stack-in çəkilmiş şəklidir. Hər sətir bir{' '}
          <Term>frame</Term>-dir: işləyən funksiya və onun çatdığı sətir. Ən üst sətir error-un başladığı yerdir;
          aşağıdakı hər sətir yuxarıdakı sətri çağırandır. Sənin işin: kodunun ilk frame-ini tap, həmin sətri oxu,
          sonra pis input-un haradan gəldiyini görənə qədər aşağı get.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Sinxron kod">
            trace bütün hekayədir: hər çağıran top level-ə qədər hələ stack-dədir.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="await-dən sonra">
            real stack davam edən funksiyadan başlayır. V8 onu await edən funksiyalar zəncirini izləyərək{' '}
            <Code>at async …</Code> sətirləri əlavə edir. Bu sətirlər yenidən qurulub və yalnız nəyinsə həqiqətən
            await etdiyi yerdə görünür.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Callback-lər: timer-lər, event-lər, stream-lər">
            trace callback-dən başlayır. Onu planlaşdıran artıq qayıdıb və trace-də yoxdur. Onu tapmaq üçün callback-in
            qeydiyyata alındığı yeri axtar və ya qeydiyyat anında trace log et.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Yuxarıdan oxu, built-in frame-ləri (JSON.parse, node:internal, node_modules) keç və kodunun ilk frame-indən başla.',
            'Frame-dəki sətir nömrəsi davam edən çağırışdır, mütləq səhv olan sətir deyil.',
            '"at async" sətirləri stack-dən yox, await zəncirindən gəlir. await yoxdursa, sətir də yoxdur.',
            'Callback-in trace-i callback-dən başlayır; onu planlaşdıran kod itir.',
            'Default olaraq yalnız 10 frame saxlanır. Dərin recursion-u debug edərkən Error.stackTraceLimit-i artır.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="await-siz return bir frame itirir">
            <Code>return load()</Code> promise-i qaytarır və funksiyanı bitirir, ona görə error baş verəndə o gözləmir
            və <Code>at async</Code> sətri almır. <Code>return await load()</Code> onu trace-də saxlayır.
          </Trap>
          <Trap title="Anonim funksiyaları tapmaq çətindir">
            Inline ötürülən arrow function-lar adsız və ya <Code>Timeout._onTimeout</Code> kimi uydurma adla görünür.
            Debug edə biləcəyin callback-lərə ad ver, buradakı <Code>tick</Code> kimi.
          </Trap>
          <Trap title="Üst frame çox vaxt sənin deyil">
            Built-in-lərin və kitabxanaların throw etdiyi error-lar onların kodunda başlayır. Faydalı sətir adətən iki-üç
            frame aşağıdadır, kodunun onları pis input ilə çağırdığı yerdə.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə hər frame-i <Code>at fn · line N</Code> şəklinə qısaldır və <Code>node:internal</Code> frame-lərini
            gizlədir ki, çıxış sənin path-dən asılı olmasın. Real trace fayl path-ini və sütunu da yazır. Node 26 ilə
            işlət.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="İkinci elementin price-ı yoxdur. Mesaj və ilk üç frame nədir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Error map-ə ötürülən arrow function-un içində baş verir, onun adı yoxdur, ona görə frame-i yalnız path göstərir. Altında built-in Array.map, sonra isə total, kodunun ilk adlı frame-i. Callback-ə ad ver, trace daha yaxşı oxunacaq."
          />
          <Quiz
            filename="predict.js"
            question="withoutAwait-i təsdiqləyərdinmi? Hər trace-də hansı 'at async' sətirləri var?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="withAwait throw zamanı hələ load-u gözləyir, ona görə V8 'at async withAwait' əlavə edə bilir. withoutAwait load-un promise-ini qaytarıb bitdi, ona görə onun trace-ində heç bir async sətir yoxdur. try blokları içində və trace-in vacib olduğu hər yerdə return await üstün tut."
          />
          <Quiz
            filename="predict.js"
            question="down(50) throw etməzdən əvvəl 50 dəfə recursion edir. Hər trace neçə frame göstərir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="V8 default olaraq 10 frame saxlayır, ona görə birinci trace yalnız ən dərin çağırışları göstərir. Error.stackTraceLimit = Infinity ilə 51 down frame-inin hamısını, üstəlik top level-i və Node-un module loader frame-lərini saxlayır."
          />
        </div>
      </Section>
    </Article>
  )
}
