import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "From bug report to fix". Technical terms (bug, bug report, reproduction, repro, stack trace,
 * frame, spread, reference, array, push, freeze, test, fix…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Bug report',
    caption:
      '“Yeni səbətdə artıq məhsul var.” Koda toxunmazdan əvvəl şübhəliləri oxu: newCart paylaşılan DEFAULTS obyektini spread edir, addItem isə cart.items-ə push edir.',
  },
  {
    title: 'Spread bir səviyyə kopyalayır',
    caption:
      'ana = newCart(…) DEFAULTS-un property-lərini yeni obyektə kopyalayır. items array-dir, ona görə kopyalanan reference-dir: ana.items elə DEFAULTS.items-dir.',
  },
  {
    title: 'Təkrarla: ana kitab əlavə edir',
    caption:
      'Reproduction hər dəfə uğursuz olan sabit ardıcıllıqdır. İlk addım: ana 12 avroluq kitab əlavə edir. Push yeganə paylaşılan array-ə düşür.',
  },
  {
    title: 'Təkrarla: ben 12-dən başlayır',
    caption:
      'ben-in tamamilə yeni səbəti 12 göstərir. Bug indi istənilən an baş verir və bütün məqsəd budur: sonrakı hər addım bu sətirlə yoxlana bilər.',
  },
  {
    title: 'Daralt: səbətlər bir array-i paylaşır',
    caption:
      'Hər dəfə bir bəli/xeyr sualı ver. İki items array-i eyni obyektdir? Bəli: iki səbət, bir array.',
  },
  {
    title: 'Daralt: DEFAULTS-un özü dəyişib',
    caption:
      'DEFAULTS.items indi kitabı saxlayır. Gələcək hər səbətin başladığı template dəyişib, ona görə bug ana və ya ben haqqında deyil: o array-ə kim yazırsa, onun haqqındadır.',
  },
  {
    title: 'Sübut: pis yazını səs-küylü et',
    caption:
      'Object.freeze paylaşılan array-i read-only edir. Ona yazan istənilən kod indi data-nı səssizcə korlamaq əvəzinə throw edəcək və throw stack trace ilə gələcək.',
  },
  {
    title: 'Trace yazanın adını verir',
    caption:
      'cy-nin səbəti qələm əlavə etməyə çalışır və push throw edir. Frame [2] deyir: addItem, 7-ci sətir: yazı budur. Vurduğu array newCart-dan, 4-cü sətirdən gəlib, ona görə düzəliş oraya aiddir.',
  },
  {
    title: 'Paylaşmanın başladığı yerdə düzəlt',
    caption:
      'fixed() yenə DEFAULTS-u spread edir, sonra items: [] təyin edir ki, hər səbət yeni array alsın. addItem əvvəldən düz idi: öz səbətinə push etmək normaldır.',
  },
  {
    title: 'Sübut et: eyni repro',
    caption:
      'Eyni reproduction-u düzəlişə qarşı işlət. ana kitabı yenə əlavə edir və o, ana-nın öz array-inə düşür. Ona hələ nəsə yazsaydı, dondurulmuş DEFAULTS array-i throw edərdi.',
  },
  {
    title: 'ben 0-dan başlayır',
    caption:
      'ben-in yeni səbəti 0 göstərir, yəni 4-cü addımda uğursuz olan sətir indi keçir. Eyni yoxlama, əks cavab: sübut budur, diff-i oxumaq yox.',
  },
  {
    title: 'Beş hərəkət, hər dəfə',
    caption:
      'İstənilən an uğursuz olana qədər təkrarla, bəli/xeyr sualları ilə daralt, trace almaq üçün pis yazını throw etdir, pis vəziyyətin başladığı yerdə düzəlt, sonra reproduction-u yenidən işlət.',
  },
]

export const legend = ['bu addımda diqqətdə', 'yaddaşda', 'bug-ı göstərir', 'düzəldilib və ya mərhələ bitib', 'paylaşılan template, frozen və ya hələ yox']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Debugging kodda səhv görünən bir şeyi axtarmaq deyil, ucuz eksperimentlər dövrüdür. Hər hərəkət növbəti
          hərəkətin güvənə biləcəyi sübut verir: istənilən an uğursuz olan <Term>reproduction</Term>, bug-ın ola
          biləcəyi yeri kiçildən bəli/xeyr yoxlamaları, cavabdeh kodun adını verən stack trace və ya log, pis vəziyyətin
          başladığı yerdə düzəliş və <Term>sübut</Term> kimi keçən ilkin reproduction. Kimsə, ya da AI, sənə düzəliş
          verəndə soruş: bu beşindən hansı ilə gəlib?
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Təkrarla, sonra daralt">
            bug hər işə salmada baş verənə qədər hadisələrin sırasını sabitlə. Sonra bir sözlük cavabı olan suallar ver:
            <Code> a === b</Code>, uzunluq, say. Daraldarkən kodu heç vaxt dəyişmə.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Pis vəziyyəti səs-küylü et">
            <Code>Object.freeze</Code>, <Code>assert</Code>, throw edən setter və ya şərti <Code>console.trace()</Code>{' '}
            səssiz korlanmanı yazanın adını verən stack trace-li error-a çevirir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Mənbədə düzəlt, repro ilə sübut et">
            pis vəziyyətin göründüyü yerdə yox, yarandığı yerdə düzəlt. Sonra eyni reproduction-u yenidən işlət; keçən
            yeni test daha az sübut edir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Reproduction-suz düzəliş yoxdur: onu uğursuz edə bilmirsənsə, düzəltdiyini bilə bilməzsən.',
            'Hər eksperimentdə bir şey dəyiş və hər yoxlamanın nə cavab verdiyini yaz.',
            'Spread və Object.assign bir səviyyə kopyalayır: iç-içə array və obyektlər paylaşılan qalır.',
            'Object.freeze də dayazdır. Şübhələndiyin daxili obyekti freeze et və ya dərin kopya üçün structuredClone istifadə et.',
            'Uğursuz olan reproduction eyni sırada işlədilib keçəndə düzəliş sübut olunub.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Səhv sırada keçən test-lər">
            ben-i ana nəsə əlavə etməzdən əvvəl yoxlayan test bug olsa da keçir. Paylaşılan state bug-ları sıradan asılıdır,
            ona görə reproduction report-un təsvir etdiyi sıranı saxlamalıdır.
          </Trap>
          <Trap title="Göründüyü yerdə düzəltmək">
            <Code>total()</Code>-da və ya render-dən əvvəl <Code>items</Code>-i təmizləmək bu bug-ı bir yerdə gizlədir,
            DEFAULTS-u isə bütün digər çağıranlar üçün korlanmış qoyur.
          </Trap>
          <Trap title="Freeze yalnız debugging-də və ya strict kodda">
            Frozen array-ə push istənilən mode-da throw edir, amma frozen obyektin property-sinə dəyər vermək yalnız
            strict mode-da throw edir (ES module-lar və class-lar strict-dir). Sloppy script-lərdə yazı səssizcə nəzərə
            alınmır.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə stack frame [2]-ni <Code>at fn · line N</Code> şəklində çap edir; frame [1] built-in{' '}
            <Code>Array.push</Code>-dır. Node 26.15 ilə işlət.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bir kopya spread ilə, digəri structuredClone ilə edilib. Sonra base necə görünür?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Spread tags-ın reference-ini kopyaladı, ona görə a.tags-a push base.tags-ı dəyişir. structuredClone meta-nı dərin kopyaladı, ona görə b.meta fərqli obyektdir və base.meta.n 1 qalır."
          />
          <Quiz
            filename="predict.js"
            question="Bu düzəlişi təsdiqləyərdinmi? ana məhsul əlavə etdikdən sonra ben-in yeni səbətində neçə məhsul var?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Object.freeze dayazdır: DEFAULTS yeni property ala bilməz, amma içindəki items array-i hələ də dəyişkəndir və bütün səbətlər tərəfindən paylaşılır. Rədd et: hər səbətə öz array-ini ver, fixed()-dəki kimi."
          />
          <Quiz
            filename="predict.js"
            question="Hər iki test keçir. Bu bug-ın getdiyini sübut edirmi? Üç sətir nə çap edir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="ben ana push etməzdən əvvəl yoxlanıldı, ona görə 'ben empty' həmin an true idi. Sonra paylaşılan array ana-nın kitabını aldı və ben indi 1 məhsul saxlayır. Test-lər bug-ı gizlədən sırada işlədi: report-dakı sırada təkrarla."
          />
        </div>
      </Section>
    </Article>
  )
}
