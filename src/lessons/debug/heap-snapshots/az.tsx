import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Heap snapshots and retainers". Technical terms (heap, heap snapshot, GC, GC roots,
 * retainer, Map, Context, closure, scope, leak, node, edge…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Module scope-dakı cache',
    caption:
      'open() hər yeni Session-ı cache-ə qoyur, bu isə module-un başındakı Map-dir. Üç Session, hər biri Map-in daxili table-ı tərəfindən saxlanır.',
  },
  {
    title: 'close cache-i unudur',
    caption:
      'close() session-ı bitirməlidir, amma onu cache-dən heç vaxt silmir. Tətbiqin üçünə də artıq ehtiyacı yoxdur. Heap isə hələ də hər birinə işarə edir.',
  },
  {
    title: 'Heap snapshot yaz',
    caption:
      'writeHeapSnapshot tam GC işlədir, sonra hər obyekti və hər reference-i fayla yazır. Bu, DevTools Memory tab-ının saxladığı və açdığı eyni fayldır.',
  },
  {
    title: 'İki düz array-də graph',
    caption:
      'nodes hər obyekt üçün N rəqəm saxlayır: type, name, id, size, edge sayı. edges hər reference üçün üç rəqəm: type, name, target. at[] hər node-un edge-lərinin harada başladığını deyir.',
  },
  {
    title: 'GC roots-dan başla',
    caption:
      '0-cı node graph-ın root-udur. Garbage collector da oradan başlayır: root-lardan çata bildiyi hər şey qalır, qalan hər şey azad olunur.',
  },
  {
    title: 'Çölə doğru get, kimin gətirdiyini yadda saxla',
    caption:
      'Loop node-ları breadth-first gəzir. Hər yeni çatılan node öz retainer-ini yazır: ona ilk çatan node və edge. Burada Context Map-ə aparır.',
  },
  {
    title: 'Session-lara çatmaq olur',
    caption:
      'Map-dən gəzinti onun table-ına, table-dan isə hər üç Session-a çatır. Weak edge-lər (type 5 və yuxarı) keçilir, çünki onlar heç nəyi yaşatmır.',
  },
  {
    title: 'Üçü yaşayır',
    caption:
      'Çatılan, adı Session olan obyektləri saymaq 3 verir. DevTools-da bu Constructor sütunudur. Snapshot-lar arasında artmağa davam edən say leak-in ilk əlamətidir.',
  },
  {
    title: 'Retainer-ləri geriyə oxu',
    caption:
      'Bir Session-dan yuxarı yazılmış retainer-lər üzrə: array-in 6-cı elementi, Map-in table-ı, Context-in cache dəyişəni. Bu, DevTools-dakı Retainers paneli-dir.',
  },
  {
    title: 'system / Context bir scope-dur',
    caption:
      'cache closure-ların istifadə etdiyi const-dur, ona görə V8 onu Context-də, module-un scope obyektində saxlayır. O scope module qədər yaşayır. Leak Session-lar deyil, Map-dir.',
  },
  {
    title: 'Düzəliş edge-ləri silir',
    caption:
      'Düzəldilmiş close() cache.delete(id) çağırır. Table artıq Session-lara işarə etmir. Başqa heç nə də etmir, ona görə növbəti GC onları azad edə bilər.',
  },
  {
    title: 'İkinci snapshot bunu sübut edir',
    caption:
      'Snapshot-un öz GC-si onları azad edir və gəzinti 0 alive tapır. Leak düzəlişini həmişə eyni cür çəkilmiş ikinci snapshot ilə sübut et, kodu oxumaqla yox.',
  },
]

export const legend = [
  'bu addımda diqqətdə',
  'çatılır, istifadədədir',
  'çatılır, artıq lazım deyil (leak)',
  'çatılmır: növbəti GC-də toplanır',
  'root-lar və ya hələ çatılmayıb',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Heap bir graph-dır. Obyektlər node-lar, reference-lər edge-lərdir və garbage collector{' '}
          <Term>GC roots</Term>-dan çata bildiyini saxlayır: global-lar, module scope-ları, cari stack. Garbage collected
          dildə <Term>leak</Term> heç vaxt itmiş obyekt deyil. Bu, işin bitdiyi, amma unutduğun nəsə hələ ona işarə
          etdiyi üçün çatıla bilən obyektdir.
        </p>
        <p>
          <Term>Heap snapshot</Term> həmin graph-ı fayla yazır. DevTools (və ya yuxarıdakı nümunə) iki suala cavab verir:
          hər növdən neçə obyekt yaşayır və onlardan biri üçün hansı reference zənciri, yəni{' '}
          <Term>retainer path</Term>, onu yaşadır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Constructor sayları">
            Bir hərəkəti təkrarlamazdan əvvəl və sonra eyni cür çəkilmiş iki snapshot-u müqayisə et. Sayı hər dəfə artan
            class şübhəlidir. Tək snapshot az şey sübut edir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Retainer-lər">
            Path-i obyektdən root-a doğru oxu. Daxili addımları (array, table) keç və özünün yazdığın ilk adı axtar: bir
            dəyişən, property, listener. Düzəldiləcək sətir odur.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="system / Context">
            V8-in closure-ların istifadə etdiyi dəyişənlər üçün yaratdığı scope obyekti. Funksiyanın istifadə etdiyi
            module səviyyəli <Code>const</Code> orada, module yaşadıqca yaşayır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Root-dan ona aparan hər hansı strong reference zənciri olduqca obyekt yaşayır.',
            'Snapshot əvvəlcə tam GC işlədir, ona görə içindəki hər şey həmin anda çatıla bilən idi.',
            'Leak-ləri snapshot-lar arası sayları müqayisə edərək tap, sonra bir obyektin retainer path-ini oxu.',
            'Obyekti yox, retainer-i düzəlt: entry-ni sil, listener-i çıxart, timer-i təmizlə.',
            'Düzəlişi eyni cür çəkilmiş başqa snapshot ilə sübut et.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Shallow size real qiyməti gizlədir">
            Map node-u özü kiçikdir. Onun yaşatdığı şey retained size-dır. DevTools-da ən çox yaddaş azad edəcək
            obyektləri tapmaq üçün Retained Size üzrə sırala.
          </Trap>
          <Trap title="Bir closure qonşularının dəyişənlərini saxlayır">
            Bir scope-da yaranan bütün closure-lar bir Context paylaşır. Onlardan biri böyük dəyişən istifadə edirsə, həmin
            scope-dan olan hər closure onu yaşadır (üçüncü quiz-ə bax).
          </Trap>
          <Trap title="Snapshot-lar böyük və yavaşdır">
            Birini yazmaq process-i dayandırır və təxminən heap qədər əlavə yaddaş tələb edir. Onları məşğul production
            server-də yox, test instance-da çək.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə Node 20 snapshot formatını birbaşa oxuyur (field və type nömrələri kodda yazılıb) və yalnız hər
            işlətmədə eyni olan sayları və path-i çap edir. DevTools eyni məlumatı ölçülərlə göstərir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Dörd Session yaradılır, biri array-də saxlanır. Snapshot-da neçə Session node-u var?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="writeHeapSnapshot yazmazdan əvvəl garbage toplayır. Heç kimin saxlamadığı üç Session çatılmazdır, ona görə yoxdur. Faylda yalnız kept-dəki var."
          />
          <Quiz
            filename="predict.js"
            question="Bu memoize olunmuş area()-nı təsdiqləyərdinmi? Məcburi GC nə göstərir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Xeyr. Map açarlarını strong saxlayır, ona görə ötürülən hər shape yaşayır və memo yalnız böyüyür. Shape ilə açarlanan WeakMap çağıran shape-i buraxanda entry-ni də buraxır."
          />
          <Quiz
            filename="predict.js"
            question="make() yalnız ping qaytarır, o isə big-ə toxunmur. GC-dən sonra big yaşayırmı?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="size big-i istifadə edir, ona görə V8 big-i make()-dən olan bütün closure-ların paylaşdığı Context-ə qoyur. ping həmin Context-i saxlayır, ona görə big yaşayır. size sətrini sil və eyni işlətmə big alive: false çap edir."
          />
        </div>
      </Section>
    </Article>
  )
}
