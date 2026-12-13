import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Objects and hashes". Technical terms (object, blob, tree, commit, hash, branch, repository,
 * stage, checkout…) and command names stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Boş anbar',
    caption:
      'git init .git qovluğu yaradır. Git-in saxlayacağı hər şey .git/objects-ə gedir, hər object bir fayl. Hələlik heç biri yoxdur.',
  },
  {
    title: 'İki fayl, eyni baytlar',
    caption:
      'Adları fərqli, məzmunu eyni olan iki fayl: "hello" və yeni sətir. Git hələ onlardan xəbərsizdir: onlar yalnız qovluqdadır.',
  },
  {
    title: 'Məzmunun hash-i',
    caption:
      'hash-object git-in hər faylın məzmununa verəcəyi adı hesablayır. Eyni baytlar, eyni ad: hər ikisi üçün ce0136…. -w olmadan heç nə saxlamır.',
  },
  {
    title: 'add məzmunu saxlayır',
    caption:
      'git add məzmunu həmin adla .git/objects-ə yazır. İki fayl girdi, bir object çıxdı: ikinci faylın məzmunu artıq orada idi.',
  },
  {
    title: 'Ad elə path-dır',
    caption:
      'Object hash-i ilə adlanan fayldır: ilk iki simvol qovluq, qalan 38-i fayl adı olur. Object-i tapmaq sadəcə path-ı açmaqdır.',
  },
  {
    title: 'Blob yalnız məzmundur',
    caption:
      'cat-file onu geri oxuyur: tipi blob, məzmunu "hello". Fayl adı, tarix, icazələr yoxdur. Adlar bir səviyyə yuxarıda, tree-də yaşayır, bu da növbəti dərsdir.',
  },
  {
    title: 'Adi SHA-1',
    caption:
      'Ad qısa başlığın, yəni "blob", ölçü və sıfır baytın, ardınca məzmunun SHA-1-idir. sha1sum da git-in aldığı cavabı alır.',
  },
  {
    title: 'Bir baytı dəyiş',
    caption:
      'b.txt-yə nida işarəsi əlavə olunur. Məzmun indi fərqlidir, deməli adı da fərqli olardı. Sən add edənə qədər git dəyişikliyi görmür.',
  },
  {
    title: 'Yeni object, köhnəsi qalır',
    caption:
      'b.txt-ni add etmək ikinci object-i, 4effa19-u yazır. Heç nə yerində dəyişdirilmədi: object-lər heç vaxt dəyişmir, yalnız əlavə olunur. ce01362 a.txt üçün hələ də oradadır.',
  },
  {
    title: 'Məzmun girir, ad çıxır',
    caption:
      'Eyni məzmun həmişə eyni adı alır, bir ad isə heç vaxt məzmununu dəyişmir. Hər git əmri bunun üzərində qurulub: commit-lər və branch-lar sadəcə daha çox object və addır.',
  },
]

export const legend = [
  'hash olunur / diqqətdəki object',
  '.git/objects-də saxlanılıb',
  'məzmunu saxlanılmış fayl',
  'saxlanandan sonra dəyişib',
  'hələ saxlanmayıb',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Git <Term>object</Term>-lər anbarıdır: hər biri <Code>.git/objects</Code>-də məzmununun SHA-1 hash-i ilə
          adlanan bir fayldır. Sən bayt verirsən, o sənə ad qaytarır, və o ad yalnız həmin baytları ifadə edə bilər.
          Qalan hər şey (commit-lər, branch-lar, merge-lər) bunun üzərində qurulub. Object-in ilk növü{' '}
          <Term>blob</Term>-dur: bir faylın məzmunu, başqa heç nə əlavə olunmadan.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Məzmun girir, ad çıxır">
            ad <Code>sha1("blob " + size + "\0" + content)</Code>-dir. Eyni məzmun, hər maşında eyni ad.{' '}
            <Code>git hash-object</Code> adı saxlamadan göstərir; <Code>-w</Code> və ya <Code>git add</Code> saxlayır.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Bir dəfə saxlanılır">
            eyni məzmunlu iki fayl bir object-dir. Faylı on qovluğa köçürmək repository-yə heç nə əlavə etmir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Ad yox, tarix yox">
            blob hansı fayldan və nə vaxt gəldiyini bilmir. Fayl adları və mode-lar tree-lərdə, müəlliflər və tarixlər
            commit-lərdə yaşayır.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Heç vaxt redaktə olunmur">
            faylı dəyişmək yeni object yaradır. Köhnəsi olduğu kimi qalır, ona görə tarixçəni səssizcə dəyişmək olmur
            və itmiş işi adətən tapmaq olur.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Git-i öz hash-i altında saxlanan məzmun kimi düşün. Commit id, tree id və blob id eyni növ addır.',
            'Eyni baytlar həmişə eyni id verir. İki id fərqlidirsə, baytlar fərqlidir: sətir sonları, sondakı yeni sətir və ya BOM da sayılır.',
            'git add məzmunu commit-dən əvvəl, dərhal saxlayır. Add edib sonra yenə dəyişdiyin şey garbage collection-a qədər .git-də qalır.',
            'Object heç vaxt dəyişmir. "Tarixçəni redaktə etmək" həmişə yeni object-lər yazmaq və adları onlara yönəltmək deməkdir.',
            'İstənilən object-ə id-si ilə baxmaq üçün git cat-file -t, -s və -p işlət; ce01362 kimi qısa prefiks unikaldırsa işləyir.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Sətir sonları hash-i dəyişir">
            <Code>hello\n</Code> və <Code>hello\r\n</Code> fərqli baytlardır, deməli fərqli blob-lardır.{' '}
            <Code>core.autocrlf</Code> ilə git faylı saxlayanda sətir sonlarını çevirə bilər, ona görə eyni fayl iki
            maşında fərqli hash ala bilər. <Code>* text=auto</Code> yazılmış <Code>.gitattributes</Code> faylı bunu hamı
            üçün eyni edir.
          </Trap>
          <Trap title="Add olunan artıq saxlanılıb">
            <Code>git add</Code> edib commit-dən əvvəl sildiyin parol hələ də <Code>.git/objects</Code>-də loose object
            kimi durur. Heç nə ona işarə etmədiyi üçün push olunmur, amma <Code>git gc</Code> onu silənə qədər diskdədir.
          </Trap>
          <Trap title="SHA-1 və SHA-256">
            SHA-1-in məlum collision hücumları var; git onları aşkar edən gücləndirilmiş SHA-1 işlədir və{' '}
            <Code>--object-format=sha256</Code> ilə repository yarada bilir. Hosting-lərdə SHA-256 dəstəyi hələ
            məhduddur, ona görə rastlaşdığın demək olar ki, hər repository SHA-1 işlədir.
          </Trap>
          <Trap title="Terminal nə göstərir">
            Script real git ilə təzə müvəqqəti qovluqda, sabit ad və saatla işləyir ki, id-lər hər dəfə eyni olsun.{' '}
            <Code>$</Code> ilə başlayan sətirlər əmrlərdir, terminalın göstərdiyi kimi təkrarlanıb.{' '}
            <Code>sha1sum</Code> çıxışı hash-ə qədər kəsilib.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.sh"
            question="Bu pull request qeydini approve edərdinmi? Orada deyilir ki, nüsxələr üç qat yer tutur. Git neçə object saxlayır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr, qeyd səhvdir. Üç nüsxənin də, orijinalın da baytları eynidir, ona görə git bir blob saxlayır. Qovluqlar və fayl adları kiçik olan tree-lərə gedir. Təkrarlanan fayllar checkout-da yer tutur, repository-də yox."
          />
          <Quiz
            filename="predict.sh"
            question="İki fayl editor-da eyni görünür. hash-object neçə fərqli blob id çap edir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="İki. Windows faylı \r\n ilə bitir, bir bayt artıq, ona görə məzmun da, hash-i də fərqlidir. Yalnız sətir sonları dəyişəndə bütün faylın dəyişmiş görünməsi belə olur."
          />
          <Quiz
            filename="predict.sh"
            question="notes.txt fərqli məzmunla üç dəfə add olunur və heç vaxt commit olunmur. .git/objects-də neçə object var?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Üç. Hər git add həmin versiyanı dərhal blob kimi saxladı. Yalnız sonuncusu stage olunub; digər ikisi unreachable-dır və git gc onları güzəşt müddətindən sonra silir."
          />
        </div>
      </Section>
    </Article>
  )
}
