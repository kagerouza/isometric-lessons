import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Packs and garbage collection". Technical terms (loose object, pack, delta, index, reflog, gc,
 * prune, ref, commit, blob, tree, clone…) and command names stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'On iki loose object',
    caption:
      '2000 sətirlik faylın dörd commit-i: 4 commit, 4 tree, 4 blob. Hər biri ayrı zlib ilə sıxılmış fayldır, ona görə big.txt-nin hər versiyası tam saxlanılır.',
  },
  {
    title: 'gc onları pack edir',
    caption:
      'git gc çatıla bilən hər object-i bir pack faylına köçürür. Loose object qalmır; 12-si də pack-dədir. Git bunu arabir özü də edir (gc --auto).',
  },
  {
    title: 'Pack və onun index-i',
    caption:
      'pack.pack object-ləri ard-arda saxlayır; pack.idx hər id-ni onun başladığı yerə bağlayır, ona görə axtarış sıralanmış cədvəldə axtarışdır. pack.rev, yəni reverse index, mövqeni geri id-yə bağlayır.',
  },
  {
    title: 'Versiyalar delta kimi',
    caption:
      'Pack daxilində git oxşar object-ləri birinin digərindən delta-sı kimi saxlayır: big.txt-nin dörd versiyasından üçü bir neçə baytlıq "onu köçür, bu sətri əlavə et"-dir. Üstdə snapshot-lar, altda delta-lar.',
  },
  {
    title: 'Commit-i at',
    caption:
      'reset --hard HEAD~1 main-i bir commit geri çəkir. a20a1f7-a heç bir branch-dan çatmaq olmur. Reflog-da onun üçün hələ yazı var: HEAD@{1}, HEAD-in bir an əvvəl olduğu yer.',
  },
  {
    title: 'gc onu saxlayır',
    caption:
      'gc reflog-un işarə etdiyini silmir, ona görə cat-file commit-i hələ tapır. "İtmiş" işin çoxunu həftələrlə bərpa etməyə imkan verən təhlükəsizlik toru budur.',
  },
  {
    title: 'Reflog-u expire et',
    caption:
      'reflog expire --expire=now --all bütün reflog yazılarını silir. a20a1f7-a artıq heç nə istinad etmir: nə branch, nə tag, nə reflog.',
  },
  {
    title: 'Prune olundu',
    caption:
      'Adi gc onu cruft pack-ə köçürüb iki həftəlik güzəşt müddəti boyu saxlayardı. --prune=now gözləməni ötürür: commit həqiqətən yoxdur, cat-file onu tapa bilmir.',
  },
  {
    title: 'Doqquz object qaldı',
    caption:
      'Atılmış commit, onun tree-si və blob-u yoxdur: 9 object qalıb, hamısı pack-də. İşi həqiqətən silmək üç qəsdən addım tələb edir; default olaraq git onu saxlayır.',
  },
]

export const legend = [
  'bu addımın dəyişdiyi',
  '.git-də saxlanılıb',
  'object-i yaşadan ref',
  'yalnız reflog vasitəsilə çatılır',
  'boş və ya yoxdur',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Yeni object-lər <Term>loose object</Term> kimi yazılır: hər biri bir sıxılmış fayl. Arabir <Code>git gc</Code>{' '}
          onları <Term>pack</Term>-ə toplayır, orada oxşar object-lər bir-birinə görə delta kimi saxlanılır. Artıq heç
          nəyin çatmadığı object-lər ayrıca <Term>cruft pack</Term>-ə düşür və güzəşt müddətindən köhnələndə silinir.
          Açar söz "çatmaq"dır: branch-lar, tag-lər, HEAD, index, stash-lər və <Term>reflog</Term> object-ləri yaşadır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Pack">
            <Code>.pack</Code> object-ləri saxlayır, <Code>.idx</Code> onları id ilə tapır, <Code>.rev</Code>{' '}
            pack-dəki mövqeni geri id-yə bağlayır. Clone və fetch pack ötürür, ona görə onlar bütün snapshot-ların
            cəmindən xeyli kiçikdir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Delta-lar">
            snapshot-ların altındakı implementation detalı: commit yenə tam tree göstərir, git də object-i oxuyanda onu
            delta zəncirindən yenidən qurur.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Yaşadılan">
            ref və ya reflog yazısının çatdığı hər şey. Unreachable commit-lərin reflog yazıları default olaraq 30
            gündən, qalanları 90 gündən sonra expire olur.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Prune olunan">
            güzəşt müddətindən (default iki həftə) köhnə unreachable object-ləri gc silir. Daha gəncləri cruft pack-də
            gözləyir; onun <Code>.mtimes</Code> faylı hər object-in yaşını yazır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Faylı yeni commit-də silmək repository-ni kiçiltmir. Tarixçədə hələ var, hər clone-da da.',
            'Unreachable silinmiş demək deyil: gc reflog-un çatdığını saxlayır, iki həftədən gənc hər şeyi isə cruft pack-ə yığır.',
            'gc --prune=now və ya reflog expire --expire=now-ı təmizlik vərdişi kimi işlətmə. Onlar itmiş işi bərpa edən təhlükəsizlik torunu yığışdırır.',
            'Böyük fayllar ilk commit-dən tarixçədən kənarda olmalıdır (Git LFS və ya artifact store), çünki sonra onları silmək tarixçəni yenidən yazmaq deməkdir.',
            'git count-objects -vH "bu repository nə qədər böyükdür və nə qədəri loose-dur?" sualına cavab verir.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Repository-ni kiçiltmək onu yenidən yazmaqdır">
            Böyük faylı həqiqətən silmək üçün onu saxlayan hər commit yenidən yazılmalı (git filter-repo), hamı yenidən
            clone etməli, hosting də köhnə object-ləri atmalıdır. Bu commit yox, layihədir.
          </Trap>
          <Trap title="Hər clone-un öz reflog-u var">
            Reflog yalnız sənin <Code>.git</Code>-ində yaşayır. Push olunmur, ona görə komanda yoldaşının itmiş işini
            xilas edə bilməz, təzə clone isə boş reflog ilə başlayır.
          </Trap>
          <Trap title="gc özü işləyir">
            Çox əmr <Code>git gc --auto</Code> işlədir, o da kifayət qədər loose object olanda pack edir. O, eyni expire
            və güzəşt müddətlərinə əməl edir, ona görə təzə işi heç vaxt silmir.
          </Trap>
          <Trap title="Terminal nə göstərir">
            Təzə qovluqda sabit ad və saatla real git. Saat keçmişə qurulub, ona görə checker gc-nin tarixə görə reflog
            expire-ini söndürür; bu, yazıları indicə yazılmış repository-yə uyğundur. Git 2.56; pack adları{' '}
            <Code>pack.idx</Code>, <Code>pack.pack</Code> və <Code>pack.rev</Code>-ə qədər kəsilib.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.sh"
            question="Bu pull request-i approve edərdinmi? Orada deyilir ki, debug.log-u silmək repository-ni kiçildir. size-pack əvvəl və sonra nə deyir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. İlk commit hələ debug.log-u saxlayır, ona görə onun blob-u pack-də qalır; yeni commit və tree bir az əlavə edir. Checkout kiçilir, repository yox. Onu kiçiltmək tarixçəni yenidən yazmaq deməkdir."
          />
          <Quiz
            filename="predict.sh"
            question="notes.txt üç dəfə add olundu, sonra commit olundu. git gc-dən sonra neçə object loose, neçəsi pack-dədir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Heç nə loose qalmır. Commit, onun tree-si və son blob əsas pack-ə düşür. İki qaralama git add ilə saxlanılıb, amma heç nə onlara çatmır, ona görə gc onları hələ silmir: ikinci, cruft pack-ə yazır, orada iki həftəlik güzəşt müddətini gözləyirlər. 3 + 2 = 5 pack-də."
          />
          <Quiz
            filename="predict.sh"
            question="Bir commit gc ilə pack olunur, sonra daha bir commit edilir. count-objects nə çap edir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Yeni object-lər həmişə loose yazılır: ikinci commit, onun tree-si və blob-u növbəti gc-yə qədər 3 pack olunmuşun yanında 3 loose object-dir."
          />
        </div>
      </Section>
    </Article>
  )
}
