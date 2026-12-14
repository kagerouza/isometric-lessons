import type { StepCopy } from '../../../components/LessonPlayer'
import {
  Article,
  Code,
  KeyItem,
  KeyList,
  LessonLink,
  Rules,
  Section,
  Term,
  Trap,
  Traps,
} from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Re-renders and the native tree". Technical terms (render, re-render, commit, memo, useMemo,
 * context, provider, props, state, native view, host view, JS thread…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Adını yazan komponentlər',
    caption:
      'React hər komponenti çağıranda o, adını rendered-ə yazır. Ekranda beş native view var: ekranın View-u, iki Text, cəm və kart.',
  },
  {
    title: 'Toxunuş n-i dəyişir',
    caption:
      'add-ə basmaq n-i 1-dən 2-yə dəyişir. n Screen-indir, ona görə Screen yenidən render olunur, onunla birlikdə qaytardığı hər uşaq da.',
  },
  {
    title: 'Üç komponent render olunur',
    caption:
      'Title, Total və Card hamısı işləyir. n-i yalnız Total işlədir. Title-ın heç props-u yoxdur, Card isə memo-dadır, amma yenə render olunub.',
  },
  {
    title: 'Bir native view dəyişir',
    caption:
      'Render-dən sonra React yeni nəticəni köhnə ilə müqayisə edir və native tərəfə yalnız fərqi göndərir: bir Text indi 2 items yazır. Qalan iki render heç nəyi dəyişmədi.',
  },
  {
    title: 'memo niyə kömək etmədi',
    caption:
      'Card style={{ padding: 8 }} alır: hər render-də yeni object. memo props-u === ilə müqayisə edir, yeni object görür və render edir. Native view eyni padding ilə qalır.',
  },
  {
    title: 'Düzəliş',
    caption:
      'MemoTitle memo-dakı Title-dır, kart style-ı isə komponentdən kənarda bir dəfə yaradılır. Ekranda heç nə dəyişmir, yalnız React-in keçə bildiyi şeylər.',
  },
  {
    title: 'Bir komponent render olunur',
    caption:
      'Eyni toxunuş indi yalnız Total-ı render edir. Title və Card-ın props-u əvvəlki kimidir, ona görə memo onları keçir.',
  },
  {
    title: 'Eyni bir native dəyişiklik',
    caption:
      'Ekran əvvəlki ilə tam eyni yenilənməni alır: bir Text. Düzəliş JS thread-də iki render-ə qənaət etdi; native tərəf onları heç vaxt görmürdü.',
  },
  {
    title: 'Render-lər JS vaxtına başa gəlir',
    caption:
      'Ekranda heç nəyi dəyişməyən render təmiz JS thread işidir: üç kiçik komponent üçün ucuz, ağır ekran üçün baha. memo əlavə etməzdən əvvəl render-ləri say.',
  },
]

export const legend = [
  'indi render olunur və ya dəyişir',
  'sakit state və ya native view',
  'keçildi / yeniləndi / düzəliş',
  'boşuna render olundu / səbəb',
  'boş',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Yenilənmənin iki yarısı var. <Term>Render</Term> komponentlərini JS thread-də çağırır və yeni ağac qurur.{' '}
          <Term>Commit</Term> onu köhnə ağacla müqayisə edir və native view-lara yalnız fərqləri göndərir. Çoxlu render
          bir kiçik commit ilə, ya da heç bir commit olmadan bitə bilər. Ekranın nə göstərdiyini commit həll edir;
          render-lər isə ora çatana qədər JS thread-in nə qədər məşğul olduğunu.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Nə yenidən render olunur">
            state-i dəyişən komponent və qaytardığı hər şey, əgər uşaq <Code>memo</Code>-da deyilsə və ya əvvəlkilərə{' '}
            <Code>===</Code> olan props almırsa. Provider-in dəyəri yeni object olanda hər context consumer yenidən
            render olunur.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Nə keçilir">
            eyni props alan <Code>memo</Code> uşaqları və eyni dəyərə state yenilənməsi (n artıq 0 olanda{' '}
            <Code>setN(0)</Code>).
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Native-ə nə çatır">
            host view-larda (View, Text, Image) yalnız dəyişmiş props və mətn. Eyni style object-i, yeni olsa da, orada
            heç nəyi dəyişmir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Əvvəl ölç: yavaş ekranda render-ləri say (burada olduğu kimi) və ya React DevTools profiler-i işlət.',
            'Sabit style object-lərini bir dəfə, komponentdən kənarda və ya StyleSheet.create-də təyin et.',
            'Object-i yalnız həqiqətən işlətdiyi dependency-lərlə useMemo et; hər dəfə dəyişən dependency onu hər dəfə yeni edir.',
            'Context dəyərini memo et (useMemo) və ya context-i böl ki, əlaqəsiz state hər consumer-i yenidən render etməsin.',
            'State-i mümkün qədər aşağıda saxla: bir Text-in işlətdiyi state ekranın başında yaşamamalıdır.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="memo və context">
            memo yalnız props-u müqayisə edir. Context oxuyan memo komponenti provider yeni dəyər object-i alanda,
            props-u nə olursa olsun, yenidən render olunur (quiz 1).
          </Trap>
          <Trap title="Yanlış dependency ilə useMemo">
            <Code>useMemo</Code>-dakı style işlətmədiyi dəyəri göstərirsə, o dəyər hər dəyişəndə yenidən qurulur və memo
            uşağı yenə render olunur (quiz 3).
          </Trap>
          <Trap title="Console nə göstərir">
            Komponentlər, memo və renderer React Native 0.80-in real JavaScript-idir; native view-lar test mock-larıdır,
            ona görə “native changes” toxunuşdan əvvəl və sonra host ağacını müqayisə edir. Telefon və frame vaxtı
            yoxdur: saylar realdır, nə qədər çəkdikləri göstərilmir. React-in öz qaydaları{' '}
            <LessonLink course="react" slug="why-rerender">
              Why components re-render
            </LessonLink>{' '}
            və{' '}
            <LessonLink course="react" slug="render-commit">
              Render and commit
            </LessonLink>{' '}
            dərslərindədir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.jsx"
            question="Bu pull request-i approve edərdinmi? O, Row-u memo ilə bükür ki, “axtarış qutusuna yazmaq onu yenidən render etməsin”. Bir hərf yazılanda Row neçə dəfə render olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Row Theme-i oxuyur, provider isə hər Screen render-ində yeni { color } object-i alır, ona görə memo nə desə də hər consumer yenidən render olunur. Dəyəri bir dəfə yarat (komponentdən kənarda və ya useMemo ilə), Row 0 dəfə render olunar."
          />
          <Quiz
            filename="predict.jsx"
            question="Düymə n-i onsuz da olduğu 0-a qoyur. İki basma neçə render yaradır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="0. React yeni state-i Object.is ilə müqayisə edir və eynidirsə dayanır, ona görə heç nə render və commit olunmur."
          />
          <Quiz
            filename="predict.jsx"
            question="Badge memo-dadır, style-ı isə n dependency-si ilə useMemo-dadır. Bir toxunuşda Badge neçə dəfə render olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="1. Toxunuş n-i dəyişir, ona görə useMemo yeni object qurur və memo yeni style görür. Style n-i heç işlətmir: boş dependency siyahısı və ya komponentdən kənarda sabit onu 0-a endirir."
          />
        </div>
      </Section>
    </Article>
  )
}
