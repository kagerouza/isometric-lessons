import type { StepCopy } from '../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../components/Prose'
import { Quiz } from '../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for the execution context lesson. Technical terms (execution context,
 * environment record, creation / execution phase, binding, hoisting, TDZ, call stack, scope…)
 * stay in English, as do code and scene labels.
 */

export const steps: StepCopy = [
  {
    title: 'Global context yaradılır',
    caption:
      '1-ci sətir işləməzdən əvvəl engine boş environment record ilə global execution context yaradır. Sonra kodu declaration-lar üçün skan edir. Bu, creation phase-dir.',
  },
  {
    title: 'var count undefined olur',
    caption:
      'Skan var count-u tapır. Binding yaradılır və dərhal undefined-a bərabər olur. = 1 hissəsi hələ işləmir.',
  },
  {
    title: 'function greet bütövlükdə hoist olunur',
    caption:
      'Function declaration creation phase zamanı hazır funksiya obyektinə bağlanır, ona görə onu istənilən sətirdən çağırmaq olar.',
  },
  {
    title: 'const limit initialize olunmamış qalır',
    caption:
      'let, const və class binding-ləri də yaradılır, amma dəyərsiz. Öz sətirləri işləyənə qədər onlara toxunmaq xəta atır. Bu aralıq temporal dead zone-dur (TDZ).',
  },
  {
    title: 'İcra 1-ci sətirdən başlayır',
    caption: "İndi kod yuxarıdan aşağı işləyir. greet artıq funksiya saxlayır, ona görə typeof greet 'function'-dır.",
  },
  {
    title: 'count undefined oxunur',
    caption: 'count binding-i mövcuddur və undefined saxlayır. Onu oxumaq olar, sadəcə hələ faydalı dəyəri yoxdur.',
  },
  {
    title: 'limit TDZ-dədir',
    caption:
      'limit mövcuddur, ona görə axtarış onu tapır, amma o initialize olunmayıb. Onu oxumaq undefined qaytarmaq əvəzinə ReferenceError atır.',
  },
  {
    title: 'Xəta tutulur',
    caption:
      'catch bloku mesajı çap edir. İfadəyə diqqət et: "is not defined" yox, "before initialization". Ad məlumdur, dəyər yox.',
  },
  {
    title: 'count = 1 işləyir',
    caption: 'var count = 1-in mənimsətmə hissəsi yalnız indi işləyir. Binding undefined-dan 1-ə dəyişir.',
  },
  {
    title: 'limit üçün TDZ bitir',
    caption: 'const sətri işləyir və limit-i 10 ilə initialize edir. Bundan sonra limit-i oxumaq təhlükəsizdir.',
  },
  {
    title: "greet('Ada') öz context-ini alır",
    caption:
      "Çağırış yeni record-u olan yeni execution context-i stack-ə qoyur; onun outer keçidi global record-dur. Onun creation phase-i name-i 'Ada'-ya, var tag-ı undefined-a bağlayır.",
  },
  {
    title: 'tag greet-in içində hoist olunur',
    caption:
      'Eyni qayda, yeni context: tag gövdə işləməzdən əvvəl undefined kimi yaradılıb, ona görə 13-cü sətir xəta atmaq əvəzinə undefined çap edir.',
  },
  {
    title: "tag = '!' işləyir",
    caption: "Mənimsətmə 14-cü sətirdə işləyir və tag indi '!' saxlayır.",
  },
  {
    title: 'return context-i stack-dən çıxarır',
    caption:
      "greet 'hi Ada!' qaytarır. Onun context-i stack-i tərk edir və record-una başqa heç nə istinad etmədiyi üçün record da gedir.",
  },
  {
    title: 'Son sətir çap edir',
    caption: 'Global context-ə qayıtdıq: count və limit indi dəyər saxlayır, ona görə sətir hər üçünü çap edir.',
  },
  {
    title: 'Hazırdır',
    caption:
      'Hər context iki phase-də işləyir: binding-ləri yarat, sonra kodu işlət. "Hoisting" sadəcə creation phase-dir. TDZ let və ya const-un yaradılması ilə initialize olunması arasındakı boşluqdur.',
  },
]

export const legend = ['işləyən context', 'initialize olunmamış (TDZ)', 'undefined', 'dəyəri var']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Kod hər dəfə işləməyə başlayanda (bütün skript və ya bir funksiya çağırışı) engine{' '}
          <Term>execution context</Term> yaradır və onu call stack-ə qoyur. Context-in adları dəyərlərə bağlayan{' '}
          <Term>environment record</Term>-u, outer record-una keçidi və <Code>this</Code> üçün dəyəri var. Onun qurulması
          iki keçiddə baş verir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Creation phase">
            engine scope-u declaration-lar üçün skan edir və heç bir sətir işləməzdən əvvəl hər biri üçün binding yaradır.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="var">
            yaradılır və <Code>undefined</Code> olur. <Code>= value</Code> hissəsi öz sətrini gözləyir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="function declaration-lar">
            yaradılır və hazır funksiyaya bağlanır, ona görə onları yazıldıqları sətirdən yuxarıda da çağırmaq olar.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="let, const, class">
            yaradılır, amma initialize olunmamış qalır. Onları öz sətirlərindən əvvəl oxumaq və ya yazmaq{' '}
            <Code>ReferenceError</Code> atır. Bu aralıq <Term>temporal dead zone</Term>-dur.
          </KeyItem>
        </KeyList>
        <p className="mt-6">
          Sonra <Term>execution phase</Term> kodu yuxarıdan aşağı işlədir və mənimsətmələr, <Code>let</Code>/
          <Code>const</Code> sətirləri işlədikcə dəyərləri doldurur. Nümunə klassik skriptdə, strict mode-da və ES modul
          kimi eyni cür davranır.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Hər çağırış yeni execution context və yeni environment record yaradır və öz creation phase-ini işlədir.',
            'Declaration-lar öz scope-larındakı hər hansı kod işləməzdən əvvəl bağlanır. Yalnız mənimsətmələr öz sətirlərini gözləyir.',
            'var funksiya səviyyəli scope-a malikdir və undefined kimi başlayır. let və const blok səviyyəli scope-a malikdir və initialize olunmamış başlayır.',
            'var-a mənimsədilən function expression (var f = function () {}) var kimi hoist olunur: sətir işləyənə qədər f undefined-dır.',
            'TDZ mövqe ilə yox, zamanla bağlıdır: funksiya özündən aşağıda elan olunmuş let-i oxuya bilər, təki həmin sətir işlədikdən sonra çağırılsın.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Lokal var elə birinci sətirdən shadow edir">
            Funksiya gövdəsinin istənilən yerində <Code>var x</Code> elan edirsə, həmin funksiyadakı hər <Code>x</Code>{' '}
            lokal olanı bildirir, declaration-dan yuxarıdakı oxumalar da daxil. Onlar xarici dəyəri yox,{' '}
            <Code>undefined</Code>-ı görür.
          </Trap>
          <Trap title="typeof TDZ-də təhlükəsiz deyil">
            <Code>typeof undeclaredName</Code> <Code>'undefined'</Code> qaytarır, amma hələ TDZ-də olan <Code>let</Code>{' '}
            üzərində <Code>typeof</Code> xəta atır.
          </Trap>
          <Trap title='"is not defined" ilə "before initialization"'>
            Birincisi scope chain-in heç bir yerində binding olmadığını bildirir. İkincisi binding-in mövcud olduğunu, amma
            sətrinin hələ işləmədiyini bildirir. Xəta mesajı hansı problemin olduğunu sənə deyir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Hoist olunmuş var ilə shadow: nə çap olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="show-un creation phase-i undefined olan öz x-ini yaradır. 3-cü sətirdəki axtarış əvvəlcə həmin lokal x-i tapır və xarici x-ə heç vaxt çatmır."
          />
          <Quiz
            question="Declaration, yoxsa expression: nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="hoisted function declaration-dır, creation phase-də funksiyaya bağlanır. notYet isə var-dır: mövcuddur, amma 3-cü sətir funksiyanı mənimsədənə qədər undefined saxlayır."
          />
          <Quiz
            question="Öz let-i olan blok: nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Blokun öz n-i bloka girəndə yaradılır və xarici n-i shadow edir. 3-cü sətirdə o hələ TDZ-dədir, ona görə hətta typeof da xəta atır."
          />
        </div>
      </Section>
    </Article>
  )
}
