import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "A component's life". Technical terms (component, mount, unmount, update,
 * render, commit, effect, cleanup, state, key, DOM…) stay in English, as do code and scene labels.
 */

export const steps: StepCopy = [
  {
    title: 'root.render(<App />)',
    caption: 'Hələ heç nə mount olunmayıb. Mount o deməkdir: component-i ilk dəfə render et, DOM-unu səhifəyə qoy, sonra effect-lərini işlət.',
  },
  {
    title: 'App render olur',
    caption: 'React App-i çağırır. useState n = 0 yaradır. useEffect effect-i işlətmir, sadəcə sonra üçün yadda saxlayır.',
  },
  {
    title: 'Child render olur',
    caption: 'n < 2 doğrudur, ona görə App <Child n={0} /> element-i qaytardı və React Child-ı çağırır. Onun effect-i də yadda saxlanılır, hələ işləmir.',
  },
  {
    title: 'Commit: DOM yerləşir',
    caption: 'Hər iki render bitdi. React <button> və <p>0-ı səhifəyə qoyur. İki effect indi növbədədir və brauzer ekranı çəkdikdən sonra işləyəcək.',
  },
  {
    title: 'Əvvəl Child effect-i',
    caption: 'Effect-lər aşağıdan yuxarı işləyir: child-lar parent-lərdən əvvəl. Parent effect-i işləyəndə bütün child-ların hazır olduğuna arxalana bilər.',
  },
  {
    title: 'Sonra App effect-i',
    caption: 'Parent effect-i ən sonda işləyir. İndi hər iki component mount olunub: render olub, DOM-dadır və effect-ləri aktivdir.',
  },
  {
    title: 'Klik: setN(1)',
    caption: 'Update başlayır. Klik App-ə yeni state növbəyə qoyur. Mount olunmuş component-lər render-lər arasında state və effect-lərini saxlayır.',
  },
  {
    title: 'App yenidən render olur',
    caption: 'App n = 1 ilə işləyir. Onun effect-inin dependency-ləri []-dir: müqayisə ediləsi heç nə yoxdur, ona görə React köhnə effect-i saxlayır və yenidən işlətmir.',
  },
  {
    title: 'Child yenidən render olur',
    caption: 'Eyni Child, eyni mövqe, ona görə bu yeni mount deyil, update-dir. Onun n dependency-si 0-dan 1-ə dəyişdi, deməli effect-i yenidən sinxronlaşmalıdır.',
  },
  {
    title: 'Commit: <p> mətni',
    caption: 'React yeni mətni mövcud <p>-yə yazır. Child-ın effect-i yenidən növbəyə düşür, App-inki yox.',
  },
  {
    title: 'Əvvəl köhnə cleanup',
    caption: 'Yeni effect işləməzdən əvvəl React əvvəlkinin cleanup-ını çağırır. O hələ n = 0 görür: hər effect öz render-inin dəyərlərini saxlayır.',
  },
  {
    title: 'Sonra yeni effect',
    caption: 'İndi bu render-in effect-i n = 1 ilə işləyir. Əvvəl cleanup, sonra effect: həmişə bu ardıcıllıqla, hər dependency dəyişikliyində bir dəfə.',
  },
  {
    title: 'Klik: setN(2)',
    caption: 'İkinci klik. App üçün n = 2 növbəyə qoyulur.',
  },
  {
    title: 'App render olur, Child-sız',
    caption: 'n < 2 artıq yanlışdır, ona görə App Child-ın yerində false qaytarır. Child ümumiyyətlə çağırılmır: unmount olunmaq üzrədir.',
  },
  {
    title: 'Unmount: <p> silinir',
    caption: 'Commit-də React <p>-ni səhifədən silir və Child-ın son cleanup-ını işlədir. Ondan sonra yeni effect yoxdur.',
  },
  {
    title: 'Child yoxdur',
    caption: 'Onun state və effect-ləri atılır. App mount olunmuş qalır, effect-i aktivdir; "App cleanup" yalnız App özü unmount olanda çap olunardı.',
  },
]

export const legend = ['indi render olur / işləyir', 'bu dəfə render olub', 'effect aktivdir', 'state update növbədə']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Component instance-ı tree-də bir mövqedə yaşayır. Bir dəfə doğulur, istənilən sayda update olunur və bir dəfə
          silinir. Hər mərhələnin forması eynidir: <Term>render</Term> (funksiyanı çağır), <Term>commit</Term> (DOM-u
          dəyiş), sonra <Term>effect</Term>-lər (xarici dünya ilə danışan kodu işlət).
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Mount">
            ilk render, DOM yerləşdirilir, sonra hər effect bir dəfə işləyir. Child-ların effect-ləri parent-inkindən
            əvvəl işləyir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Update">
            eyni mövqedə eyni type yenidən render olur və state-ini saxlayır. Dependency-ləri dəyişən effect-lər əvvəl
            köhnə cleanup-ı, sonra yeni effect-i işlədir. Qalanları olduğu kimi qalır.
          </KeyItem>
          <KeyItem swatch="bg-muted" name="Unmount">
            parent onu qaytarmağı dayandırır (və ya type-ı, key-i dəyişir). React onun DOM-unu silir, hələ saxladığı bütün
            cleanup-ları işlədir və state-ini atır.
          </KeyItem>
        </KeyList>
        <p>Səhnədə boz effect bloku commit olunub, amma hələ işləməyib. Yaşıl o deməkdir ki, effect qurulub və yerindədir.</p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'useEffect render zamanı heç vaxt işləmir. O funksiyanı yadda saxlayır, React isə onu commit-dən sonra çağırır.',
            'Mount və update zamanı effect-lər aşağıdan yuxarı işləyir: child-ın effect-i parent-inkindən əvvəl.',
            'Cleanup həmişə eyni effect-in növbəti işləməsindən əvvəl çağırılır və öz render-inin dəyərlərini görür.',
            <>
              <Code>[]</Code> ilə effect bir dəfə işləyir və unmount-da təmizlənir. Array olmadan hər render-dən sonra
              yenidən işləyir. <Code>[n]</Code> ilə <Code>n</Code> <Code>Object.is</Code>-ə görə dəyişəndə yenidən işləyir.
            </>,
            'Bütöv subtree unmount olanda cleanup-lar əvvəl parent-də, sonra child-larda işləyir: mount ardıcıllığının əksinə.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Effect-lərin render zamanı işləyəcəyini gözləmək">
            Component render olarkən <Code>useEffect</Code>-in içindəki kod hələ mövcud deyil. Orada DOM ölçüsünü oxuyursansa
            və ya subscription qurursansa, bu commit-dən sonra, DOM yerində olanda baş verir.
          </Trap>
          <Trap title="Yeni key yeni həyatdır">
            <Code>key</Code>-i dəyişmək (və ya eyni yerdə component-i başqa type ilə əvəz etmək) instance-ı update etmir;
            köhnəni unmount edib təzəsini mount edir. Form-u sıfırlamaq üçün faydalıdır, istəmədiyin halda isə
            təəccübləndirir.
          </Trap>
          <Trap title="StrictMode effect-ləri iki dəfə işlədir (yalnız dev)">
            Development-də <Term>StrictMode</Term> hər component-i mount edir, dərhal unmount edir və yenidən mount edir,
            ona görə effect, cleanup, effect görürsən. Məqsəd cleanup-ın effect-i geri qaytardığını sübut etməkdir.
            Production build-lər hər effect-i bir dəfə işlədir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Mount, sonra bütün tree-ni unmount et: ardıcıllıq necədir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Mount zamanı effect-lər əvvəl child-da işləyir. Unmount zamanı React silinən subtree-ni yuxarıdan gəzir, ona görə App-in cleanup-ı Child-ınkından əvvəl işləyir. Child-ın hələ qurulu olmasına arxalanan cleanup yazma."
          />
          <Quiz
            question="Dependency array yoxdur: nə log olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Array olmadan effect hər render-dən sonra yenidən sinxronlaşır. Hər dəfə əvvəl əvvəlki render-in cleanup-ı öz n-i ilə işləyir, sonra yeni effect yeni n ilə işləyir."
          />
          <Quiz
            question="Key-i dəyişmək: klikdə nə log olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="[] effect-i update zamanı heç vaxt yenidən işləməzdi. Amma key 1-dən 2-yə dəyişdi, ona görə React bunu başqa instance sayır: köhnə Box unmount olur (cleanup), yeni Box mount olur (effect)."
          />
        </div>
      </Section>
    </Article>
  )
}
