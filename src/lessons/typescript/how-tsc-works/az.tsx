import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "How tsc works". Technical terms (scanner, parser, binder, checker, emitter,
 * token, AST, node, symbol, emit, type erasure, enum, interface, annotation, runtime, error…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Scanner: mətndən token-lərə',
    caption:
      'Scanner faylı simvol-simvol oxuyur və token-lərə bölür: açar söz, ad, mötərizə. Hələ heç bir məna bilmir.',
  },
  {
    title: 'Parser: token-lərdən ağaca',
    caption: 'Parser token-ləri AST-də qruplaşdırır. interface User { … } iki PropertySignature övladı olan InterfaceDeclaration node-una çevrilir.',
  },
  {
    title: 'Hər statement üçün bir node',
    caption: 'Enum EnumDeclaration olur, bütün fayl isə altı statement-li SourceFile. Parser yalnız qrammatikanı yoxlayır; type-lar onun üçün heç nə demək deyil.',
  },
  {
    title: "Binder: adlardan symbol-lara",
    caption: 'Binder ağacı gəzir və elan olunmuş hər ad üçün symbol yaradır. User Interface symbol-udur: yalnız type məkanında yaşayır.',
  },
  {
    title: 'Enum iki şeydir',
    caption: 'Role RegularEnum symbol-udur: həm annotation-da işlədə biləcəyin type, həm də runtime-da mövcud olan dəyər. ann, greet və bad value symbol-ları alır.',
  },
  {
    title: 'Checker: hər node-a type',
    caption: 'Checker User-i symbol-u vasitəsilə tapır və object literal-ı onunla yoxlayır. Hər iki property uyğundur: ann User-dir.',
  },
  {
    title: 'Funksiyanın type-ı',
    caption: 'greet-in parametrləri və return type-ı annotation-lardan gəlir. Template literal string-dir, ona görə elan olunmuş return type doğrudur.',
  },
  {
    title: 'Diagnostic',
    caption: 'greet string qaytarır, bad isə number istəyir. Checker TS2322 göstərir. Type error-ları yaradan yeganə mərhələ budur.',
  },
  {
    title: 'Emitter: type-lar silinir',
    caption: 'Emitter JavaScript yazır. interface User heç nə yaratmır, ann-dən sonrakı : User isə sadəcə atılır.',
  },
  {
    title: 'Enum qalır',
    caption: 'Enum sadəcə type deyil, ona görə silinə bilməz. O, hər iki istiqamətdə doldurulan real obyektə çevrilir: Role.Admin 0-dır, Role[0] isə "Admin".',
  },
  {
    title: 'Annotation-lar yox olur',
    caption: 'greet body-sini saxlayır, bütün annotation-larını itirir. Qalan şey sənin əllə yazacağın JavaScript-dir.',
  },
  {
    title: 'Error-lar emit-i dayandırmır',
    caption: 'Error olan sətir də emit olunur. Default olaraq tsc JavaScript-i hər halda yazır; imtina etməsi üçün noEmitOnError qoy.',
  },
  {
    title: 'İşə sal',
    caption: 'Node emit olunmuş faylı işlədir. Enum obyekti mövcuddur, ona görə Role[role] "Admin" adını tapır.',
  },
  {
    title: 'erasableSyntaxOnly',
    caption:
      'Node .ts fayllarını tsc olmadan, type-ları silərək işlədə bilir, amma yalnız silinə bilən sintaksisi. TypeScript 5.8-in bu flag-ı kod yaratmalı olan hər şeyi, məsələn bu enum-u göstərir.',
  },
]

export const legend = ['bu sətir / bu mərhələ', 'compiler-də saxlanılır', 'JS-də qalır', 'error', 'silinib']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          tsc ortaq ön hissəsi olan iki proqramdır. Biri "bu kod ardıcıldırmı?" sualına cavab verir, digəri JavaScript
          yazır. İkisi də eyni ağacdan başlayır, amma type-lar yalnız birinciyə lazımdır. İkincisi onları atır: bu,{' '}
          <Term>type erasure</Term>-dir və kod işləyəndə type-ların heç birinin mövcud olmamasının səbəbi budur.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Scanner və parser">
            mətni token-lərə, token-ləri isə <Term>AST</Term>-yə çevirir. Buradan yalnız sintaksis error-ları gəlir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Binder">
            hər declaration üçün <Term>symbol</Term> yaradır, scope-ları qeyd edir, eyni adlı declaration-ları birləşdirir
            və narrowing-in sonra gəzdiyi control flow qrafını qurur.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Checker">
            hər ifadənin type-ını lazım olanda hesablayır və bütün type error-larını göstərir. Compiler-in açıq ara ilə
            ən böyük hissəsi.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Emitter">
            ağacı sənin <Code>target</Code>-in üçün JavaScript-ə çevirir, istəsən <Code>.d.ts</Code> faylları və source
            map-ləri də yazır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            <>Interface-lər, type alias-lar, annotation-lar, <Code>declare</Code> və <Code>import type</Code> heç bir JavaScript yaratmır.</>,
            <>Bəzi TypeScript sintaksisi isə kod yaradır: <Code>enum</Code>, dəyərli namespace-lər, constructor parameter property-ləri, <Code>import =</Code> və <Code>export =</Code>.</>,
            <>Type error-ları emit-i dayandırmır. <Code>noEmitOnError</Code> qoyulmayıbsa, tsc faylları hər halda yazır.</>,
            <>Emit-ə checker lazım deyil. Ona görə esbuild, swc və <Code>ts.transpileModule</Code> faylları bir-bir, çox sürətlə compile edə bilir və heç nə yoxlamır.</>,
            <><Code>erasableSyntaxOnly</Code> (TypeScript 5.8) 2-ci qaydadakı hər konstruksiyanı göstərir ki, faylı sadəcə type-ları silməklə işlətmək mümkün olsun.</>,
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Type-lar runtime-da data-nı yoxlamır">
            <Code>const n: number = JSON.parse(text)</Code> compile olunur, çünki <Code>JSON.parse</Code>{' '}
            <Code>any</Code> qaytarır. Runtime-da <Code>n</Code> mətndə nə vardısa odur. Kənardan gələn data-ya real
            yoxlama lazımdır, məsələn schema validator.
          </Trap>
          <Trap title="Node TypeScript-i işlədir, amma yoxlamır">
            Node 23.6+ (və 22.18+) <Code>.ts</Code> fayllarını type sintaksisini boşluqlarla əvəz edərək işlədir. Heç vaxt
            type check etmir, <Code>tsconfig.json</Code>-u nəzərə almır və <Code>--experimental-transform-types</Code>{' '}
            əlavə etməsən enum-u rədd edir. Error-ları görmək üçün ayrıca <Code>tsc --noEmit</Code> işə sal.
          </Trap>
          <Trap title="Rəqəmli enum hər iki tərəfə map edir">
            Emit olunan obyektdə hər ad və hər rəqəm üçün key var, ona görə <Code>Object.keys(Role)</Code>{' '}
            <Code>['0', '1', 'Admin', 'Guest']</Code> verir. erasableSyntaxOnly altında <Code>as const</Code> obyekt və
            union type əksər enum-ları əvəz edir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="tsc bu fayl üçün nə emit edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="declare const və type Id yalnız type-dır və yox olur. Enum real obyektə çevrilir. public size parameter property-si field və mənimsətmənin qısa yazılışıdır, ona görə emitter ikisini də yazır. Son sətirdən yalnız : Id annotation-ı atılır."
          />
          <Quiz
            question="erasableSyntaxOnly yanılı olanda hansı sətirlər göstərilir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Kod yaradan iki konstruksiya: enum və parameter property. Qalan hər şey type-lar silinəndə təmiz yox olur, ona görə type-ları silən runtime onu olduğu kimi işlədə bilər."
          />
          <Quiz
            question="Error var? Və nə çap edir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="JSON.parse any qaytarır, o da number-a etirazsız uyğun gəlir. Annotation silinir, ona görə dəyəri heç nə yoxlamır: n 'seven' string-idir, string-lərin isə toFixed-i yoxdur."
          />
        </div>
      </Section>
    </Article>
  )
}
