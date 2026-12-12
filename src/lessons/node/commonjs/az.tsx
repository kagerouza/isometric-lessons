import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "CommonJS from the inside". Technical terms (module, wrapper, require,
 * require.cache, exports, module.exports, cache hit/miss, cycle, call stack…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Node faylı bükür',
    caption:
      'commonjs.js-i işlətməzdən əvvəl Node Module yaradır, onu require.cache-ə qoyur və mətni function (exports, require, module, __filename, __dirname)-ə bükür. Sənin top-level kodun o funksiyanın gövdəsidir.',
  },
  {
    title: 'Sübut: arguments var',
    caption: 'Top-level kod arguments-i oxuya bilir, çünki funksiyanın içindədir. Wrapper beş arqumentlə çağırılıb.',
  },
  {
    title: "require('./a') cache-də tapmır",
    caption:
      "require './a'-nı absolute path-ə çevirir. O cache-də yoxdur, ona görə Node a.js üçün Module yaradır və onu boş exports ilə require.cache-ə qoyur, a.js-in bir sətri belə işləməmiş.",
  },
  {
    title: 'a.js öz wrapper-ində işləyir',
    caption: 'a.js-in öz wrapper çağırışı, öz exports, module və require-ı var. O commonjs.js-in üstündə işləyir.',
  },
  {
    title: 'exports.loaded = false',
    caption: 'exports və module.exports eyni obyektlə başlayır. Property əlavə etmək artıq cache-də duran obyekti doldurur.',
  },
  {
    title: 'a b-ni require edir',
    caption: 'Yenə miss: b.js boş exports ilə cache-ə düşür və gövdəsi a.js-in üstündə işləməyə başlayır. a.js yarı yolda dayanıb.',
  },
  {
    title: 'b a-nı require edir: cycle',
    caption:
      'a.js artıq require.cache-dədir, ona görə require onun exports-unu indiki halında, yarımçıq qaytarır. Error yoxdur və a.js-in gövdəsi yenidən işləmir.',
  },
  {
    title: 'b yarımçıq obyekti görür',
    caption: 'b a.loaded-ı oxuyur və false alır: a.js-in yalnız require-dan yuxarıdakı sətirləri işləyib.',
  },
  {
    title: 'module.exports əvəz olunur',
    caption:
      'b module.exports-a yeni obyekt mənimsədir. Gövdə bitəndə require module.exports-u qaytarır, ona görə b-nin export-u yeni obyektdir. b.js hazırdır.',
  },
  {
    title: 'Yenə a.js-də',
    caption: "b-nin wrapper-i qayıdır və require a-ya hazır obyekti verir. a.js dayandığı yerdən davam edir və ready: true görür.",
  },
  {
    title: 'a.js bitir',
    caption:
      "exports.loaded = true b-nin saxladığı eyni obyekti dəyişir, ona görə b-nin a-sı da indi true oxuyur. Əvvəl kopyalanmış dəyər, məsələn const { loaded } = a, false qalardı.",
  },
  {
    title: 'main a-nı alır',
    caption: 'İlk require nəhayət qayıdır. commonjs.js tam qurulmuş obyekti alır.',
  },
  {
    title: 'İkinci require sadəcə lookup-dır',
    caption: "Yenə require('./a'): cache hit. a.js-in gövdəsi işləmir, ona görə ikinci 'a: start' yoxdur. Eyni obyekti alırsan.",
  },
  {
    title: 'Eyni obyekt',
    caption: 'a.js-i require edən hər modul bir exports obyektini paylaşır. Onu bir yerdə dəyiş, hamı dəyişikliyi görür.',
  },
  {
    title: 'c.js exports-a əlavə edir',
    caption: "require('./c') c.js-i işlədir. exports.kept = 1 module.exports-un da göstərdiyi obyektə property əlavə edir.",
  },
  {
    title: 'exports = { … } itir',
    caption:
      'exports wrapper-in sadəcə parametridir. Ona mənimsətmək local dəyişəni başqa yerə yönəldir; require-ın qaytardığı module.exports toxunulmaz qalır.',
  },
  {
    title: 'require module.exports-u qaytarır',
    caption: 'c.js { kept: 1 } kimi çap olunur. Script bitir və commonjs.js də cache-dəki hər modul kimi loaded olur.',
  },
]

export const legend = ['işləyir / indi verilir', 'yüklənir, exports yarımçıq', 'yüklənib', 'boş']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          CommonJS modulu funksiyadır. Node faylı oxuyur, mətnini{' '}
          <Code>function (exports, require, module, __filename, __dirname)</Code>-ə bükür və bir dəfə çağırır.{' '}
          <Code>require</Code> əvvəlcə <Term>require.cache</Term>-də lookup-dır, yalnız miss olanda funksiya çağırışıdır.
          Qaytardığı həmişə <Code>module.exports</Code>-dur, soruşduğun anda o nəyi göstərirsə.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Module wrapper">
            <Code>exports</Code>, <Code>require</Code> və <Code>__dirname</Code>-in niyə global görünüb hər faylda fərqli
            olduğu, top-level <Code>return</Code> və <Code>arguments</Code>-in niyə işlədiyi.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Yüklənir">
            modul cache-dədir, amma gövdəsi bitməyib. İndi onu require edən exports obyektini hələlik olduğu kimi alır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Yüklənib">
            gövdə sona qədər işləyib. Sonrakı hər <Code>require</Code> heç nə işlətmədən eyni obyekti qaytarır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'require path-i absolute fayl adına çevirir; cache açarı o fayl adıdır.',
            'Miss olanda yeni modul gövdəsi işləməzdən əvvəl require.cache-ə düşür. Cycle-ların bitməsini bu təmin edir.',
            'Modul gövdəsi process-də (cache açarı üzrə) bir dəfə işləyir. Sonrakı require-lar cache-dəki module.exports-u qaytarır.',
            'exports module.exports kimi başlayır. Hər ikisinə property əlavə etmək işləyir; exports-a mənimsətmək isə yalnız local dəyişəni dəyişir.',
            'Cycle-da geri dönən modul o birinin exports-unu həmin andakı halında alır.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="module.exports-u əvəz etmək cycle-ları sındırır">
            Cycle-dakı modul require-lardan sonra <Code>module.exports = {'{…}'}</Code> mənimsədirsə, erkən obyekti alan
            köhnə, boş obyektdə əbədi qalır. <Code>exports</Code>-u yerində doldur və ya require-ı mənimsətmədən aşağı
            köçür.
          </Trap>
          <Trap title="Yarımçıq modulu destructure etmək undefined-i dondurur">
            Cycle zamanı <Code>{'const { fn } = require(\'./a\')'}</Code> <Code>undefined</Code>-i indi kopyalayır.
            Obyekti saxla və <Code>a.fn</Code>-i çağıranda oxu: o vaxta modul artıq bitmiş olur.
          </Trap>
          <Trap title="Cache açarı resolve olunmuş path-dir">
            Symlink və ya başqa <Code>node_modules</Code> kopyası ilə çatılan eyni fayl iki ayrı vəziyyətli iki moduldur.{' '}
            <Code>require.cache[key]</Code>-i silmək növbəti require-da gövdəni yenidən işlədir, amma başqalarının artıq
            saxladığı obyektlər olduğu kimi qalır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="exports da, module.exports da dəyişir. main nə log edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="require module.exports-u qaytarır. m.js-in ikinci sətri onu { b: 2 } ilə əvəz edir; exports hələ köhnə obyekti göstərir, ona görə a: 1 və c: 3 heç kimin qaytarmadığı obyektə düşür."
          />
          <Quiz
            question="İki dəfə require: nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Gövdə bir dəfə işləyir, ona görə 'loading counter' bir dəfə çap olunur. İkinci require artıq artırılmış eyni obyekti qaytaran cache hit-dir."
          />
          <Quiz
            question="Hər iki modulun module.exports-u əvəz etdiyi cycle: nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="b a-nı require edəndə a hələ yüklənir və onun module.exports-u ilkin boş obyektdir. Sonra a module.exports-u əvəz edir, amma b köhnəsini saxlayır, ona görə a.name sonra da undefined qalır. Cycle-dakı modulun olmayan property-sini oxuduğun üçün Node stderr-ə warning yazır."
          />
        </div>
      </Section>
    </Article>
  )
}
