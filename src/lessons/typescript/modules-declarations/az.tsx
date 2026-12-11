import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Modules, .d.ts and declaration merging". Technical terms (module,
 * declaration file, .d.ts, declare, interface, declaration merging, module augmentation, symbol,
 * binder, checker, import, export, error…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: "JavaScript-də type yoxdur",
    caption:
      'tiny-slug adi JavaScript ilə gəlir. Onun üçün declaration olmasa, import alınmır: tsc module-un nə export etdiyini bilmir.',
  },
  {
    title: 'Declaration file',
    caption:
      'vendor.d.ts module-u kənardan təsvir edir. declare "bu runtime-da var, inan" deməkdir: kod yox, yalnız type-lar. tsc bu faylı oxuyur, JavaScript-in içinə heç baxmır.',
  },
  {
    title: 'Opts: birinci declaration',
    caption: 'Binder module-un içində Opts adlı symbol yaradır. Onun birinci declaration-ı bir member gətirir: lower.',
  },
  {
    title: 'slug: yalnız signature',
    caption: '.d.ts-dəki funksiyanın body-si yoxdur. Bu, JavaScript-in nə etdiyi barədə vəddir: string alır, string qaytarır.',
  },
  {
    title: 'Import tapılır',
    caption: 'İndi import tiny-slug module-unu tapır. slug-ın üzərinə gəl: type-ı birbaşa .d.ts-dən gəlir.',
  },
  {
    title: 'Box, birinci hissə',
    caption: 'Bir property-si, w-si olan Box adlı interface.',
  },
  {
    title: 'Yenə Box: birləşdi',
    caption:
      'İkinci interface Box dublikat deyil. Hər iki declaration eyni symbol-a gedir və checker w və h olan tək bir Box görür.',
  },
  {
    title: 'Sübut: h tələb olunur',
    caption: 'Yalnız w olan obyekt rədd edilir. Error h-ı adlandırır, o isə ikinci declaration-dan gəlib.',
  },
  {
    title: 'Module augmentation',
    caption:
      "Module faylının içində declare module 'tiny-slug' kitabxananın module-unu yenidən açır. Buradakı interface Opts vendor.d.ts-dəki ilə birləşir.",
  },
  {
    title: "Opts-un indi iki member-i var",
    caption: 'Opts-u işlədən hər kəs genişlənmiş formanı görür. Tək { lower: true }-da indi maxLength çatışmır.',
  },
  {
    title: 'Çağırışlar .d.ts-ə baxır',
    caption: 'slug string qaytarır, çünki .d.ts belə deyir. tsc JavaScript-in həqiqətən belə etdiyini yoxlaya bilməz.',
  },
  {
    title: 'Səhv argument-i rədd edir',
    caption: 'Elan olunmuş parametr s: string-dir, ona görə 42 error-dur, halbuki JavaScript heç bir type görmür.',
  },
]

export const legend = ['bu sətir', 'checker bilir', 'check keçir', 'error', 'tsc heç oxumur']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          tsc kitabxananın type-larını öyrənmək üçün onun JavaScript-ini nə işə salır, nə də oxuyur. O,{' '}
          <Term>declaration file</Term> (<Code>.d.ts</Code>) oxuyur: yalnız type-lar, kod yoxdur, hər dəyər{' '}
          <Code>declare</Code> ilə işarələnib, yəni "bu runtime-da var". Sonra checker hər ad üçün bir <Term>symbol</Term>{' '}
          saxlayır. Bir neçə declaration eyni adı paylaşanda hamısı həmin bir symbol-a gedir: bu,{' '}
          <Term>declaration merging</Term>-dir, <Term>module augmentation</Term> isə eyni şeyin başqasının module-una
          yönəlmiş formasıdır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-muted" name="JavaScript">
            həqiqətən işləyən kod. tsc onun formasını declaration-a əsasən qəbul edir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Declaration">
            paketin JS-inin yanındakı <Code>.d.ts</Code> (onun <Code>types</Code> field-i), DefinitelyTyped-dən{' '}
            <Code>@types/…</Code> paketi və ya sənin öz <Code>declare module</Code>-un.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Birləşmiş symbol">
            checker-in işlətdiyi: həmin adlı bütün interface declaration-ları bir type-a yığılıb.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            <>Paket import-u type-larını paketin öz <Code>.d.ts</Code>-indən, <Code>@types</Code> paketindən və ya proqramın harasındasa olan <Code>declare module 'name'</Code>-dən alır. Heç biri yoxdursa, import error-dur.</>,
            <>Eyni scope-da eyni adlı interface-lər birləşir. Onların member-ləri bir interface-də toplanır.</>,
            <>İki dəfə elan olunan property hər dəfə eyni type-da olmalıdır, yoxsa error-dur.</>,
            <>Type alias-lar heç vaxt birləşmir: eyni adlı ikinci <Code>type</Code> dublikat identifier-dir.</>,
            <>Import və ya export edən faylda <Code>declare module 'x'</Code> augmentation-dır: x module-unu yenidən açır və onun interface-lərinə birləşir.</>,
            <><Code>declare global</Code> eyni şeyi <Code>Window</Code> kimi qlobal type-lar üçün edir və o da yalnız module faylında işləyir.</>,
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title=".d.ts yalan deyə bilər">
            Heç nə declaration-ı təsvir etdiyi JavaScript ilə tutuşdurmur. <Code>.d.ts</Code> <Code>slug</Code>-ın string
            qaytardığını deyirsə, kod isə <Code>null</Code> qaytarırsa, proqram type check-dən keçir və çökür. Əllə
            yazılmış declaration-lara kod kimi baxış lazımdır.
          </Trap>
          <Trap title="Script-lər və module-lar">
            Yuxarı səviyyədə <Code>import</Code> və ya <Code>export</Code> olmayan fayl script-dir: onun declaration-ları
            qlobaldır, <Code>declare module</Code> və <Code>declare global</Code> isə orada başqa məna daşıyır. Boş{' '}
            <Code>{'export {}'}</Code> onu module-a çevirir.
          </Trap>
          <Trap title="Merging qlobal və səssizdir">
            Proqramın istənilən yerindəki augmentation type-ı bütün fayllar üçün dəyişir. Bir fayldakı təsadüfi{' '}
            <Code>interface Request</Code> uzaqdakı kodu sındıran tələb olunan field əlavə edə bilər.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Bu faylda import və ya export yoxdur. tsc nə deyir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="import və ya export olmadan fayl script-dir, declare global isə yalnız module-da icazəlidir. Augmentation rədd olunur, ona görə Window appVersion almır. export {} əlavə et, hər iki error yox olur."
          />
          <Quiz
            question="Interface-lər birləşir. Type alias-lar da?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="İki Point interface-i { x; y } kimi birləşir. Type alias bir type üçün bir addır, ona görə ikinci Size dublikatdır və hər iki declaration-da göstərilir."
          />
          <Quiz
            question="İki declaration port barədə razılaşmır. Nə olur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Merging member əlavə edir, mövcudunu dəyişə bilmir. port-un ikinci declaration-ı number type-ını təkrarlamalıdır. host yeni member-dir və problemsiz birləşir."
          />
        </div>
      </Section>
    </Article>
  )
}
