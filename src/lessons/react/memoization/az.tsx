import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Memoization and the React Compiler". Technical terms (memo, cache, callback,
 * props, render, deps, compiler, hook, reference…) stay in English, as do code and scene labels.
 */

export const steps: StepCopy = [
  {
    title: 'root.render(<App />)',
    caption: 'Üç cache işdədir: useMemo dəyər saxlayır, useCallback funksiya, memo isə component-in son render-ini. Hər biri müqayisə etdiyi şeyə görə açarlanıb.',
  },
  {
    title: 'App render olur',
    caption: 'App n = 0 və max = 3 ilə işləyir.',
  },
  {
    title: 'useMemo: ilk çağırış hesablayır',
    caption: 'Hələ cache yoxdur, ona görə React funksiyanı çağırır, 6 alır və cütü saxlayır: dəyər 6, deps [3].',
  },
  {
    title: 'useCallback funksiya saxlayır',
    caption:
      'useCallback heç nə çağırmır. Funksiyanın özünü deps [] ilə saxlayır. bumpInline isə sadəcə bu render-in təzə yaratdığı yeni arrow function-dır.',
  },
  {
    title: 'Stable render olur',
    caption: 'Mount zamanı memo-nun müqayisə edəcəyi köhnə props yoxdur, ona görə hər iki child render olur. Stable cache-dən fn1 alır.',
  },
  {
    title: 'Inline render olur',
    caption: 'Inline bu render-in arrow function-ını alır. Ona fn2 deyək.',
  },
  {
    title: 'Stable klik: setN(inc)',
    caption: 'fn1 işləyir və App-ə update növbəyə qoyur. Render həmişəki kimi App-dən başlayır.',
  },
  {
    title: 'App yenidən render olur',
    caption: 'App n = 1 ilə yenidən yuxarıdan aşağı işləyir. Hər sətir icra olunur, useMemo və useCallback-ə verilən arrow function-lar da daxil.',
  },
  {
    title: 'useMemo: [3] [3]-ə bərabərdir',
    caption: 'React hər dependency-ni Object.is ilə müqayisə edir. max hələ 3-dür, ona görə saxlanmış 6-nı qaytarır və funksiyanı heç çağırmır. Log yoxdur.',
  },
  {
    title: 'useCallback: eyni fn1',
    caption:
      'Bu sətirdə yeni arrow yarandı, amma [] []-ə uyğundur, ona görə React saxlanmış fn1-i qaytarır, yenisini atır. Cache olunmayan bumpInline isə tamam yeni fn3-dür.',
  },
  {
    title: 'memo Stable-ı keçir',
    caption: 'memo name və onPick-i Object.is ilə müqayisə edir. İkisi də keçən dəfəki ilə eynidir, ona görə React Stable-ın əvvəlki nəticəsini təkrar istifadə edir.',
  },
  {
    title: 'memo Inline-ı keçə bilmir',
    caption: 'fn3 fn2 deyil. Funksiyalar eyni işi görür, amma Object.is reference-ları müqayisə edir, ona görə Inline render olur. memo burada heç nə qazandırmadı.',
  },
  {
    title: 'total klik: setMax(4)',
    caption: 'Bu dəfə update dependency-ni dəyişir.',
  },
  {
    title: 'useMemo: [3] [4] oldu',
    caption: 'App max = 4 ilə render olur. Dependency dəyişib, ona görə React funksiyanı yenidən çağırır və cache yazısını əvəz edir: [4] üçün 10.',
  },
  {
    title: 'Stable keçilir, Inline render olur',
    caption: 'Eyni hekayə: fn1 sabitdir, ona görə Stable keçilir; Inline fn4 alır və render olur. DOM-da yalnız <button>-un mətni dəyişir.',
  },
  {
    title: 'React Compiler nəyi dəyişir',
    caption:
      'React Compiler ilə build olunsaydı, App build zamanı yenidən yazılardı ki, bumpInline və JSX də cache olunsun, onda Inline da keçilərdi. Bu nümunə compiler-siz işlədi.',
  },
]

export const legend = ['işləyir / yeni dəyər', 'bu dəfə render olub', 'cache-dən təkrar', 'update növbədə']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Hər render bütün component-ini yenidən işlədir və yeni obyekt və funksiyalar yaradır. Memoization{' '}
          <Term>bir yazılıq cache</Term>-dir: açarı olan girişlər <Code>Object.is</Code> ilə bərabər qaldıqca render-ə əvvəlki
          render-in yaratdığını qaytarmağa imkan verir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="useMemo(fn, deps)">
            <Code>fn</Code>-in qaytardığı dəyəri cache edir. Deps bərabər olan render-də <Code>fn</Code>-i çağırmadan saxlanmış
            dəyəri qaytarır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="useCallback(fn, deps)">
            funksiyanın özünü cache edir. Bu, <Code>useMemo(() =&gt; fn, deps)</Code>-dir. Özü heç bir işə qənaət etmir;
            onu müqayisə edən biri üçün reference-ı sabit saxlayır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="memo(Component)">
            component-in son render-ini props-a görə cache edir. Hər prop <Code>Object.is</Code> ilə bərabərdirsə, React
            component-i və onun altındakı ağacı keçir.
          </KeyItem>
        </KeyList>
        <p>
          Onlar zəncir kimi işləyir. <Code>memo</Code> yalnız props sabit olanda kömək edir, props üzərində{' '}
          <Code>useCallback</Code> / <Code>useMemo</Code> isə yalnız child <Code>memo</Code> ilə bükülübsə və ya onları effect
          dependency-si kimi istifadə edirsə kömək edir.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Hər cache bir yazı saxlayır: son dəyər və onun yarandığı deps. Hər hansı dep dəyişsə, yazı əvəz olunur.',
            'Deps və props Object.is ilə müqayisə olunur: primitive-lər dəyərə görə, obyekt və funksiyalar reference-a görə.',
            'useCallback içindəki arrow-un hər render-də yaranmasının qarşısını almır. Yenisinin əvəzinə köhnəni qaytarır.',
            'memo render-i yalnız parent render olanda keçir; component-in öz state dəyişikliyi və ya oxuduğu context onu yenə render edir.',
            'Cache performans ipucudur. React onu ata bilər (məsələn, development-də fayl redaktəsi zamanı), ona görə kod onsuz da düzgün işləməlidir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Render-də yaradılan obyekt dependency kimi">
            <Code>{'const options = { size: 10 }'}</Code> hər render-də yeni obyektdir, ona görə onunla açarlanan{' '}
            <Code>useMemo</Code> hər dəfə yenidən hesablayır. <Code>options.size</Code>-dən asılı ol, ya da obyekti memo-nun
            içində yarat.
          </Trap>
          <Trap title="children də props-dur">
            <Code>{'<Card><b>title</b></Card>'}</Code> hər render-də <Code>children</Code> kimi yeni element obyekti ötürür,
            ona görə <Code>memo(Card)</Code> heç vaxt keçmir.
          </Trap>
          <Trap title="Ucuz işi memo etmək">
            Deps-i müqayisə etmək və dəyərləri saxlamaq da xərcdir. React DevTools Profiler ilə ölç; bir millisaniyədən az
            çəkən hesablamaların çoxu cache-ə dəyməz.
          </Trap>
          <Trap title="React Compiler build addımıdır">
            React Compiler (v1.0, Babel plugin) component-lərini build zamanı yenidən yazır və bu cache-i sənin əvəzinə ayrı-ayrı
            dəyərlər və JSX səviyyəsində əlavə edir, <Code>bumpInline</Code> kimi inline callback-lər də daxil. O brauzerdə
            işləmir və yuxarıdakı nümunə compile olunmayıb. Yalnız Rules of React-ə uyğun kodu emal edir; bacarmadıqda
            component-i yazıldığı kimi saxlayır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Obyektlə açarlanan useMemo: neçə dəfə hesablayır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="options hər render-də yeni obyektdir, ona görə Object.is saxlanmış dep-ə heç vaxt uyğun gəlmir. Memo mount zamanı və hər iki klikdə yenidən hesablayır."
          />
          <Quiz
            question="children ilə memo: Card neçə dəfə render olur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="App hər render olanda JSX yeni element obyekti yaradır. children prop-dur, ona görə memo hər klikdə dəyişmiş prop görür."
          />
          <Quiz
            question="Dependency-li useCallback: nə log olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="n klik text-i dəyişmir, ona görə onSave eyni funksiyadır və Save keçilir. edit text-i dəyişir, useCallback yeni funksiya qaytarır və Save render olur. O funksiya 'ab' üzərində closure-dur."
          />
        </div>
      </Section>
    </Article>
  )
}
