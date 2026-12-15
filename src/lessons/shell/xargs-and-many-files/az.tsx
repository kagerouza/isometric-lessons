import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "xargs and many files". Technical terms (argument, stdin, input, output, exec, job, NUL,
 * glob, batch…) and command names stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'İki fayl, birində boşluq',
    caption:
      'Qovluqda iki ad. find onları hər sətirə bir çap edəcək, xargs isə stdin-dəki sətirləri əmr üçün argument-lərə çevirir. Sual onun harada kəsdiyidir.',
  },
  {
    title: 'xargs boşluqlarda bölür',
    caption:
      'Default olaraq xargs input-u yalnız yeni sətirlərdə yox, istənilən boşluqda bölür. "./my notes.txt" iki argument kimi gəlir, ona görə əmr ./my və notes.txt axtarardı.',
  },
  {
    title: '-print0 və -0',
    caption:
      'find -print0 hər adı NUL baytı ilə bitirir, fayl adında ola bilməyən yeganə simvolla, xargs -0 isə yalnız orada bölür. Hər ad bütöv gəlir.',
  },
  {
    title: 'Dırnaq onu dayandırır',
    caption:
      '-0 olmadan xargs dırnaqları da quoting kimi qəbul edir. Apostroflu ad heç vaxt bağlanmayan dırnaq açır, ona görə xargs bütün input-u rədd edir və heç nə işlətmir.',
  },
  {
    title: 'Bir dəfəyə bir job',
    caption:
      '-n1 əmri hər argument üçün bir dəfə işlədir. -P olmadan xargs növbətini başlatmazdan əvvəl hər işləməni gözləyir, ona görə output input-un sırası ilə gəlir: 6, 2, 4.',
  },
  {
    title: '-P job-ları paralel işlədir',
    caption:
      '-P3 eyni anda üçə qədər başladır. Hər biri bitəndə çap edir, ona görə ən qısa sleep birinci çap edir. Daha sürətlidir, amma output sırası input-un yox, bitmənin sırasıdır.',
  },
  {
    title: 'Argument list too long',
    caption:
      'Yarım milyon rəqəmi bir proqrama argument kimi vermək kernel-in bir exec üçün qəbul etdiyindən çoxdur (ARG_MAX, burada təxminən 2 MB). Proqram heç başlamır.',
  },
  {
    title: 'xargs onu batch-lərə bölür',
    caption:
      'xargs-dan keçəndə eyni rəqəmlər sığan əmr sətirlərinə kəsilir. echo burada 26 dəfə işləyir, hər dəfə siyahının bir hissəsi ilə. xargs-ın digər işi budur.',
  },
]

export const legend = ['diqqətdəki qayda və ya element', 'sakit duran input', 'bütöv gəldi, bitdi', 'bölünüb, rədd olunub, çox uzundur', 'heç işləməyib']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Code>xargs</Code> stdin-dəki mətni oxuyur, onu <Term>argument</Term>-lərə kəsir və əmri onlarla lazım olan
          qədər işlədir. İki şey səhv gedir: harada kəsdiyi (default olaraq istənilən boşluqda, dırnaqları və
          backslash-ları da quoting kimi qəbul edir) və bir <Code>exec</Code>-ə neçə argument sığdığı (kernel-in{' '}
          <Term>ARG_MAX</Term>-ı). Fayl adlarında boşluq, dırnaq və hətta yeni sətir ola bilər, ona görə hər sətirə bir
          ad yazılmış mətn onlar üçün təhlükəsiz format deyil.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Default olaraq boşluqla ayrılır">
            boşluqlu ad iki argument olur; apostroflu ad isə xargs-ı "unmatched single quote" ilə dayandırır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="NUL təhlükəsiz ayırıcıdır">
            <Code>find … -print0 | xargs -0</Code> heç bir fayl adında ola bilməyən sıfır baytı işlədir.{' '}
            <Code>sort -z</Code>, <Code>grep -z</Code> və <Code>git ls-files -z</Code> da onu başa düşür.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="-n və -P">
            <Code>-n1</Code> hər əmrə bir argument verir; <Code>-P N</Code> eyni anda N əmr işlədir və onların output-u
            bitmə sırası ilə gəlir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Sığan batch-lər">
            ARG_MAX-dan böyüyən glob və ya <Code>$(…)</Code> "Argument list too long" ilə fail olur. xargs (və ya{' '}
            <Code>find -exec … +</Code>) siyahını sığan əmr sətirlərinə bölür.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Fayl adlarını -print0 | xargs -0 ilə ötür, ya da xargs-ı burax və find -exec cmd {} + işlət.',
            '-r (GNU) əlavə et ki, boş input heç nə işlətməsin; onsuz xargs əmri argument-siz bir dəfə işlədir.',
            '-P ilə hər job-un output-unu öz faylına yaz və ya sətirlərinə prefiks əlavə et; heç vaxt sıraya güvənmə.',
            'Əmr "Argument list too long" ilə fail olanda limitləri qaldırmaq yerinə siyahını xargs və ya find -exec … + ilə ötür.',
            'Bir neçə fayl üçün bash-də glob-a üstünlük ver (for f in *.log): o adları heç vaxt bölmür.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Bölünmüş adla rm">
            <Code>draft v2.tmp</Code> üzərində <Code>find … | xargs rm</Code>, əgər varsa, <Code>draft</Code> adlı
            faylı silir. Bölünmə sadəcə fail olmur; səhv fayla da dəyə bilər. Problem{' '}
            <LessonLink course="shell" slug="quoting-and-expansion">quoting və expansion</LessonLink>-dakı ilə eynidir.
          </Trap>
          <Trap title="GNU və BSD fərqlidir">
            macOS BSD xargs ilə gəlir: boş input-da əmri işlətmir (<Code>-r</Code> lazım deyil) və limitləri başqadır.
            Mac-da test olunmuş script Linux CI runner-də fərqli davrana bilər.
          </Trap>
          <Trap title="-P və ortaq fayllar">
            Eyni fayla və ya eyni database sətrinə yazan paralel job-lar qarışa və ya race yarada bilər. Yazan hər hansı
            şeyi paralelləşdirməzdən əvvəl{' '}
            <LessonLink course="conc" slug="check-then-act">concurrency kursuna</LessonLink> bax.
          </Trap>
          <Trap title="Terminal nə göstərir">
            Script real Linux-da (GitHub Actions-da Ubuntu) təzə, boş qovluqda bash və GNU xargs ilə işləyir. -P3 sırası
            bir-birindən 0.2 s fərqli sleep-lərə uyğundur. Batch sayı həmin maşının limitlərindən asılıdır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.sh"
            question="Bu təmizliyi approve edərdinmi? Qovluqda nə qalır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. xargs ./draft v2.tmp-ni ./draft və v2.tmp-yə böldü: rm -f əlaqəsiz draft faylını sildi və v2.tmp-ni səssizcə keçdi, ona görə temp fayl sağ qaldı. find . -name '*.tmp' -delete və ya -print0 | xargs -0 rm -f işlət."
          />
          <Quiz
            filename="predict.sh"
            question="-n2 hər əmri iki argument ilə məhdudlaşdırır. echo nə çap edir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="xargs echo-nu üç dəfə işlədir: a b ilə, c d ilə və qalan bir argument, e ilə."
          />
          <Quiz
            filename="predict.sh"
            question="Hər iki dəfə input boşdur. GNU xargs nəyi işlədir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="GNU xargs input olmasa da əmri bir dəfə işlədir, ona görə echo run çap edir. -r (--no-run-if-empty) onu keçir. echo-nun yerində rm və ya deploy əmri olanda həmin bir boş işləmə önəmli ola bilər."
          />
        </div>
      </Section>
    </Article>
  )
}
