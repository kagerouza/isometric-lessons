import type { StepCopy } from '../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../components/Prose'
import { Quiz } from '../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for the closures lesson. Technical terms (closure, environment record,
 * scope chain, call stack, heap, frame…) stay in English, as do code and scene labels.
 */

export const steps: StepCopy = [
  {
    title: 'Birinci sətirdən əvvəl',
    caption:
      'Əvvəlcə global environment record qurulur. makeCounter tam funksiya kimi hoist olunur; a və b artıq mövcuddur, amma öz sətirləri işləyənə qədər TDZ-də qalırlar.',
  },
  {
    title: 'makeCounter() çağırılır',
    caption:
      'Hər çağırış yeni environment record yaradır. count stack frame-in içində yox, heap-dəki həmin record-da yaşayır.',
  },
  {
    title: 'increment yaradılır',
    caption:
      'Yeni funksiya obyekti yarandığı environment-i [[Environment]] adlı daxili slotda saxlayır. Closure məhz bu əlaqədir.',
  },
  {
    title: 'Çağırış bitir, record qalır',
    caption:
      'makeCounter-in frame-i getdi, amma env #1-ə hələ də çatmaq olur: a → increment → env #1. Garbage collector yalnız heç nəyin çata bilmədiyini silir.',
  },
  {
    title: 'İkinci çağırış, ikinci record',
    caption:
      'Eyni kod yenidən işləyir və öz count-u olan ayrıca environment record qurur, üstəlik onu bağlayan yeni bir increment.',
  },
  {
    title: 'a() işləyir',
    caption:
      'Yeni frame-in xarici scope-u env #1-dir. count increment-in öz dəyişəni deyil, ona görə axtarış bir səviyyə çölə çıxır və onu orada tapır. Dəyər 1 olur.',
  },
  {
    title: 'a() yenidən işləyir',
    caption: 'Eyni funksiya, eyni record. Keçən dəfə yazılan dəyər hələ oradadır, ona görə count 2 olur.',
  },
  {
    title: 'b() işləyir',
    caption: 'b-nin increment-i count-u env #2 vasitəsilə axtarır. env #1-i ümumiyyətlə görmür, ona görə 3 yox, 1 çap edir.',
  },
  {
    title: 'Hazırdır',
    caption:
      'İki çağırış, iki environment, iki müstəqil count. Closure sadəcə funksiya üstəgəl yarandığı environment-ə canlı reference-dır.',
  },
]

export const legend = ['işləyən frame', 'env #1', 'env #2', 'binding / funksiya']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Dəyişənlər stack frame-lərdə yaşamır. Onlar <Term>environment record</Term>-larda, yəni adları dəyərlərə
          bağlayan, heap-dəki kiçik obyektlərdə yaşayır. Hər record-un öz <Term>outer</Term> record-una keçidi var və bu
          zəncir adın axtarıldığı scope chain-dir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-[#334155]" name="Funksiya obyekti">
            <Code>function</Code> ifadəsi işləyəndə yaranır. Cari record-u <Code>[[Environment]]</Code>-da saxlayır.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Çağırış">
            parametrlər və lokal dəyişənlər üçün yeni record yaradır; onun outer keçidi çağıranın yox, funksiyanın{' '}
            <Code>[[Environment]]</Code>-idir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Ömür">
            record ona nəsə çata bildikcə yaşayır. Qaytarılan funksiya bütöv record-u yaşadır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Scope funksiyanın harada çağırıldığı ilə yox, harada yazıldığı ilə müəyyən olunur (lexical).',
            'Axtarış əvvəlcə cari record-a, sonra onun outer-inə, sonra onun outer-inə baxır, global-a qədər. İlk tapılan qalib gəlir.',
            'Hər çağırış yeni record yaradır, ona görə iki çağırış heç vaxt lokal dəyişənlərini bölüşmür.',
            'Closure-lar dəyəri yox, binding-i tutur: eyni dəyişənə sonradan yazılanları görürlər.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Dövrdə var tək bir binding-dir">
            <Code>var</Code> funksiya səviyyəli scope-a malikdir, ona görə dövrdə yaradılan bütün callback-lər eyni{' '}
            <Code>i</Code>-ni bağlayır. <Code>let</Code> hər iterasiya üçün yeni binding yaradır, klassik bug-ı da elə buna
            görə düzəldir.
          </Trap>
          <Trap title="Closure gözlədiyindən çoxunu saxlaya bilər">
            Engine-lər həmin scope-dakı hər hansı closure əlçatan olduqca record-u yaşada bilər. Eyni funksiyada kiçik
            callback-in yanındakı böyük array onunla birlikdə sıza bilər.
          </Trap>
          <Trap title="UI kodunda köhnəlmiş closure-lar">
            Bir render zamanı yaradılan callback həmin render-in dəyişənlərini oxuyur. Sonra işləsə, köhnə dəyərləri görür.
            React hook-larındakı "stale state" bug-larının çoxu buradan gəlir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="var ilə let: nə çap olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Üç fns funksiyası tək var i-ni bölüşür və onlar işləyəndə i artıq 3-dür. let hər iterasiyaya öz j-ni verir, ona görə hər closure öz dəyərini saxlayır."
          />
          <Quiz
            question="Dinamik yox, lexical: run() nə qaytarır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="show yuxarı səviyyədə yazılıb, ona görə onun outer record-u global-dır. Onu run-ın içindən çağırmaq harada axtardığını dəyişmir."
          />
          <Quiz
            question="Yadda saxlayan closure: init neçə dəfə çap edir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="done və result tək once() çağırışının yaratdığı record-da yaşayır. Birinci çağırış done-u dəyişir; ikincisi fn-i çağırmadan saxlanmış nəticəni oxuyur."
          />
        </div>
      </Section>
    </Article>
  )
}
