import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Circular dependencies". Technical terms (circular dependency, forwardRef, decorator, metadata,
 * provider, constructor, module, import, ES modules, CommonJS, temporal dead zone…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Decorate etmək tipi oxuyur',
    caption:
      "A-ya B lazımdır. A-nın decorator-u işləyəndə compile olunmuş kod design:paramtypes-i saxlayır, yəni B dəyərini elə indi oxuyur. Amma B növbəti sətirlərdə elan olunub.",
  },
  {
    title: 'Çox tez',
    caption:
      'B hələ mövcud deyil, ona görə JavaScript Nest heç işə düşməzdən əvvəl throw edir. Bir-birini import edən iki fayl da eyni divara dirənir: biri o birini oxuyanda o hələ yüklənir.',
  },
  {
    title: 'Dəyər əvəzinə funksiya',
    caption:
      'forwardRef(() => Orders) Nest-ə funksiya ötürür. Nest həmin funksiyanı startup-da, hər class çoxdan elan olunanda çağırana qədər heç nə Orders-i oxumur.',
  },
  {
    title: 'Tipi metadata-dan gizlət',
    caption:
      "Parametrin tipi yenə də design:paramtypes üçün oxunardı. Ref<Orders> type alias-dır, ona görə compiler əvəzinə Object saxlayır, @Inject isə onu üstələyir. Nest-in docs-u bu wrapper-ə WrapperType deyir.",
  },
  {
    title: 'Hər iki tərəfdə forwardRef',
    caption:
      'Orders öz forwardRef-i ilə Users-ə geri işarə edir. Users burada artıq elan olunub, amma Nest-in docs-u cycle-ın hər iki tərəfində bunu istəyir ki, heç biri hansı faylın əvvəl yükləndiyindən asılı olmasın.',
  },
  {
    title: 'Heç biri əvvəl qurula bilməz',
    caption:
      "Users-ə hazır Orders, Orders-ə hazır Users lazımdır. Nest-in çıxış yolu: əvvəl hər iki object-i düzgün prototype ilə boş yarat, sonra hər constructor-u o birinin boş object-i ilə işlət.",
  },
  {
    title: 'Yarımçıq qurulmuş object',
    caption:
      "Əvvəl Users-in constructor-u işləyir və Orders object-ini alır, amma Orders-in constructor-u işləməyib, ona görə field-ləri təyin olunmayıb: name undefined-dır. Burada onun method-unu çağırmaq fail ola bilər.",
  },
  {
    title: 'Sonra o biri tərəf',
    caption: 'Sonra Orders-in constructor-u işləyir. O, artıq tam qurulmuş Users-i alır.',
  },
  {
    title: 'Sonra hər şey qaydasındadır',
    caption:
      'Startup bitəndən sonra hər iki object tamdır və həmin Orders-in artıq name-i var. Səhv yalnız constructor-ların içində yaşayır, onu görmək də məhz orada ən çətindir.',
  },
  {
    title: 'Daha yaxşısı: cycle-ı qır',
    caption:
      'forwardRef yamaqdır. Adətən iki service bir məntiq parçasını paylaşır: onu hər ikisinin inject etdiyi üçüncü provider-ə köçür, qrafda dolanmalı loop qalmasın.',
  },
]

export const legend = ['indi decorate olunur və ya qurulur', 'elan olunub, sakit', 'tapılıb, tam qurulub', 'çox tez oxunub, yarımçıq', 'təxirə salınıb, zərərsiz']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Circular dependency</Term> bir-birinə birbaşa və ya başqaları vasitəsilə ehtiyacı olan iki provider-dir. O
          iki yerdə qırılır. Əvvəl yüklənmə vaxtı: class-ı decorate etmək onun parametr tiplərini oxuyur, cycle-da isə
          onlardan biri hələ elan olunmayıb. Sonra startup-da: Nest provider-i asılılıqlarından sonra qurur, cycle-da isə
          heç biri əvvəl gedə bilməz. <Code>forwardRef</Code> hər ikisini həll edir, amma qiyməti var: bir constructor
          yarımçıq qurulmuş object ilə işləyir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Çox tez oxunub">
            bir faylda ikinci class hələ temporal dead zone-dadır (<Code>ReferenceError</Code>). İki fayl arasında ES
            modules eyni cür throw edir, CommonJS isə səssizcə sənə <Code>undefined</Code> verir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="forwardRef oxumağı təxirə salır">
            <Code>{'@Inject(forwardRef(() => Orders))'}</Code> Nest-ə yüklənmə vaxtı oxunan dəyər əvəzinə startup-da
            çağırılacaq funksiya verir. Onu cycle-ın hər iki tərəfinə qoy.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Tipi metadata-dan kənarda saxla">
            parametrin tipi yenə metadata kimi yazılır. Onu type alias-a bükmək (<Code>Ref&lt;Orders&gt;</Code>, Nest-in
            docs-u <Code>WrapperType</Code> deyir) compiler-ə əvəzinə <Code>Object</Code> saxlatdırır.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Əvvəl qabıqlar, sonra constructor-lar">
            Nest hər iki object-i boş yaradır, sonra constructor-ları işlədir. İlk işləyən constructor o biri object-i
            field-ləri təyin olunmazdan əvvəl görür.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Cycle-a əvvəlcə dizayn problemi kimi bax. Hər iki service-in paylaşdığı məntiqi tap və onu hər ikisinin inject etdiyi üçüncü provider-ə köçür.',
            'Cycle qalmalıdırsa, hər iki tərəfdə forwardRef işlət və o biri service-i hər iki constructor-dan kənarda saxla: nə çağırış, nə oxuma.',
            'O biri service-ə ehtiyacı olan startup işini module-dakı hər constructor-dan sonra işləyən onModuleInit-də et.',
            'Module-lar da cycle yarada bilər: hər iki module-da imports: [forwardRef(() => OrdersModule)], eyni məsləhətlə.',
            'Nest asılılığın "appears to be undefined at runtime" dediyini yazanda, hər şeydən əvvəl fayllar arasında import cycle-ı və ya import type-ı axtar.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Barrel fayllar cycle yaradır">
            Hər service-i yenidən export edən <Code>index.ts</Code> fayl cycle-larının tez-tez mənbəyidir: service qonşusunu
            barrel vasitəsilə import edir, barrel isə service-i geri import edir.
          </Trap>
          <Trap title="Constructor-a toxunana qədər işləyir">
            O biri service-i sonra işlədən kod normal işləyir, ona görə cycle gözdən qaçır. Kimsə constructor-a çağırış
            əlavə etdiyi gün startup cycle-lardan heç bəhs etməyən error ilə fail olur.
          </Trap>
          <Trap title="Hansı constructor əvvəl işləyir">
            Ardıcıllıq kodu yox, providers array-ini izləyir. Siyahının yerini dəyiş, yarımçıq object o biri tərəfə
            keçir: buna güvənmə.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə real NestJS 12 ilə işləyir, type-check olunur və ES module kimi decorator metadata ilə compile olunur. A
            və B class-ları <Code>try</Code> blokunun içində elan olunub ki, <Code>ReferenceError</Code> tutulub çap
            oluna bilsin; real faylın yuxarısında o, proqramı dayandırardı. Quiz-lər Nest import-larını və{' '}
            <Code>opts</Code> object-ini buraxır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.ts"
            question="Bu pull request-i approve edərdinmi? O, startup-da order-ləri bir dəfə sayır. Startup nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Əvvəl Users-in constructor-u işləyir və constructor-u işləməmiş Orders-də count() çağırır, ona görə items hələ undefined-dır. Çağırışı onModuleInit-ə köçür, daha yaxşısı isə cycle-ı qır."
          />
          <Quiz
            filename="predict.ts"
            question="Eyni cycle, provider-lər tərsinə sadalanıb. Hansı constructor əvvəl işləyir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Nest providers array-ini ardıcıllıqla gəzir, ona görə bu dəfə Orders əvvəl gedir və yarımçıq Users-i görən o olardı. Bu ardıcıllıqdan asılı olan kod kimsə siyahını sıralayanda qırılır."
          />
          <Quiz
            filename="predict.ts"
            question="CommonJS import cycle-ı metadata-da bunu qoyub gedir. Nest-in çap etdiyi ilk ipucu nədir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Nest parametr tipinin özünün undefined olduğunu görür, bu da yalnız class hələ yüklənməyəndə olur: fayllar arasında import cycle və ya import type. Həll module-da yox, import-lardadır."
          />
        </div>
      </Section>
    </Article>
  )
}
