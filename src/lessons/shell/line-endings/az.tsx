import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Line endings and encodings". Technical terms (line ending, carriage return, BOM, script,
 * interpreter, kernel, encoding, container…) and command names stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Hər sətir \\r\\n ilə bitir',
    caption:
      'Windows sətirləri iki baytla bitirir, \\r\\n. Linux isə yalnız \\n ilə. Windows-da saxlanmış bu script-in hər sətrinin sonunda artıq \\r var. file bunu görür.',
  },
  {
    title: '\\r dəyərin bir hissəsi olur',
    caption:
      'bash sətirləri yalnız \\n-ə görə bölür, ona görə \\r hər sətrin sonunda qalır. name dörd simvol alır: web üstəgəl \\r. "web" ilə müqayisələr indi səssizcə fail olur.',
  },
  {
    title: 'ls\\r adlı əmr',
    caption:
      'Son sətirdə \\r əmrin adına yapışıb. bash ls\\r adlı proqram axtarır və tapmır. Gizli baytı görə biləsən deyə adı $\'ls\\r\' kimi göstərir.',
  },
  {
    title: 'bad interpreter',
    caption:
      'Birbaşa işə salınanda kernel interpreter-i tapmaq üçün #! sətrini oxuyur: /bin/bash\\r. Belə proqram yoxdur. Error \\r-i ^M kimi çap edir, onu gözdən qaçırmaq asandır.',
  },
  {
    title: 'Baytı görünən et',
    caption: 'cat -A hər görünməz simvolu çap edir: \\r üçün ^M, sətir sonu üçün $. Script qəribə şəkildə fail olanda əvvəlcə onun baytlarına bax.',
  },
  {
    title: '\\r-i sil, işləsin',
    caption:
      'tr -d \'\\r\' hər carriage return-u silir. İndi name üç simvoldur, ls də ls-dir. dos2unix və ya sed -i \'s/\\r$//\' eyni işi görür; dos2unix çox vaxt quraşdırılmır.',
  },
  {
    title: '#!-dən əvvəl üç bayt',
    caption:
      'Bəzi editor-lar UTF-8-i lap əvvəldə byte order mark ilə, EF BB BF ilə saxlayır. Onu görmürsən, amma indi fayl #! ilə yox, bu üç baytla başlayır.',
  },
  {
    title: '#! yoxdur, bash təxmin edir',
    caption:
      'Kernel #! tapmır və onu işə salmaqdan imtina edir. bash onu shell script kimi oxumağa keçir və 1-ci sətir indi BOM + #!/bin/bash adlı əmrdir. systemd və ya Docker isə birbaşa fail olardı.',
  },
  {
    title: 'BOM-u gör',
    caption:
      'od üç baytı göstərir, file isə UTF-8 (with BOM) deyir. Script-ləri BOM-suz UTF-8 və LF sətir sonları ilə saxla, .gitattributes da bunu məcbur etsin.',
  },
]

export const legend = ['diqqətdəki sətir və ya bayt', 'sakit duran baytlar və ya mətn', 'istədiyin kimi oxundu, düzəliş', 'gizli \\r və ya BOM, error', 'işlədilmir']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Mətn faylı sadəcə baytlardır. Linux hər sətri bir baytla bitirir, <Code>\n</Code> (LF). Windows isə ikisi ilə,{' '}
          <Code>\r\n</Code> (CRLF). bash sətirləri yalnız <Code>\n</Code>-ə görə bölür, ona görə Windows sətir sonları ilə
          saxlanmış script-in hər sətrinin sonuna artıq <Term>carriage return</Term> yapışır və orada nə varsa onun
          hissəsi olur: dəyər, əmr adı, interpreter path-ı. <Term>BOM</Term> da faylın əvvəlinə eyni şeyi edir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Sətrin sonunda \r">
            <Code>name=web\r</Code> dörd simvol saxlayır; <Code>ls\r</Code> mövcud olmayan əmrdir;{' '}
            <Code>#!/bin/bash\r</Code> mövcud olmayan interpreter-dir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="#!-dən əvvəl BOM">
            <Code>EF BB BF</Code> baytları birinci gəlir, ona görə kernel artıq <Code>#!</Code> görmür və faylı script
            kimi işə salmır.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Baytları görünən et">
            <Code>cat -A</Code> <Code>^M</Code> və <Code>$</Code> göstərir, <Code>od -c</Code> <Code>\r</Code> göstərir,{' '}
            <Code>file</Code> isə CRLF və ya BOM-u açıq deyir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Mənbədə düzəlt">
            bir dəfə <Code>tr -d '\r'</Code> və ya <Code>sed -i 's/\r$//'</Code> ilə çevir, sonra{' '}
            <Code>.gitattributes</Code> ilə geri qayıtmasının qarşısını al.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            '*.sh text eol=lf yazılmış .gitattributes commit et (Dockerfile-lar və Linux-un oxuduğu digər fayllar üçün də), ki Windows checkout-ları da script-lərə LF sonları versin.',
            'Script $\'\\r\': command not found, ^M ilə bad interpreter və ya bir simvol uzun dəyərlə fail olanda hər şeydən əvvəl sətir sonlarını yoxla.',
            'Script-ləri BOM-suz UTF-8 kimi saxla. Editor-unu .sh faylları üçün LF-ə qur.',
            'Baytlara baxmaq üçün file, cat -A və ya od -c işlət; editor məhz vacib olan simvolları gizlədəcək.',
            'Review-da faylın hər sətri dəyişib, amma heç nə fərqli görünmürsə, demək olar ki, həmişə səbəb sətir sonlarıdır.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Windows-da core.autocrlf">
            <Code>core.autocrlf=true</Code> ilə git Windows-da faylları checkout edəndə LF-i CRLF-ə çevirir. Oradan Docker
            image-ə və ya server-ə köçürülən shell script <Code>.gitattributes</Code> <Code>eol=lf</Code> demirsə{' '}
            <Code>\r</Code>-i özü ilə aparır.
          </Trap>
          <Trap title="exec format error">
            Entrypoint script-i CRLF sonlu və ya BOM-lu olan container <Code>exec format error</Code> və ya{' '}
            <Code>no such file or directory</Code> ilə fail olur və adamları itmiş fayl axtarmağa göndərir. Fayl oradadır;
            onun birinci sətri səhvdir.
          </Trap>
          <Trap title="Windows və Git Bash">
            Git Bash <Code>\r\n</Code> script-lərini səssizcə qəbul edir, ona görə script Windows maşınında bütün
            test-lərdən keçib Linux-da ilk dəfə işləyəndə sına bilər.
          </Trap>
          <Trap title="Terminal nə göstərir">
            Hər script real Linux-da (GitHub Actions-da Ubuntu) təzə, boş qovluqda bash ilə işləyir. Error-lar script-i{' '}
            <Code>script.sh</Code> kimi göstərir. bom.sh error sətri həqiqətən görünməz BOM ilə başlayır, bash onu necə
            çap edibsə elə.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.sh"
            question="Bu script-i Linux container üçün approve edərdinmi? İşləyəndə nə baş verir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Faylın CRLF sonları var, ona görə kernel /bin/sh\r adlı interpreter axtarır. Onu LF-ə çevir və .gitattributes-a *.sh text eol=lf əlavə et ki, geri qayıtmasın."
          />
          <Quiz
            filename="predict.sh"
            question="env.sh Windows-da saxlanılıb. Müqayisə uyğun gəlirmi?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="source env.sh-i sətir-sətir işlədir, ona görə name web və ardınca \r-dir: dörd simvol. O heç vaxt web-ə bərabər olmur. Script-lərin oxuduğu config faylları da LF sonları istəyir."
          />
          <Quiz
            filename="predict.sh"
            question="Hər iki fayl editor-da hello göstərir. wc və cmp nə deyir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Windows faylında bir bayt artıqdır, \r, ona görə ölçülər fərqlidir və cmp onları fərqli sayır. Faylları müqayisə edən hash-lər, checksum-lar və test-lər həmin baytı görəcək."
          />
        </div>
      </Section>
    </Article>
  )
}
