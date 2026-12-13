import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Rebase replays commits". Technical terms (rebase, commit, branch, push, force-push, pull,
 * merge, reflog, conflict…) and command names stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Topic branch',
    caption:
      'Ana main-də A-nı, sonra topic adlı branch-da X-i commit edir. X-in id-si, 2baf484, onun məzmununu, parent-i A-nı və tarixini əhatə edir.',
  },
  {
    title: 'Push olundu: indi ortaqdır',
    caption: 'Ana hər iki branch-ı push edir. Bundan sonra başqaları X-i öz repository-lərində saxlaya bilər.',
  },
  {
    title: 'Ben X-in üzərində qurur',
    caption:
      'Ben topic-i clone edir və X-in üstündə Z-i commit edir. Onun Z-i parent kimi 2baf484-ü göstərir və bu heç vaxt dəyişə bilməz.',
  },
  {
    title: 'main irəliləyir',
    caption: 'Bu vaxt Ana main-də B-ni commit edir. topic indi main-in ucundan daha köhnə nöqtədən başlayır.',
  },
  {
    title: 'A-dan iki xətt',
    caption:
      'Ana-nın qrafikində B də, X də A-dan böyüyür. O, topic-in B-dən başlamasını istəyir, ona görə rebase edir.',
  },
  {
    title: 'Rebase yeni commit yazır',
    caption:
      'Commit parent-ini dəyişə bilməz, ona görə rebase X-in dəyişikliyini B-nin üstündə yeni commit, b06beee kimi təkrarlayır və topic-i ona köçürür. Eyni dəyişiklik, yeni id.',
  },
  {
    title: 'Düz xətt',
    caption:
      'Ana-nın tarixçəsi indi A, B, X kimi oxunur. Elə görünür ki, X həmişə B-dən sonra yazılıb. İçindəki X Ben-dəki X deyil.',
  },
  {
    title: 'Köhnə X hələ də var',
    caption:
      'Heç nə redaktə olunmadı: köhnə 2baf484 hələ də anbarda commit-dir. Ana-nın heç bir branch-ı ona işarə etmir, amma Ben-in Z-i edir.',
  },
  {
    title: 'Force-push',
    caption:
      'Adi push rədd olunardı: origin-in topic-i yeni tarixçənin hissəsi deyil. -f onu əvəz edir. Ben-in işi indi branch-da artıq olmayan commit-in üstündədir.',
  },
  {
    title: 'Ben pull edir',
    caption:
      'Git üçün origin-in b06beee-si və Ben-in 2baf484-ü əlaqəsiz commit-lərdir, ona görə pull onları merge edir. X-dəki dəyişiklik indi Ben-in tarixçəsində iki dəfədir.',
  },
  {
    title: 'X, iki dəfə',
    caption:
      'Ben-in log-u X-i iki id ilə iki dəfə göstərir. O push etsə, köhnə X topic-ə qayıdır. Yalnız paylaşmadığını rebase et və ya əvvəlcə razılaşın.',
  },
]

export const legend = [
  'bu addımın commit-i və ya ref-i',
  'commit / origin-in nüsxəsi',
  'branch / lokal nüsxə',
  'üstündən yazılıb / eyni dəyişiklik iki dəfə',
  'Ana-nın heç bir branch-ı ona işarə etmir',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Commit-in id-si parent-ini əhatə edir, ona görə commit-i heç vaxt köçürmək olmaz. <Term>Rebase</Term> sənin
          branch-ındakı hər commit-in dəyişikliklərini götürür və onları bir-bir başqa commit-in üstündə{' '}
          <Term>təkrarlayır</Term>. Təkrarlanan hər commit yenidir, yeni id ilə; sonra branch sonuncuya köçürülür. Köhnə
          commit-lərə toxunulmur. Onlar kimdə varsa və ya kim onların üstündə qurubsa, onlarda qalır, git üçün isə bu
          başqa tarixçədir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Yeni id-lər">
            eyni dəyişiklik, eyni mesaj, eyni müəllif, amma yeni parent və committer tarixi, deməli yeni id. Əvvəl və
            sonrakı id-ləri müqayisə et: heç biri qalmır, əgər üstündə təkrarlanacaq bir şey yox deyildisə.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Köhnə commit-lər qalır">
            sənin branch-ından heç nə onlara işarə etmir, amma onlar anbardadır, reflog-da isə{' '}
            <Code>topic@{'{1}'}</Code> və ya <Code>ORIG_HEAD</Code> kimi. Pis rebase belə geri alınır.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Ortaq commit-lər tarixçəni bölür">
            köhnə commit-lər başqasında olandan sonra rebase və force-push onları artıq mövcud olmayan tarixçədə qoyur.
            Onların növbəti pull-u köhnəni və yenini merge edir və hər dəyişiklik iki dəfə görünür.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Özününkünü rebase et">
            heç kimdə olmayan lokal commit-ləri rebase etmək təhlükəsizdir və tarixçəni oxunaqlı saxlayır. Başqalarının
            işlədiyi branch-ı rebase etmək hamının razılığını və <Code>--force-with-lease</Code> tələb edir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Yalnız push etmədiyin və ya heç kimin üstündə qurmadığı commit-ləri rebase et.',
            'Rebase-dən sonra adi push rədd olunur. Bu rədd xəbərdarlıqdır: -f əlavə etməzdən əvvəl düşün.',
            'Ortaq branch-ı force-push etməlisənsə, --force-with-lease işlət və onu işlədən insanlara de.',
            'Pull etdiyin branch rebase olunubsa, köhnəni və yenini merge etmək əvəzinə git pull --rebase işlət (və ya yeni ucun üstünə rebase et).',
            'Rebase-i dərhal git reset --hard ORIG_HEAD ilə, sonra isə köhnə ucu git reflog-da taparaq geri al.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Hər commit üçün bir conflict">
            Merge conflict-i bir dəfə həll edir. Rebase hər commit-i təkrarlayır, ona görə eyni conflict həmin sətirlərə
            toxunan hər commit üçün qayıda bilər. <Code>git rerere</Code> həlləri yadda saxlayır və yenidən tətbiq edir.
          </Trap>
          <Trap title="Pick olunmuş commit-lər atılır">
            Commit-in dəyişikliyi yeni base-də artıq varsa (əvvəl cherry-pick olunubsa), rebase onu atlayır. Adətən bu
            düzdür, amma commit branch-dan sənə deyəcək conflict olmadan yox ola bilər.
          </Trap>
          <Trap title="--onto branch-ın bir hissəsini köçürür">
            <Code>git rebase --onto main old-base topic</Code> yalnız <Code>old-base</Code>-dən sonrakı commit-ləri
            təkrarlayır. topic gətirmək istəmədiyin başqa branch-dan başlanıbsa, bunu işlət.
          </Trap>
          <Trap title="Terminal nə göstərir">
            Təzə müvəqqəti qovluqda real git: origin kimi bare repository və yanında Ben-in clone-u, sabit ad və saatla,
            ona görə id-lər run-lar arasında dəyişmir. <Code>$</Code> ilə başlayan sətirlər əmrlərdir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.sh"
            question="Bu təklifi approve edərdinmi: “topic-i main-in üstünə rebase et və force-push et”? Ben topic-ə W push edib, Ana isə onu fetch etməyib. Sonra origin-in topic-ində nə var?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Ana-nın rebase olunmuş topic-i heç vaxt W-si olmayan öz nüsxəsindən quruldu və -f origin-in branch-ını onunla əvəz etdi. Ben-in W-si origin-dən yox olub. --force-with-lease imtina edərdi, çünki origin-in topic-i Ana-nın sonuncu dəfə gördüyü yerdə deyildi."
          />
          <Quiz
            filename="predict.sh"
            question="main-də yeni commit yoxdur. Rebase-dən sonra topic-in üç id-sindən neçəsi eynidir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Üçü də. topic artıq main-in ucundan başlayır, ona görə təkrarlanacaq heç nə yoxdur və git branch-a toxunmur. Id-lər yalnız commit-lər həqiqətən yenidən yazılanda dəyişir."
          />
          <Quiz
            filename="predict.sh"
            question="fix əvvəl main-ə cherry-pick olunub. Rebase-dən sonra main-in üstündə topic-də hansı commit-lər var?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Yalnız feature. Rebase fix-in dəyişikliyinin artıq main-də olduğunu gördü və onu conflict olmadan, (ipucu söndürüldüyü üçün) mesajsız atladı."
          />
        </div>
      </Section>
    </Article>
  )
}
