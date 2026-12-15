import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Quoting and expansion". Technical terms (shell, bash, word splitting, glob, argv, quoting,
 * expansion, script, deploy…) and command names stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Qovluqda üç ad',
    caption:
      'touch üç fayl yaradır. Birinin adında boşluq var. Onun ətrafındakı dırnaqlar touch üçün yox, bash üçündür: my file.txt-i bir söz kimi bir yerdə saxlayır.',
  },
  {
    title: 'Dırnaqsız: sözlərə bölünür',
    caption:
      'bash $f-i dəyəri ilə əvəz edir, sonra nəticəni boşluq, tab və ya yeni sətir olan hər yerdən bölür. args iki söz alır: my və file.txt.',
  },
  {
    title: 'Dırnaqlı: bir söz',
    caption:
      'Qoşa dırnaq içində dəyər yenə əvəz olunur, amma heç vaxt bölünmür. args dəqiq bir söz alır, boşluq da daxil. Demək olar ki, həmişə istədiyin budur.',
  },
  {
    title: 'ls iki fayl axtarır',
    caption:
      'Real əmr də eyni iki sözü alır. ls my adlı və file.txt adlı fayl axtarır, heç birini tapmır və iki dəfə fail olur. Halbuki fayl elə oradaydı.',
  },
  {
    title: 'Dırnağa al, tapılsın',
    caption: 'Dırnaqla ls bir ad alır və faylı tapır. Bölünməsini istəmədiyin hər dəyişəni dırnağa al.',
  },
  {
    title: 'Dəyişəndəki glob açılır',
    caption:
      '*.log-u dəyişəndə saxlamaq onu adi mətnə çevirmir. Dırnaqsız dəyər globbing-dən keçir və qovluqdakı uyğun gələn bütün fayl adlarına çevrilir.',
  },
  {
    title: 'Qoşa və tək dırnaq',
    caption:
      'Qoşa dırnaqda $pat *.log olur və bir söz qalır, globbing yoxdur. Tək dırnaqda heç nə əvəz olunmur: args dörd simvolu, $pat-i alır.',
  },
  {
    title: 'Boş dəyişən',
    caption:
      'DIR boşdur: ola bilsin yazı səhvidir, ya da heç vaxt təyin olunmayıb. $DIR/ sadəcə / olur. Əmr indi rm -rf / kimi oxunur, bütün maşının root-u.',
  },
  {
    title: 'Dırnaq burada xilas etmir',
    caption:
      'Quoting sözləri bir yerdə saxlayır, amma boş string üstəgəl / yenə /-dir. Dırnaqlı versiya da eyni üç sözü alır. Dəyəri dırnağa almaq yox, yoxlamaq lazımdır.',
  },
  {
    title: 'Guard sətri dayandırır',
    caption:
      '${DIR:?msg} DIR boş və ya təyin olunmamışsa dayanır: bash mesajı çap edir və əmr heç vaxt işləmir. Burada ( ) içində işləyir ki, script davam edib exit 1 göstərsin.',
  },
  {
    title: 'Dəyər olanda keçir',
    caption:
      'DIR dəyər alan kimi guard kənara çəkilir və əmr bir söz, build/ alır. Dəyişəni dırnağa al, silən və ya üzərinə yazan hər şeyi guard ilə qoru.',
  },
]

export const legend = ['diqqətdəki sətir', 'sakit duran dəyişən və ya fayl', 'istədiyin kimi bir söz', 'bölünmüş, glob olunmuş və ya təhlükəli', 'hərfi saxlanılıb']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Əmr heç vaxt sənin yazdığın sətri görmür. Bash onu əvvəlcə oxuyur və yenidən yazır: <Code>$dəyişən</Code>-ləri
          əvəz edir, sonra nəticəni sözlərə kəsir (<Term>word splitting</Term>), sonra <Code>*.log</Code> kimi
          pattern-ləri uyğun fayl adlarına çevirir (<Term>globbing</Term>). Əmrə yalnız çıxan sözlər, onun{' '}
          <Term>argv</Term>-si çatır. Dırnaqlar bash-ə bu addımlardan hansını buraxmağı deyən təlimatlardır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Dırnaqsız: bölünür və glob olunur">
            <Code>$f</Code> əvəz olunur, boşluq, tab və yeni sətirlərə görə bölünür, pattern-ə oxşayan hər hissə glob
            olunur. Boşluqlu fayl adı iki argument olur.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Qoşa dırnaq: bir söz">
            <Code>"$f"</Code> əvəz olunur, amma heç vaxt bölünmür və glob olunmur. Dəyişən işlədəndə demək olar ki, hər
            dəfə istədiyin budur.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Tək dırnaq: heç nə baş vermir">
            <Code>'$f'</Code> iki simvoldur: <Code>$f</Code>. Tək dırnaq içində heç nə xüsusi deyil.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Sildiyini guard ilə qoru">
            quoting sözləri bir yerdə saxlayır, amma boş dəyəri təhlükəsiz edə bilmir. <Code>{'${DIR:?msg}'}</Code>{' '}
            <Code>DIR</Code> boş və ya təyin olunmamış olanda əmri dayandırır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Hər dəyişənin və command substitution-ın ətrafına qoşa dırnaq qoy: "$f", "$(pwd)", "$@". Yalnız bölünmə istəyəndə dırnağı burax və bunu comment-də yaz.',
            'Fayllar üzərində glob ilə dövr et (for f in *), heç vaxt $(ls) üzərində yox: ls output-u da hər mətn kimi boşluqlara görə bölünür.',
            'Sildiyin, köçürdüyün və ya üzərinə yazdığın hər path-ı guard ilə qoru: rm -rf "${DIR:?}/build". set -u da kömək edir, amma yalnız təyin olunmamış dəyişənlər üçün, boşlar üçün yox.',
            'Uyğunluq tapmayan glob hərfi pattern kimi qalır (*.csv). Faylın olduğunu yoxla və ya shopt -s nullglob işlət ki, yox olsun.',
            'Argument-ləri "$@" ilə ötür (hər biri bütöv qalır), $* və ya dırnaqsız $@ ilə yox.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Real həyatda rm -rf /">
            Bu səhv maşınları silib: bir install script-i boş <Code>STEAMROOT</Code> ilə{' '}
            <Code>rm -rf "$STEAMROOT/"*</Code> işlətdi və istifadəçinin silə bildiyi hər faylı sildi. Müasir{' '}
            <Code>rm</Code> <Code>--no-preserve-root</Code> olmadan çılpaq <Code>/</Code>-i rədd edir, amma{' '}
            <Code>/*</Code> və <Code>$HOME/$EMPTY</Code> belə qorunmur.
          </Trap>
          <Trap title="set -u kifayət deyil">
            <Code>set -u</Code> <em>təyin olunmamış</em> dəyişən işlədən script-i dayandırır. <Code>DIR=</Code> təyin
            olunub, sadəcə boşdur, ona görə <Code>set -u</Code> onu buraxır. <Code>{'${DIR:?}'}</Code> hər ikisini tutur.
          </Trap>
          <Trap title="Harada bölünəcəyini IFS həll edir">
            Bölünmə <Code>IFS</Code>-dəki simvollara görə olur: default olaraq boşluq, tab və yeni sətir. Vergülə görə
            bölmək üçün <Code>IFS</Code>-i dəyişən script-lər ondan sonrakı hər dırnaqsız dəyişənin bölünməsini də
            dəyişir.
          </Trap>
          <Trap title="Terminal nə göstərir">
            Hər script real Linux-da (GitHub Actions-da Ubuntu) təzə, boş qovluqda bash ilə işləyir. <Code>args</Code>{' '}
            istənilən əmrin yerini tutur: aldığı hər sözü mötərizədə çap edir, ona görə heç nə silinmir. Error-lar
            script-i <Code>script.sh</Code> kimi göstərir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.sh"
            question="Bu deploy addımını approve edərdinmi? Build maşınında deploy.env yoxdur. rm nə alır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation={
              'Xeyr. deploy.env olmayanda hər iki dəyişən boşdur, ona görə "$APP_ROOT/$BUILD" sadəcə /-dir. Dırnaqlar onu bir söz saxlayır, bu isə kömək etmir. Əvəzinə tez fail ol: "${APP_ROOT:?}/${BUILD:?}" və source error-unu 2>/dev/null ilə gizlətmə.'
            }
          />
          <Quiz
            filename="predict.sh"
            question="Bir fayl, iki dövr. Hər dövr nə çap edir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="$(ls) dırnaqsız mətndir, ona görə boşluqdan bölünür: iki söz. * glob-u isə fayl adlarını bash-ə birbaşa verir və onlar heç vaxt bölünmür. ls üzərində yox, glob üzərində dövr et."
          />
          <Quiz
            filename="predict.sh"
            question="Qovluq boşdur. count hər dəfə neçə söz alır?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Heç nəyə uyğun gəlməyən glob hərfi pattern kimi qalır, ona görə count *.csv alır. nullglob açıq olanda uyğunluğu olmayan pattern əvəzinə yox olur. Əks halda *.csv üzərində dövr olmayan faylla bir dəfə işləyərdi."
          />
        </div>
      </Section>
    </Article>
  )
}
