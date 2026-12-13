import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "The index". Technical terms (index, staging area, stage, HEAD, commit, blob, tree, diff,
 * hunk, untracked, track…) and command names stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Bir faylın üç nüsxəsi',
    caption:
      'Commit-dən sonra app.txt üç yerdə var: qovluqda, index-də və HEAD-in göstərdiyi commit-də. ls-files -s index-i sadalayır: mode, blob id, stage, ad.',
  },
  {
    title: 'Redaktə: qovluq ≠ index',
    caption:
      'İkinci sətir B olur. git status iki dəfə müqayisə edir. Onun ikinci sütunu index-i qovluqla müqayisə edir: M, dəyişib, stage olunmayıb.',
  },
  {
    title: 'add index-ə köçürür',
    caption:
      'git add yeni məzmunu blob kimi saxlayır və index-i ona yönəldir. İndi birinci sütun, HEAD-in index ilə müqayisəsi, M deyir: növbəti commit üçün stage olunmuş dəyişiklik.',
  },
  {
    title: 'Yenə redaktə: MM',
    caption:
      'Birinci sətri də dəyiş. İndi üç nüsxənin hamısı fərqlidir: HEAD-də a b, index-də a B, qovluqda A B. Status hər iki sütunu göstərir: M stage olunub, M olunmayıb.',
  },
  {
    title: 'git diff: index və qovluq',
    caption:
      'Adi git diff yalnız stage etmədiyini göstərir: a A oldu. İkinci sətrə stage olunmuş dəyişiklik orada yoxdur, bu da diff-i "dəyişdiyim hər şey" kimi oxuyanları təəccübləndirir.',
  },
  {
    title: 'git diff --staged: HEAD və index',
    caption:
      '--staged (və ya --cached) digər müqayisəni göstərir: növbəti commit-in nə saxlayacağını dəqiq. Burada yalnız b B oldu.',
  },
  {
    title: 'Commit index-i götürür',
    caption:
      'git commit tree-ni qovluqdan yox, index-dən yazır. Yeni commit b-ni B edir və başqa heç nə. Birinci sətirdəki A onda yoxdur.',
  },
  {
    title: 'Geridə qalan',
    caption:
      'Commit-dən sonra HEAD və index üst-üstə düşür, ona görə birinci sütun boşdur. İkinci hələ M deyir: A yalnız qovluqdadır. Commit etməzdən əvvəl git diff --staged-ə bax.',
  },
]

export const legend = [
  'bu addımın dəyişdiyi və ya müqayisə etdiyi nüsxələr',
  'sağındakı nüsxə ilə eynidir',
  'sinxrondur',
  'sağındakı nüsxədən fərqlənir',
  'git status-un iki sütunu',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Track olunan hər faylın üçə qədər versiyası var: <Term>HEAD</Term>-in göstərdiyi commit-dəki,{' '}
          <Term>index</Term>
          -dəki (staging area, hər path üçün blob id sadalayan <Code>.git/index</Code> faylı) və qovluğundakı.{' '}
          <Code>git add</Code> qovluq → index köçürür. <Code>git commit</Code> index-i tree-yə çevirir.{' '}
          <Code>git status</Code> və <Code>git diff</Code> onların cütləri arasında müqayisədir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="HEAD və index">
            status-un birinci sütunu, <Code>git diff --staged</Code>: növbəti commit-in nəyi dəyişəcəyi.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Index və qovluq">
            status-un ikinci sütunu, adi <Code>git diff</Code>: dəyişdiyin, amma stage etmədiyin.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Index növbəti commit-dir">
            commit qovluğuna heç baxmır. Stage olunan nədirsə, sətri-sətrinə o gedir.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Untracked">
            qovluqda olan, index-də olmayan fayl. <Code>commit -a</Code> yalnız track olunan faylların dəyişikliklərini
            stage edir; yeni fayllara <Code>git add</Code> lazımdır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'git status-u iki müqayisə kimi oxu: birinci sütun HEAD və index, ikinci sütun index və qovluq.',
            'Commit etməzdən əvvəl git diff --staged-i oxu: commit odur. Adi git diff yalnız kənarda qalanı göstərir.',
            'git add məzmunu həmin anda saxlayır. Sonra faylı redaktə etsən, sonrakı dəyişiklik stage olunmur.',
            'Faylın bir hissəsini stage etmək üçün git add -p, faylı index-dən geri çıxarmaq üçün git restore --staged işlət.',
            '.gitignore yalnız untracked fayllara təsir edir. Faylı track etməyi dayandırmaq üçün onu git rm --cached ilə index-dən sil.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="commit -a yeni faylları buraxır">
            <Code>-a</Code> dəyişmiş və silinmiş track olunan faylları stage edir. Yeni test faylı untracked qalır,
            commit mesajı isə "test-lərlə" deyir. <Code>git status</Code>-da <Code>??</Code> sətirlərini yoxla.
          </Trap>
          <Trap title="Track olunan secret-i ignore etmək heç nə etmir">
            Commit olunandan sonra <Code>.env</Code>-i <Code>.gitignore</Code>-a əlavə etmək onu track etməyə davam edir
            və hər dəyişiklik görünür. <Code>git rm --cached .env</Code> onu untrack edir, amma köhnə dəyər tarixçədə
            qalır: secret-lər dərsinə bax.
          </Trap>
          <Trap title="Index həm də cache-dir">
            Blob id-lərdən başqa <Code>.git/index</Code> fayl ölçülərini və timestamp-ları saxlayır ki, status
            toxunulmamış faylları atlaya bilsin. Status-un sürətli olması, faylları dəyişmədən yenidən yazan alətin isə
            status-u bir dəfəlik yavaşlatması buna görədir.
          </Trap>
          <Trap title="Terminal nə göstərir">
            Təzə qovluqda sabit ad və saatla real git. Diff-lər <Code>-U0</Code> ilə işləyir və son sətirlərinə qədər
            kəsilib; add -p quiz-i git-in suallarına <Code>printf</Code>-dən cavab verir və onun prompt-larını gizlədir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.sh"
            question="Bu pull request-i approve edərdinmi? Orada deyilir ki, .env artıq track olunmur. status və ls-files nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. .env hələ index-dədir, deməli hələ track olunur: status yeni key-i commit olunmağa hazır dəyişiklik kimi göstərir. .gitignore yalnız untracked faylların add olunmasının qarşısını alır. git rm --cached .env işlət və key-i dəyiş, çünki o, tarixçədədir."
          />
          <Quiz
            filename="predict.sh"
            question="Birinci hunk stage olunur, ikincisi atlanır. Nə stage olunub və status nə deyir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Index-də yalnız 1 → one var. 10 → ten yalnız qovluqda qalır, ona görə fayl hər iki sütunda dəyişmiş görünür: MM."
          />
          <Quiz
            filename="predict.sh"
            question="Commit mesajı test-lər vəd edir. commit -a-dan sonra status nə çap edir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Test faylı heç vaxt add olunmayıb, ona görə -a onu daxil etmədi: o, untracked-dır (??). Commit-də app v2 var, test-lər yoxdur."
          />
        </div>
      </Section>
    </Article>
  )
}
