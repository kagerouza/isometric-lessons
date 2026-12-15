import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Symlinks and hard links". Technical terms (inode, hard link, symlink, deploy, release, path,
 * rename, rollback…) and command names stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Hard link ikinci addır',
    caption:
      'Faylın data-sı inode-da yaşayır; qovluq yalnız adları inode-lara bağlayır. ln eyni inode üçün ikinci ad əlavə edir. app.txt və hard.txt bərabərdir: heç biri orijinal deyil.',
  },
  {
    title: 'Symlink path saxlayan fayldır',
    caption:
      'ln -s məzmunu app.txt mətni olan yeni, kiçik fayl yaradır. Onun öz inode-u var. Onu açanda kernel həmin path-ın ardınca gedir.',
  },
  {
    title: 'readlink və adların sayı',
    caption:
      'readlink symlink-in saxladığı path-ı çap edir. stat inode-un 2 adı olduğunu göstərir: link count. Symlink sayılmır, o bu inode üçün ad deyil.',
  },
  {
    title: 'Bir ad vasitəsilə yaz',
    caption: 'app.txt vasitəsilə v2 yazmaq inode-u dəyişir. Digər iki ad da bunu görür: hard.txt eyni inode-dur, soft.txt isə ona path ilə aparır.',
  },
  {
    title: 'rm faylı yox, adı silir',
    caption:
      'rm app.txt adını silir. İnode-un hələ bir adı var, hard.txt, ona görə data-sı qalır. Disk yalnız son ad və son açıq handle gedəndə azad olur.',
  },
  {
    title: 'Symlink indi boşda qalıb',
    caption:
      'soft.txt hələ də app.txt path-ını saxlayır, amma artıq heç nəyin belə adı yoxdur. cat path-ın ardınca gedir və heç nə tapmır. Link var, hədəfi yoxdur.',
  },
  {
    title: 'Release-lər və current link-i',
    caption:
      'Geniş yayılmış deploy quruluşu: hər release öz qovluğunda, server isə current adlı symlink-dən işləyir. Release-i dəyişmək current-i başqa yerə yönəltmək deməkdir.',
  },
  {
    title: 'ln -sf köhnə release-in içinə girir',
    caption:
      '-n olmadan ln current-ə onun göstərdiyi qovluq kimi baxır və yeni link-i onun içində yaradır: releases/1/2. current hələ də release 1-i göstərir. Deploy səssizcə heç nə etmədi.',
  },
  {
    title: 'ln -sfn link-i əvəz edir',
    caption:
      '-n ln-ə current-ə link-in özü kimi baxmağı deyir, ona görə o əvəz olunur və v2 verilir. Bu köhnə link-i silib yenisini yaratmaqla işləyir: bir anlıq current yoxdur.',
  },
  {
    title: 'Atomic: üstünə rename et',
    caption:
      'Yeni link-i müvəqqəti adla yarat, sonra mv -T onu current-in üstünə rename edir. Rename bir atomic addımdır, ona görə hər request ya köhnə, ya yeni release-i görür. Burada bu rollback-dir.',
  },
]

export const legend = ['diqqətdəki ad və ya inode', 'sakit duran ad və ya inode', 'istədiyin kimi oxundu, düzəliş', 'boşda qalıb və ya səhv yerdədir', 'yoxdur']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Fayl <Term>inode</Term>-dur: data-sı, ölçüsü, owner-i və mode-u, amma adı yoxdur. Qovluq adları inode-lara
          bağlayan siyahıdır. <Term>Hard link</Term> həmin siyahıda eyni inode üçün daha bir yazıdır.{' '}
          <Term>Symlink</Term> isə məzmunu path olan ayrıca kiçik fayldır, onu açanda kernel həmin path-ın ardınca gedir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Hard link: başqa ad">
            hər ad bərabərdir, heç biri orijinal deyil. Data son ad silinənə və heç bir process onu açıq saxlamayana
            qədər qalır. Hard link-lər fayl sistemləri arasında keçə və qovluqları göstərə bilməz.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Symlink: path">
            istənilən yeri göstərə bilər: qovluqları, başqa diskləri və ya heç nəyi. Nisbi path link-in yaradıldığı
            yerdən yox, link-in olduğu qovluqdan həll olunur.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Boşda qalan link">
            hədəf silinsə və ya adı dəyişsə, symlink yenə var, amma onun vasitəsilə hər açma No such file or directory
            ilə fail olur.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Atomic dəyişmək">
            rename adı bir addımda əvəz edir. Yeni symlink-i müvəqqəti adla yarat və <Code>mv -T</Code> ilə köhnəsinin
            üstünə köçür.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Qovluğu göstərən symlink-i dəyişmək üçün heç vaxt ln -sf yox, ln -sfn işlət: -n olmadan yeni link köhnə qovluğun içinə düşür.',
            'Canlı trafikin heç vaxt boşluq görməməli olduğu dəyişiklik üçün ln -s new tmp && mv -T tmp current işlət.',
            'Symlink-lərə mütləq hədəflər ver, ya da link-in öz qovluğundan yazılmış nisbi path (ln -s ../app.log logs/latest).',
            'İki adın eyni fayl olub-olmadığını yoxlamaq üçün məzmunu yox, inode-ları müqayisə et (stat -c %i, ls -i).',
            'Unutma ki, editor-lar və sed -i adətən yeni fayl yazıb rename edir: köhnə fayla olan hard link-lər köhnə məzmunu saxlayır.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Silmək hələ açıq olan faylı azad etmir">
            rm yalnız adı silir. İşləyən process-in hələ yazdığı log o, faylı bağlayana qədər yerini saxlayır; disk
            dərsi bunu göstərir.
          </Trap>
          <Trap title="cp və tar link-lərin ardınca gedə bilər">
            <Code>cp -r</Code> symlink-i link kimi köçürür, amma <Code>cp -L</Code> və bəzi arxiv alətləri əvəzinə
            hədəfi köçürür, ona görə backup bütöv qovluqları iki dəfə saxlaya və ya onları buraxa bilər.
          </Trap>
          <Trap title="Windows və Git Bash">
            Windows developer mode və <Code>MSYS=winsymlinks:nativestrict</Code> təyin olunmasa, Git Bash-in{' '}
            <Code>ln -s</Code>-i surət yaradır, ona görə hədəfi dəyişmək “link”-də görünmür. Git də default olaraq
            Windows-da symlink-ləri adi mətn faylı kimi checkout edir.
          </Trap>
          <Trap title="Terminal nə göstərir">
            Hər script real Linux-da (GitHub Actions-da Ubuntu) təzə, boş qovluqda bash ilə işləyir. İnode nömrələri hər
            dəfə dəyişir, ona görə nümunə yalnız iki adın bir inode-u bölüşüb-bölüşmədiyini çap edir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.sh"
            question="Bu deploy addımını approve edərdinmi? Sonra current hansı release-i verir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. current qovluğu göstərir, ona görə ln -sf onun içində releases/41/42 yaradır və current hələ v41 verir. ln -sfn, daha yaxşısı isə ln -s releases/42 current.tmp && mv -T current.tmp current işlət."
          />
          <Quiz
            filename="predict.sh"
            question="backup conf-a hard link-dir. sed -i-dən sonra iki ad nə saxlayır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="sed -i redaktə olunmuş mətni yeni fayla yazır və onu conf adına rename edir, ona görə conf indi yeni inode-dur. backup hələ köhnə inode-u, köhnə məzmunla göstərir. Hard link yalnız yerində edilən dəyişiklikləri bölüşür."
          />
          <Quiz
            filename="predict.sh"
            question="Link app.log-un olduğu qovluqdan yaradılıb. cat nə çap edir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Nisbi symlink hədəfi link-in öz qovluğundan həll olunur. logs/latest logs/app.log-u göstərir, o isə yoxdur. ln -s ../app.log logs/latest və ya mütləq path yaz."
          />
        </div>
      </Section>
    </Article>
  )
}
