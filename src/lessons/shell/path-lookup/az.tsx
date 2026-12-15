import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "PATH and which command runs". Technical terms (PATH, alias, function, builtin, hash table,
 * shell, script, CI…) and command names stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'İki proqram, bir ad',
    caption:
      'İki qovluğun hər birinə node adlı kiçik script qoyulur və icra oluna bilən edilir. node yazanda hansının işləyəcəyi yalnız bash-in əvvəlcə harada axtardığından asılıdır.',
  },
  {
    title: 'PATH sıralı siyahıdır',
    caption:
      'PATH iki nöqtə ilə ayrılmış qovluqlar siyahısıdır. Əvvəlcə bin2, sonra bin1, sonra köhnə PATH qoymaq o deməkdir ki, bash onları məhz bu sırayla yoxlayacaq.',
  },
  {
    title: 'İlk uyğunluq qalib gəlir',
    caption:
      'bash PATH-i soldan sağa gəzir və tapdığı ilk node adlı icra olunan faylı işlədir. bin2 birinci gəlir, ona görə bin2-nin node-u işləyir və axtarış orada dayanır.',
  },
  {
    title: 'type -a hər uyğunluğu göstərir',
    caption:
      'type -a bash-in tapa biləcəyi hər node-u sırayla göstərir. Birinci sətir işləyəndir. Alətin səhv versiyası işləyəndə ilk yoxlamalı olduğun şey budur.',
  },
  {
    title: 'Funksiya birinci gəlir',
    caption:
      'PATH-dən əvvəl bash alias-ları, sonra funksiyaları, sonra builtin-ləri yoxlayır. node adlı funksiya indi PATH nə deyirsə desin, hər fayldan qalib gəlir.',
  },
  {
    title: 'type -t növünü deyir',
    caption:
      'type -t adın nə olduğunu çap edir: alias, function, builtin, file və ya keyword. Burada function deyir, bu da heç bir faylın niyə işləmədiyini izah edir.',
  },
  {
    title: 'command funksiyaları buraxır',
    caption:
      'command node alias və funksiyaları buraxıb birbaşa builtin-lərə və PATH-ə gedir. Script-lər nəsə onu bürüyə bilərsə, əsl proqramı çağırmaq üçün bunu işlədir.',
  },
  {
    title: 'bash path-ı yadda saxlayır',
    caption:
      'İlk axtarışdan sonra bash node-un tam path-ını hash table-da saxladı. bin2/node indi silinib, amma bash birbaşa köhnə path-a gedir və fail olur, halbuki bin1/node elə oradadır.',
  },
  {
    title: 'hash -r unudur',
    caption:
      'hash -r cədvəli boşaldır, ona görə növbəti node PATH-i yenidən axtarır və bin1-i tapır. PATH-ə dəyər vermək də onu təmizləyir. Yeni terminal boş cədvəllə başlayır.',
  },
]

export const legend = ['diqqətdəki əmr', 'bash-in baxa biləcəyi yer', 'işləyən proqram', 'kölgə salan, köhnəlmiş və ya yoxdur', 'buraxılıb']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Sətrin ilk sözündə slash yoxdursa, bash onun nə demək olduğuna qərar verməlidir. O, sırayla yoxlayır:{' '}
          <Term>alias</Term>, <Term>function</Term>, <Term>builtin</Term> (<Code>cd</Code> və ya <Code>echo</Code> kimi),
          əvvəl tapdığı path-ların öz <Term>hash table</Term>-i və nəhayət <Code>PATH</Code>-dəki hər qovluq, soldan sağa.
          İlk uyğunluq qalib gəlir və axtarış dayanır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Əvvəlcə alias və funksiyalar">
            shell-ində təyin olunan hər şey, o cümlədən <Code>~/.bashrc</Code>-dən və ya source olunan alətdən gələn,
            diskdəki hər proqramdan qalib gəlir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="PATH, soldan sağa">
            həmin adlı icra olunan faylı saxlayan ilk qovluq qalib gəlir. Önə əlavə olunan qovluqlar (version
            manager-lər, <Code>node_modules/.bin</Code>) idarəni ələ alır.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Hash table">
            bash ilk axtarışdan sonra hər proqramın tam path-ını yadda saxlayır və növbəti dəfə, fayl yoxa çıxsa belə,
            birbaşa ora gedir. <Code>hash -r</Code> onu təmizləyir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Təxmin etmə, soruş">
            <Code>type -a name</Code> hər uyğunluğu sırayla göstərir, <Code>type -t</Code> növünü deyir,{' '}
            <Code>command -v</Code> nəyin işləyəcəyini çap edir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Səhv versiya işləyəndə hər şeydən əvvəl type -a name işlət: birinci sətir işləyəndir.',
            'PATH-ə qovluq əlavə et, onu heç vaxt əvəz etmə: PATH="$PWD/tools:$PATH". :$PATH olmadan hər adi əmr yox olur.',
            'Qovluğu önə yalnız içindəki hər şeyə etibar edirsənsə qoy. PATH-də erkən duran və başqalarının yaza bildiyi hər şey ls və ya git-ə kölgə sala bilər.',
            'Əsl proqramı çağırmalı olan script-lərdə command name (alias və funksiyaları buraxır) və ya tam path işlət.',
            'Eyni shell-də proqram quraşdırıb və ya sildikdən sonra köhnəsi hələ cavab verirsə, hash -r işlət.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Boş element cari qovluq deməkdir">
            <Code>PATH=":/usr/bin"</Code>, sondakı iki nöqtə və ya ortadakı <Code>::</Code> cari qovluğu axtarışa əlavə
            edir. Yüklənmiş qovluğun içində əmr işlət və sənin <Code>ls</Code>-in yerinə onun öz <Code>ls</Code>-i işləyə
            bilər.
          </Trap>
          <Trap title="Version manager-lər birinci gedərək işləyir">
            nvm, pyenv və asdf öz qovluqlarını (və ya shim) PATH-in önünə qoyur. cron və ya CI-ın işlətdiyi script onları
            yükləmir, ona görə sistem versiyasını tapır: minimal environment dərsinə bax.
          </Trap>
          <Trap title="which bash deyil">
            <Code>which</Code> ayrıca proqramdır: PATH-i axtarır, amma alias-lar, funksiyalar və hash table haqqında heç nə
            bilmir, ona görə bash-in işlətməyəcəyi faylın adını verə bilər. <Code>type</Code>-a üstünlük ver.
          </Trap>
          <Trap title="Terminal nə göstərir">
            Hər script real Linux-da (GitHub Actions-da Ubuntu) təzə, boş qovluqda bash ilə işləyir; onun içindəki
            path-lar <Code>~/…</Code> kimi çap olunur. İki node proqramı harada yaşadığını çap edən kiçik script-lərdir.{' '}
            <Code>type -a</Code> iki sətrə qədər kəsilib, çünki üçüncüsü maşının öz node-udur.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.sh"
            question="Bu CI dəyişikliyini approve edərdinmi? Növbəti ls nə edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. PATH genişləndirilmədi, əvəz olundu, ona görə bash-in axtardığı yeganə qovluq boş tools qovluğudur və hər adi əmr yox olub. Exit 127 command not found deməkdir. PATH=&quot;$PWD/tools:$PATH&quot; yaz."
          />
          <Quiz
            filename="predict.sh"
            question="Funksiyanın adı proqramla eynidir. Üç sətir nə çap edir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Funksiya proqramdan qalib gəlir, ona görə adi ls my ls çap edir. command ls funksiyaları buraxıb əsl ls-i işlədir. type -t yenə function deyir, çünki bu shell-də adın mənası budur."
          />
          <Quiz
            filename="predict.sh"
            question="Hər ad nə növ şeydir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="cd builtin olmalıdır: ayrıca proqram yalnız öz qovluğunu dəyişə bilərdi, sənin shell-inkini yox. echo sürət üçün builtin-dir, baxmayaraq ki, /usr/bin/echo da var. grep PATH-də tapılan fayldır."
          />
        </div>
      </Section>
    </Article>
  )
}
