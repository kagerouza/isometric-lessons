import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Streams and redirection". Technical terms (stream, stdout, stderr, stdin, file descriptor,
 * pipe, redirection, terminal, buffer, log…) and command names stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Bir yox, iki stream',
    caption:
      'Hər process nömrələnmiş file descriptor-larla başlayır: 0 stdin, 1 stdout, 2 stderr-dir. speak out-u 1-ə, err-i 2-yə yazır. Hər ikisi terminala işarə edir, ona görə bir stream kimi görünürlər.',
  },
  {
    title: '> yalnız stdout-u köçürür',
    caption:
      '> out.txt speak başlamazdan əvvəl fd 1-i fayla yönəldir. stderr hələ terminala işarə edir, ona görə err ekranda görünür və fayla yalnız out gedir.',
  },
  {
    title: '2> stderr-i köçürür',
    caption: '2> err.txt eyni şeyi fd 2 üçün edir. İndi out ekrana çatır, err isə fayla gedir.',
  },
  {
    title: '> file 2>&1: hər ikisi faylda',
    caption:
      'Yönləndirmələr soldan sağa tətbiq olunur. Əvvəlcə fd 1 all.txt-ə gedir. Sonra 2>&1 fd 1-in məhz indi işarə etdiyi yeri, faylı, fd 2-yə köçürür. Hər iki sətir all.txt-ə düşür.',
  },
  {
    title: '2>&1 > file: tələ',
    caption:
      'Sıranı dəyiş və 2>&1 birinci işləyir, fd 1 hələ terminala işarə edərkən. fd 2 terminalı alır, sonra fd 1 fayla keçir. err heç vaxt only.txt-ə çatmır.',
  },
  {
    title: 'Pipe fd 1-i daşıyır',
    caption:
      'cmd | next speak-in fd 1-ini wc-nin stdin-inə bağlayır. fd 2 hələ terminala gedir, ona görə err çap olunur və wc bir sətir sayır. Error mesajları pipe-ları qəsdən keçmir.',
  },
  {
    title: 'Pipe-dan əvvəl 2>&1',
    caption:
      'Əvvəlcə pipe qurulur, sonra 2>&1 onu fd 2-yə köçürür. Hər iki sətir pipe-a gedir və wc 2 sayır. Əmrin error-larını da grep etmək və ya log-lamaq üçün bunu işlət.',
  },
  {
    title: 'stderr-i atmaq',
    caption:
      '2>/dev/null fd 2-ni hər şeyi atan fayla yönəldir. Yalnız out görünür. Səs-küy üçün rahat, real error-lar üçün təhlükəlidir: fail hələ də oradadır, sadəcə səssizdir.',
  },
]

export const legend = ['diqqətdəki yönləndirmə', 'sakit duran stream', 'istədiyin yerə düşüb', 'başqa yerə düşüb', 'atılıb']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Process “ekrana” yazmır. O, nömrələnmiş <Term>file descriptor</Term>-lara yazır: 1 <Term>stdout</Term>, 2{' '}
          <Term>stderr</Term>, 0 <Term>stdin</Term>-dir. Hər biri haraya isə işarə edir: terminala, fayla, pipe-a.
          Yönləndirmələr onların işarə etdiyi yeri əmr başlamazdan əvvəl, bir-bir, soldan sağa dəyişir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="> və 2>">
            <Code>&gt; f</Code> fd 1-i fayla yönəldir (əvvəlcə onu boşaldaraq), <Code>2&gt; f</Code> fd 2-ni,{' '}
            <Code>&gt;&gt; f</Code> isə boşaltmaq əvəzinə sona əlavə edir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="2>&1 köçürür, bağlamır">
            o, fd 2-ni fd 1-in <em>həmin anda</em> işarə etdiyi yerə yönəldir. fd 1-in sonrakı köçmələri fd 2-ni özü ilə
            aparmır. Ona görə <Code>&gt; f 2&gt;&amp;1</Code> hər ikisini fayla göndərir, <Code>2&gt;&amp;1 &gt; f</Code>{' '}
            isə yox.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Pipe yalnız fd 1-dir">
            <Code>a | b</Code> a-nın stdout-unu b-nin stdin-inə bağlayır. Pipe-dan əvvəl <Code>2&gt;&amp;1</Code> əlavə
            etməsən, a-nın error-ları yenə terminala gedir.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="/dev/null">
            hər şeyi atan fayl. Səs-küy üçün faydalı, error-lar üçün risklidir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Hər şeyi tutmaq üçün > file 2>&1 yaz (bash-də &> file da olar). Əvvəlcə faylı, sonra 2>&1 qoy.',
            'Öz error-larını stderr-ə yaz (echo "msg" >&2) ki, kimsə output-unu pipe və ya yönləndirəndə görünən qalsınlar.',
            'Eyni əmrdə oxuduğun fayla yönləndirmə etmə: sort f > f sort oxumazdan əvvəl f-i boşaldır. Yeni fayla yaz və onu köçür.',
            'Sona əlavə etdiyin log-lar üçün >> işlət; > faylı hər dəfə boşaldır.',
            '2>/dev/null əlavə etməzdən əvvəl hansı error-ları gizlətdiyini soruş. Halı idarə etməyə üstünlük ver (test -f, comment ilə || true).',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Pipe-da output sırası dəyişir">
            Bir çox proqram stdout terminal olmayanda onu buffer-də saxlayır, stderr-i isə dərhal yazır. Fayla və ya{' '}
            <Code>tee</Code>-yə pipe olunanda error sətirləri daha əvvəl çap olunmuş output-dan qabaq görünə bilər.
            Python-un <Code>-u</Code>-su və <Code>stdbuf -oL</Code> buffer-i söndürür.
          </Trap>
          <Trap title="sudo və yönləndirmə">
            <Code>sudo echo x &gt; /etc/file</Code> fail olur: yönləndirməni sudo işləməzdən əvvəl sənin shell-in, sənin
            adından edir. <Code>echo x | sudo tee /etc/file</Code> işlət.
          </Trap>
          <Trap title="set -o noclobber">
            <Code>noclobber</Code> açıq olanda <Code>&gt;</Code> mövcud faylın üzərinə yazmağı rədd edir,{' '}
            <Code>&gt;|</Code> isə məcbur edir. Bu, interaktiv shell-ləri faylı boşaldan yazı səhvindən qoruyur.
          </Trap>
          <Trap title="Terminal nə göstərir">
            Hər script real Linux-da (GitHub Actions-da Ubuntu) təzə, boş qovluqda bash ilə işləyir. Onun öz stdout və
            stderr-i interaktiv shell-də olduğu kimi, yazıldığı sırayla eyni terminala gedir. <Code>paste -sd' '</Code>{' '}
            faylın sətirlərini boşluqla birləşdirir ki, bir sətir bütün faylı göstərsin.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.sh"
            question="Bu backup job-u approve edərdinmi? Məqsəd hər mesajı backup.log-da saxlamaqdır."
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. 2>&1 birinci işlədi, stdout hələ terminala işarə edərkən, ona görə stderr terminala getdi. Sonra stdout fayla keçdi. Vacib olan yeganə sətir, disk full, log-da yoxdur. > backup.log 2>&1 yaz."
          />
          <Quiz
            filename="predict.sh"
            question="Sonda list.txt-də neçə sətir var?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Shell sort başlamazdan əvvəl list.txt-i yazmaq üçün açır və bu, onu boşaldır. Sonra sort boş faylı oxuyur. list.sorted-ə yaz və mv ilə üzərinə köçür, və ya əvvəlcə hər şeyi oxuyan sort -o list.txt list.txt işlət."
          />
          <Quiz
            filename="predict.sh"
            question="Eyni fayla üç yazma. İçində nə var?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Hər > yazmazdan əvvəl faylı boşaldır, ona görə b a-nı əvəz etdi. >> sona əlavə edir, ona görə c b-dən sonra gəlir."
          />
        </div>
      </Section>
    </Article>
  )
}
