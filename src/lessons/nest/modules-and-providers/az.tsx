import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Modules and providers". Technical terms (module, provider, injector, singleton, constructor,
 * instance, export, import, startup, dependency…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Siyahı, resept yox',
    caption:
      'AppModule üç provider sadalayır, faydasız ardıcıllıqla: əvvəl Orders, sonda Db. Burada kimin nəyə ehtiyacı olduğu və ya nəyin əvvəl qurulacağı yazılmayıb. Bunu Nest özü tapır.',
  },
  {
    title: 'Naqillər constructor-lardadır',
    caption:
      'Injector hər constructor-un parametr tiplərini oxuyur: Users-ə Db, Orders-ə Db və Users lazımdır. Sən heç vaxt new Users(new Db()) yazmırsan. Bu tiplərin harada saxlandığını növbəti dərs göstərir.',
  },
  {
    title: 'Əvvəl asılılıqlar',
    caption:
      'createApplicationContext qrafı qurur. Db-yə heç nə lazım deyil, ona görə siyahı hansı ardıcıllıqda olsa da, ilk o qurulur. Constructor-u işləyir: new Db #1.',
  },
  {
    title: 'Sonra onlara ehtiyacı olan',
    caption: 'Users-ə yalnız artıq mövcud olan Db lazımdır, ona görə növbəti Users qurulur və constructor-unda həmin Db-ni alır.',
  },
  {
    title: 'Sonda Orders',
    caption: 'Orders-ə hər ikisi lazımdır, ikisi də var. O, sonuncu qurulur. Üç provider, üç constructor çağırışı, heç birini sən yazmamısan.',
  },
  {
    title: 'Hərəsindən bir',
    caption:
      'Orders və Users eyni Db object-ini saxlayır. Default olaraq hər provider öz module-u daxilində singleton-dur: bir dəfə qurulur, sonra istəyən hər kəsə verilir. Yalnız bir "new Db" çap olundu.',
  },
  {
    title: 'İki module',
    caption:
      'İndi Db DbModule-da yaşayır, UsersModule onu import edir. Module-u import etmək sənə yalnız onun export etdiyini verir. DbModule heç nə export etmir.',
  },
  {
    title: 'Db onsuz da qurulur',
    caption:
      'Nest çatdığı hər module-u qurur, ona görə DbModule öz Db-sini yaradır: new Db #2. O mövcuddur. Sadəcə DbModule-a məxsusdur.',
  },
  {
    title: 'Users onu görmür',
    caption:
      'Users Db istəyir. UsersModule-un öz Db-si yoxdur, DbModule da onu export etmir, ona görə axtarış fail olur. Tətbiq istənilən request-dən əvvəl, startup-da dayanır: Users (?) itkin argument-i göstərir.',
  },
  {
    title: 'Həll: export et',
    caption:
      'DbModule-a exports: [Db] əlavə et. Db-ni UsersModule-un providers-inə də əlavə etmə: bu öz state-i olan ikinci Db qurur və error yanlış səbəbdən yox olur.',
  },
]

export const legend = [
  'indi qurulur və ya axtarılır',
  'module-da sadalanıb, sakit',
  'qurulub, paylaşılır, tapılıb',
  'itkin və ya görünməz',
  'istifadə olunmur',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Nest tətbiqində sən class-lar yazıb onları sadalayırsan; onları Nest-in <Term>injector</Term>-u qurur. Hər{' '}
          <Term>provider</Term> nəyə ehtiyacı olduğunu constructor-unun parametr tipləri ilə deyir. Startup-da Nest
          bunları qrafa çevirir, hər provider-i asılı olduğu şeylərdən sonra qurur və istəyən hər kəsə eyni instance-ı
          verir. <Term>Module</Term> bir qrup provider ətrafında sərhəddir: içində onlar bir-birini görür; module-lar
          arasında isə yalnız <Code>exports</Code> olunan və <Code>imports</Code> olunan görünür.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Siyahı, resept yox">
            <Code>providers: [Orders, Users, Db]</Code> sadəcə class-ları adlandırır. Ardıcıllığın fərqi yoxdur; onu
            constructor-lar həll edir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Əvvəl asılılıqlar">
            Nest provider-i yalnız constructor-undakı hər şey mövcud olandan sonra qurur. Provider-ə özün heç vaxt{' '}
            <Code>new</Code> çağırmırsan.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Module-a bir dənə">
            default olaraq hər provider öz module-u daxilində singleton-dur: bir instance, onu inject edən hər kəs
            tərəfindən paylaşılır.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Ya görünür, ya heç nə">
            başqa module-dakı provider o module onu export etməyincə və sənin module-un o module-u import etməyincə
            görünmür. İtkin provider tətbiqi startup-da dayandırır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Class-ın nəyə ehtiyacı olduğunu constructor-da elan et və class-ı module-un providers-ində sadala. Özün new etmə, yoxsa heç bir asılılığını almayacaq.',
            'Error-u oxu: "dependencies of the Users (?)" birinci constructor argument-inin tapılmadığını bildirir və axtaran module-u adlandırır.',
            'Provider-i module-lar arasında paylaşmaq üçün onu sahibi olan module-dan export et və həmin module-u import et. Onu heç vaxt ikinci module-un providers-ində yenidən sadalama.',
            'State saxlayan şeyləri (connection pool-lar, cache-lər, client-lər) bir module-da saxla və export et ki, hər birindən dəqiq bir dənə olsun.',
            'Sadalanan, amma heç vaxt inject olunmayan provider də startup-da qurulur: onu kimsə işlətsə də, işlətməsə də constructor-u işləyir.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="İkinci nüsxə yaradan həll">
            <Code>Db</Code>-ni ikinci module-un <Code>providers</Code>-inə əlavə etmək error-u öz state-i olan başqa bir{' '}
            <Code>Db</Code> quraraq susdurur: iki cache, iki pool, iki dəst sətir. Əvəzinə export et.
          </Trap>
          <Trap title="Qlobal module-lar naqilləri gizlədir">
            <Code>@Global()</Code> module-un export-larını import olmadan hər yerdə görünən edir. Config və logging üçün
            rahatdır, amma hər başqa istifadədə hansı module-un nədən asılı olduğunu gizlədir.
          </Trap>
          <Trap title="Fail olduğu yer startup-dır">
            İtkin provider request ona ilk dəfə ehtiyac duyanda yox, qraf qurulanda, <Code>NestFactory.create</Code>-də
            tapılır. Bu üstünlükdür: səhv qoşulma heç vaxt production trafikinə çatmır.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə real NestJS 12 ilə işləyir, type-check olunur və Nest-in CLI-ı kimi decorator metadata ilə compile
            olunur. <Code>logger: false</Code> Nest-in startup log-unu gizlədir, <Code>abortOnError: false</Code> isə
            startup fail-ini process-i bitirmək əvəzinə throw edir ki, nümunə error-un ilk sətrini çap edə bilsin.
            Quiz-lər import-ları və həmin <Code>opts</Code> object-ini buraxır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.ts"
            question="Bu həlli approve edərdinmi? Error yox olub. app.get(Db) ilə bir sətir əlavə olunur. Users neçə sətir görür?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Db-ni UsersModule-un providers-ində sadalamaq orada ikinci Db qurur və Users həmin Db-ni alır. Sətir DbModule-un Db-sinə getdi. DbModule onsuz da Db-ni export edir, ona görə düzgün həll Db-ni UsersModule-un providers-indən çıxarmaqdır."
          />
          <Quiz
            filename="predict.ts"
            question="Provider-lər tərsinə sadalanıb. Constructor-lar hansı ardıcıllıqla işləyir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Əvvəl asılılıqlar: Clock-a heç nə lazım deyil, Cache-ə Clock, Api-yə Cache lazımdır. providers array-inin ardıcıllığının fərqi yoxdur."
          />
          <Quiz
            filename="predict.ts"
            question="A və B ikisi də Counter inject edir. İki id nədir və neçə Counter yaradıldı?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Counter AppModule-da singleton-dur: bir instance, id 1, A və B tərəfindən paylaşılır. Yalnız bir constructor çağırışı olub, ona görə n 1-dir."
          />
        </div>
      </Section>
    </Article>
  )
}
