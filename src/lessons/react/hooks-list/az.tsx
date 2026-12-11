import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Hooks are a list on the fiber". Technical terms (hook, slot, fiber, list,
 * state, ref, effect, render, commit, mount, unmount, error boundary…) stay in English, as do code
 * and scene labels.
 */

export const steps: StepCopy = [
  {
    title: 'root.render(<App />)',
    caption: 'Profile pro true olanda beş, false olanda dörd hook çağırır. Hər çağırışın data-sının harada saxlandığına bax.',
  },
  {
    title: 'Mount: useState slot 0 əlavə edir',
    caption: 'Profile ilk dəfə render olur və fiber-inin hələ hook-u yoxdur. useState(\'Ada\') fiber-in hook list-inə yeni slot əlavə edir və onun dəyərini qaytarır.',
  },
  {
    title: 'pro true-dur: slot 1',
    caption: 'Şərtli useState bu dəfə işləyir, ona görə \'gold\' saxlayan slot 1-i əlavə edir. Hook-ların adı yoxdur; slot yalnız mövqeyi ilə tanınır.',
  },
  {
    title: 'useRef slot 2 əlavə edir',
    caption: 'Ref sadəcə başqa bir slot-dur: { current } qutusunu saxlayır və hər render-də eyni obyekti qaytarır.',
  },
  {
    title: 'useState(\'dark\') slot 3 əlavə edir',
    caption: 'Slot 3 öz state dəyərini və öz update queue-sunu alır.',
  },
  {
    title: 'useEffect slot 4 əlavə edir',
    caption: 'Effect də commit-dən sonra işləmək üçün slot 4-də saxlanır. Sonra Profile log yazır. List-də indi bir-birinə bağlı beş slot var.',
  },
  {
    title: 'Commit: list qalır',
    caption: 'Çağırışlar bitdi, amma list Profile-ın fiber-ində saxlanır. Növbəti render-də React onu əvvəldən oxuyur.',
  },
  {
    title: 'Klik 1: n = 1, pro hələ true',
    caption: 'App render olur, Profile yenidən render olur. Bu dəfə useState(\'Ada\') heç nə yaratmır: slot 0-ı oxuyur, \'Ada\' argument-i isə nəzərə alınmır.',
  },
  {
    title: 'Eyni çağırışlar, eyni ardıcıllıq',
    caption: 'Hər çağırış növbəti slot-u götürür: useState → slot 1, useRef → slot 2, useState → slot 3, useEffect → slot 4. Hər çağırış öz növündən olan slot-a düşür.',
  },
  {
    title: 'Klik 2: n = 2, pro false-dur',
    caption: 'Profile pro = false ilə render olur. Birinci çağırış yenə slot 0-ı oxuyur, burada problem yoxdur.',
  },
  {
    title: 'useRef state slot-una düşür',
    caption: 'if keçilir, ona görə ikinci çağırış useRef-dir, amma slot 1 \'gold\' state-idir. React-in development build-i fərqli hook-u görür və xəbərdarlıq edir.',
  },
  {
    title: 'box indi \'gold\'-dur',
    caption: 'useRef slot 1-də nə varsa onu qaytarır: \'gold\' string-ini. Ref-in səssizcə başqa hook-un state-inə çevrilib.',
  },
  {
    title: 'useState ref slot-una düşür',
    caption: 'useState(\'dark\') slot 2-ni, yəni ref-i oxuyur. Ref slot-unun update queue-su yoxdur, ona görə React Profile-ı render edərkən error atır.',
  },
  {
    title: 'React bir dəfə yenidən cəhd edir',
    caption: 'Təslim olmazdan əvvəl React ağacı sinxron olaraq yenidən render edir. Eyni slot-lar eyni çağırışlarla qarşılaşır, ona görə yenə ref gold log olunur və yenə error atılır.',
  },
  {
    title: 'Error boundary yoxdur: unmount',
    caption: 'Error-u heç nə tutmur, ona görə React bütün root-u silir. Səhifə boşalır, fiber və onun hook list-i yox olur.',
  },
]

export const legend = ['indi işləyir / yaranır', 'render olub', 'çağırış öz slot-una düşüb', 'çağırış səhv slot-a düşüb']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Component-in hook-ları adla saxlanmır. Hər component instance-ının <Term>fiber</Term>-i var, fiber isə{' '}
          <Term>hook slot</Term>-larından ibarət linked list saxlayır. Render bu list-i cursor ilə gəzir: hər hook çağırışı
          növbəti slot-u götürür.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Mount zamanı">
            hər çağırış yeni slot əlavə edir və ilkin data-nı saxlayır: state dəyəri və update queue, ref qutusu, effect,
            memo olunmuş dəyər.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Update zamanı">
            hər çağırış öz mövqeyindəki slot-u oxuyur. <Code>useState('Ada')</Code> kimi ilkin argument-lər nəzərə
            alınmır; slot-da artıq dəyər var.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Ardıcıllıq dəyişəndə">
            çağırışlar başqa hook-lara aid slot-ları oxuyur. Dəyərlər səhv dəyişənlərə düşür, ya da React səhv formalı
            slot tapır və error atır.
          </KeyItem>
        </KeyList>
        <p>
          Rules of Hooks-un bütün səbəbi budur: mövqe hook-un yeganə kimliyidir, ona görə hər render eyni çağırışları eyni
          ardıcıllıqla etməlidir.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Hook-ları component-in və ya custom hook-un yuxarı səviyyəsində çağır; heç vaxt if, loop, iç-içə funksiya içində və ya erkən return-dən sonra yox.',
            'Custom hook eyni list-də sadəcə əlavə çağırışlardır. İki useCounter() çağırışı iki ayrı slot dəsti alır.',
            'Çağırışı yox, dəyəri şərtə bağla: useState-i hər dəfə çağır, onunla nə edəcəyinə sonra qərar ver.',
            'Fərqli növ hook-lar bir-birinin yerinə düşəndə development xəbərdarlığı və adətən error olur. Eyni növlər yer dəyişəndə heç biri olmur: dəyərlər sadəcə yer dəyişir.',
            'Hook state-i fiber-ə aiddir, ona görə component həmin yerdə və həmin key ilə mount olduqca yaşayır.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Erkən return şərtli hook-dur">
            <Code>useEffect</Code>-dən yuxarıda <Code>if (!user) return null</Code> o deməkdir ki, bəzi render-lər daha az
            hook çağırır. React "Rendered fewer hooks than expected" və ya "Rendered more hooks than during the previous
            render" error-unu atır. Return-u bütün hook-lardan aşağı köçür.
          </Trap>
          <Trap title="Səssiz yerdəyişmə çökməkdən pisdir">
            Yer dəyişən iki <Code>useState</Code> çağırışı heç bir xəbərdarlıq vermir. Hook növləri uyğundur, ona görə hər
            dəyişən səssizcə digərinin dəyərini alır. <Code>eslint-plugin-react-hooks</Code> ilə lint et; o bunu statik
            olaraq tutur.
          </Trap>
          <Trap title="Boundary-siz error səhifəni boşaldır">
            React 19-da tutulmamış render error-u (bir sinxron təkrar cəhddən sonra) bütün root-u unmount edir. Ağacın
            riskli hissələrini error boundary ilə bük ki, bir widget-dəki bug bütün səhifəni çökdürməsin.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Hook-dan əvvəl erkən return: klikdə nə olur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Mount zamanı Badge bir hook-dan sonra erkən qayıdır, ona görə list-ində bir slot var. show = true ilə o ikinci useState çağırışı edir və onun üçün slot yoxdur. React ardıcıllıq dəyişikliyi barədə xəbərdarlıq edir, render-i bir dəfə yenidən cəhd edir, sonra error atır və root-u unmount edir."
          />
          <Quiz
            question="İki useState yer dəyişir: nə log olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Slot 0-da 'A', slot 1-də 'B' var. Flip-dən sonra birinci çağırış (b üçün nəzərdə tutulan) slot 0-ı oxuyur və 'A' alır; ikincisi (a üçün) 'B' alır. Hər ikisi useState-dir, ona görə React heç bir problem görmür."
          />
          <Quiz
            question="Bir custom hook, iki çağırış: counter-lər state-i paylaşır?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Hər useCounter() çağırışı öz useState-ini işlədir, ona görə App-in list-ində iki slot var: a üçün slot 0, b üçün slot 1. a-ya klik yalnız slot 0-ı yeniləyir. Custom hook məntiqi paylaşır, state-i yox."
          />
        </div>
      </Section>
    </Article>
  )
}
