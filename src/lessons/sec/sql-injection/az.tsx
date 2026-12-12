import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "SQL injection". Technical terms (query, parameter, input, endpoint, parser, string, value,
 * escape, allowlist, protocol…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Axtarış endpoint-i',
    caption:
      'İki cədvəl: ben-in private olduğu users və API token-i saxlayan keys. Axtarış yalnız adı uyğun gələn public istifadəçiləri qaytarmalıdır.',
  },
  {
    title: 'Adi axtarış',
    caption:
      'search() input-u SQL mətninə iki dırnaq arasına yapışdırır. ana ilə mətn nəzərdə tutulduğu kimi oxunur: sütun, string value və public yoxlaması.',
  },
  {
    title: 'Bir row, plana uyğun',
    caption: 'ana public-dir və uyğun gəlir, ona görə nəticə [ana]-dır. Normal adla olan hər test keçir.',
  },
  {
    title: 'Dırnaq string-i bitirir',
    caption:
      "x' or true -- input-u value ilə başlayır, sonra onun dırnağı string-i vaxtından əvvəl bağlayır. Ardınca gələn artıq data deyil: or true SQL-dir, -- isə public yoxlamasını comment-ə çevirir.",
  },
  {
    title: 'Hər row uyğun gəlir',
    caption:
      'Şərt indi name = x or true-dur, bu hər row üçün doğrudur və public-i artıq heç nə yoxlamır. Private istifadəçi ben geri qayıdır.',
  },
  {
    title: 'Yapışdırılmış ikinci query',
    caption:
      'UNION nəticəyə başqa SELECT-in row-larını əlavə edir, beləcə hücumçu tətbiqin oxuya bildiyi istənilən cədvəli oxuyur. Birinci yarı heç nəyə uyğun gəlmir; ikinci yarı keys-i oxuyur.',
  },
  {
    title: 'API key sızır',
    caption:
      'Token name sütununda geri qayıdır. Endpoint keys-ə toxunmaq istəmirdi; database mətnin dediyini etdi. Əllə escape etməyin deşikləri var; quiz onlardan birini göstərir.',
  },
  {
    title: 'Parameter',
    caption:
      'searchSafe() value-nun yerinə $1 yazır və input-u array-də ötürür. SQL əvvəlcə text tipli boşluqla parse olunur; value ayrıca gəlir və boşluğu doldurur.',
  },
  {
    title: 'Dırnaq sadəcə simvoldur',
    caption:
      "Həmin x' or true -- indi bir string value-dur. Belə adlı istifadəçi yoxdur, ona görə heç nə uyğun gəlmir. Onun dırnağı parser-ə heç çatmır, deməli heç nəyi bitirə bilməz.",
  },
  {
    title: 'UNION da sadəcə mətndir',
    caption:
      'UNION input-u da ad kimi müqayisə olunur və heç nəyə uyğun gəlmir. Query-nin forması value gəlməmişdən əvvəl müəyyən olunub, ona görə heç bir value onu dəyişə bilməz.',
  },
  {
    title: 'Value-lar həmişə parameter-də',
    caption:
      'Hər value $1, $2… kimi gedir, heç vaxt template string-də yox. Sütun və cədvəl adları parameter ola bilməz: onları sabit siyahıdan seç. Quiz-lər hər ikisini göstərir.',
  },
]

export const legend = [
  'input, gəldiyi kimi',
  'developer-in yazdığı SQL',
  'value / nəzərdə tutulduğu kimi qaytarılıb',
  'SQL-ə çevrilən input / sızıb',
  'comment-ə çevrilib / toxunulmayıb',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Database query-ni mətn kimi alır və nəyisə işlətməzdən əvvəl onu parse edir. Input bu mətnə yapışdırılırsa,
          parser hansı simvolları sənin, hansılarını istifadəçinin yazdığını ayıra bilmir. Input-dakı dırnaq sənin
          string-ini vaxtından əvvəl bitirir və ardınca gələn hər şey SQL kimi parse olunur. Bu{' '}
          <Term>SQL injection</Term>-dır: koda keçən data. Düzəliş daha ağıllı yapışdırmaq deyil. SQL-i və value-ları
          ayrı göndər ki, value-lar ümumiyyətlə parser-ə çatmasın.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Yapışdırılmış">
            <Code>{"`… where name = '${name}'`"}</Code>: bir string, bütöv parse olunur. Value-nun harada bitdiyini input
            həll edir, deməli query-nin formasını da o həll edir: <Code>or true</Code> onu genişləndirir,{' '}
            <Code>--</Code> qalanını atır, <Code>union select</Code> başqa cədvəli oxuyur.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Parameter-li">
            <Code>{"q('… where name = $1', [name])"}</Code>: node-postgres SQL-i <Code>$1</Code> boşluğu ilə göndərir,
            server onu parse edib plan qurur, sonra value ayrıca mesajla gəlib boşluğu doldurur. İçində hansı simvollar
            olursa olsun, value həmişə bir value-dur.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Adlar value deyil">
            parameter yalnız value-nun dura biləcəyi yerdə dura bilər. Cədvəl və sütun adlarını, <Code>asc</Code> /{' '}
            <Code>desc</Code>-i və açar sözləri kodda sabit siyahıdan seç.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Hər value query-yə parameter kimi girir (node-postgres-də $1, $2…, mysql2-də ?), id-lər, rəqəmlər və təhlükəsiz saydığın value-lar da daxil.',
            'Request-in təsir edə biləcəyi heç nədən SQL-i template string və ya + ilə qurma: query string, body, header, cookie, fayl adları.',
            'Identifier-lər (sort sütunu, cədvəl) allowlist-dən gəlir: input-u sabit string-ə map et, qalan hər şeyi rədd et.',
            'Əllə escape etmə. Escape qaydaları database-dən və onun ayarlarından asılıdır; parameter-lər yox.',
            'Tətbiqin database istifadəçisinə yalnız lazım olan hüquqları ver ki, sızan deşik cədvəlləri silə və ya bütün schema-ları oxuya bilməsin.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="ORM-lərin raw qapıları var">
            Query builder-lər sənin yerinə parameter qoyur, ta ki kimsə <Code>raw()</Code>,{' '}
            <Code>$queryRawUnsafe</Code>, <Code>literal()</Code> və ya <Code>orderBy</Code>-da string işlədənə qədər.
            Diff-də əvvəlcə bu adları axtar.
          </Trap>
          <Trap title="LIKE iki cür escape istəyir">
            Pattern-i parameter kimi ötür (<Code>{'like $1'}</Code>, value isə <Code>{'`%${term}%`'}</Code>). Input-dakı{' '}
            <Code>%</Code> və ya <Code>_</Code> yenə wildcard kimi işləyir: dəqiq mətn vacibdirsə, onları escape et. Bu
            injection yox, düzgünlük məsələsidir.
          </Trap>
          <Trap title="Query-ni çap edən xətalar">
            SQL xətasını göstərən 500 səhifəsi hücumçuya dırnağın hara düşdüyünü deyir. Detalları log-a yaz; ümumi mesaj
            qaytar.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə PostgreSQL 18-də təzə database-də node-postgres 8 ilə işləyir. Value-suz query simple protocol ilə
            gedir, o da <Code>;</Code> ilə ayrılmış bir neçə statement qəbul edir; üçüncü quiz bunun niyə vacib olduğunu
            göstərir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bunu approve edərdinmi? Axtarış term-i yapışdırmazdan əvvəl dırnaqları escape edir."
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. String pattern ilə String.replace yalnız birinci uyğunluğu əvəz edir. '' or true -- input-u ''' or true -- olur: ikiqat dırnaq literal dırnaqdır, üçüncüsü string-i bağlayır və or true işləyir. Private olan ben geri qayıdır. Parameter işlət: like $1, % isə value-ya əlavə olunsun."
          />
          <Quiz
            filename="predict.js"
            question="Sort sütunu ?sort=name kimi gəlir və parameter kimi ötürülür. Nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Row-lar insert olunduqları sırada qayıdır. $1 'name' string-idir, sabitdir, ona görə bütün row-lar bərabər sıralanır; o heç vaxt sütuna istinad etmir. Identifier-lər parameter ola bilməz: input-u { name: 'name', age: 'age' } kimi allowlist-dən keçir və nəticəni SQL-ə qoy."
          />
          <Quiz
            filename="predict.js"
            question="Values array-i olmayan query və nöqtəli vergüllü input. Nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Value-lar olmadan node-postgres simple query protocol işlədir, o da string-dəki hər statement-i işlədir: select-i, sonra delete from users-i. Heç bir xəta yoxdur. Parameter ilə extended protocol yalnız bir statement qəbul edir, input isə onsuz da ad olardı."
          />
        </div>
      </Section>
    </Article>
  )
}
