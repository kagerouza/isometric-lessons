import type { StepCopy } from '../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../components/Prose'
import { Quiz } from '../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for the hidden classes lesson. Technical terms (hidden class, shape, map,
 * transition, inline cache, monomorphic/polymorphic/megamorphic, V8…) stay in English, as do
 * code and scene labels.
 */

export const steps: StepCopy = [
  {
    title: 'Boş obyekt shape alır',
    caption:
      'Dil spesifikasiyası yox, engine detalı (V8): hər obyekt gizli bir shape-ə işarə edir, V8 onu map adlandırır. {} boş shape M0 ilə başlayır.',
  },
  {
    title: 'x-in əlavəsi transition-dır',
    caption:
      'p.x = x yeni shape M1 yaradır: "x slot 0-dadır". Shape property-nin dəyərini yox, harada yaşadığını qeyd edir. M0 "+x M1-ə aparır" transition-ını yadda saxlayır.',
  },
  {
    title: 'y-in əlavəsi: bir addım da aşağı',
    caption: 'p.y = y eyni qaydanı izləyir: M2 deyir "x slot 0-da, y slot 1-də". Qaytarılan obyekt a olur.',
  },
  {
    title: 'b zənciri təkrar istifadə edir',
    caption:
      'point(3, 4) yenə əvvəl x, sonra y əlavə edir. M0 → M1 → M2 transition-ları artıq var, ona görə b də M2-yə düşür. Yeni shape yoxdur.',
  },
  {
    title: 'c əvvəlcə y əlavə edir',
    caption:
      'Eyni iki property, başqa sıra. M0-ın hələ "+y" transition-ı yoxdur, ona görə V8 M3 {y}, sonra M4 {y,x} yaradır. M4-də x slot 0-da yox, slot 1-də yaşayır.',
  },
  {
    title: 'd-yə z gec əlavə olunur',
    caption: 'd a və b kimi M2-dən başlayır. Sonradan z əlavə etmək onu yeni shape-ə, M5 {x,y,z}-yə keçirir.',
  },
  {
    title: 'a və b eyni shape-i bölüşür',
    caption: "sameShape V8-in %HaveSameMap-ini əvəz edir. a və b eyni üsulla qurulub, ona görə eyni map-ə işarə edirlər.",
  },
  {
    title: 'c və d isə yox',
    caption:
      'Eyni key-lər kifayət deyil: c-nin key-ləri başqa sıradadır, d-nin isə bir artıq key-i var. Dil üçün hamısı adi obyektdir. V8 üçün isə üç shape-dir.',
  },
  {
    title: 'o.x-də inline cache',
    caption:
      'Hər property müraciəti yeri kiçik cache alır. (V8 onu funksiya bir neçə dəfə işləyəndən sonra yaradır; səhnə onu ilk çağırışdan göstərir.) o.x-dəki cache hələ heç bir shape görməyib.',
  },
  {
    title: 'getX(a): monomorphic',
    caption:
      'İlk axtarış yavaşdır: M2-də x-i tap, sonra "M2 → slot 0"-ı yadda saxla. Bu yer bir shape görüb, ona görə monomorphic-dir.',
  },
  {
    title: 'getX(b): hit',
    caption: 'b-nin shape-i M2-dir və cache onu artıq tanıyır. Bir müqayisə, sonra slot 0-dan oxuma. Bu, fast path-dır.',
  },
  {
    title: 'getX(c): polymorphic',
    caption:
      'M4 miss-dir. Cache indi iki qeyd saxlayır, "M2 → slot 0" və "M4 → slot 1", və shape-ləri bir-bir yoxlamalıdır. Yenə sürətlidir, sadəcə bir az yavaş.',
  },
  {
    title: 'getX(d): üçüncü shape',
    caption: 'd M5-i əlavə edir. x slot-u M2-dəki kimidir, amma shape fərqlidir, ona görə bu, ayrıca qeyddir. Yer hələ polymorphic-dir.',
  },
  {
    title: 'Hazırdır',
    caption:
      'V8-də (Node 26.15) bu yerdə beşinci shape onu megamorphic edir: shape-ləri siyahılamağı dayandırır və daha yavaş ümumi axtarışa keçir. Monomorphic qalmaq üçün obyektləri eyni üsulla qur.',
  },
]

export const legend = ['fokusda / yeni', 'shape (map)', 'obyekt / cache hit', 'inline cache']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Bu dərsdəki hər şey V8-in (Chrome, Node, Deno) <Term>engine detalıdır</Term>, Node 20-də yoxlanılıb. Dil
          spesifikasiyası yalnız obyektlərin property toplusu olduğunu deyir; shape-lər və ya cache-lər haqqında heç nə demir.
          Digər engine-lər oxşar ideyaları başqa adlarla işlədir (SpiderMonkey və JavaScriptCore onları shape və structure
          adlandırır).
        </p>
        <p className="mt-4">
          V8 hər obyektin key-lərini dəyərlərinin yanında saxlamır. O, obyektə ortaq bir <Term>map</Term>-ə (hidden class
          və ya shape) pointer verir; map hansı property-nin hansı slot-da yaşadığını deyir. Eyni key-ləri eyni sırada əlavə
          etməklə qurulan obyektlər eyni map-ə düşür, ona görə layout bir dəfə təsvir olunur və bölüşülür.
        </p>
        <p className="mt-4">
          Kodda <Code>sameShape(a, b)</Code> V8-in daxili <Code>%HaveSameMap(a, b)</Code>-ini əvəz edir. Özün işlətmək
          üçün <Code>{'const sameShape = (a, b) => %HaveSameMap(a, b);'}</Code> təyin et və Node-u{' '}
          <Code>--allow-natives-syntax</Code> ilə başlat.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Map və transition-lar">
            property əlavə etmək obyekti bir map-dən növbətisinə keçirir. Hər map özündən çıxan transition-ları yadda
            saxlayır, ona görə map-lər kökü boş obyekt olan ağac əmələ gətirir.
          </KeyItem>
          <KeyItem swatch="bg-[#334155]" name="Inline cache">
            kodundakı hər property müraciəti (məsələn <Code>o.x</Code>) gördüyü map-ləri və hər biri üçün oxunacaq slot-u
            yadda saxlayır. Bir map: monomorphic. İkidən dördə qədər: polymorphic. Daha çox: megamorphic.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Niyə vacibdir">
            optimallaşdıran compiler monomorphic müraciəti map yoxlaması üstəgəl birbaşa oxumaya çevirir. Megamorphic
            yerləri bu cür ixtisaslaşdırmaq olmur.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Eyni key-lər, eyni sırada, eyni başlanğıc nöqtədən əlavə olunub: eyni map.',
            'Fərqli sıra, artıq key və ya sonradan əlavə olunan key obyekti başqa map-ə keçirir.',
            'Hər property-ni constructor-da (və ya class field-lərində), bir sabit sırada initialize et, dəyəri əvvəlcə null olsa belə.',
            'Müraciət yeri az map gördükcə sürətli qalır. V8-də yer ikinci map-də polymorphic, beşincidə megamorphic olur.',
            'Bunlar zəmanət yox, engine heuristic-ləridir. Kodu onlara görə dəyişməzdən əvvəl ölç.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="delete bahalıdır">
            Sonuncu əlavə olunmayan property-ni silmək adətən obyekti dictionary mode-a keçirir: ortaq map-i olmayan yavaş
            hash table. Əvəzində property-yə <Code>undefined</Code> ver və ya yeni obyekt qur.
          </Trap>
          <Trap title="Şərti property-lər shape-i bölür">
            Constructor-da <Code>if (flag) this.tag = t</Code> instance-ların iki ailəsini yaradır. Hər ikisini emal edən hər
            yer polymorphic olur.
          </Trap>
          <Trap title="Lazy cache-lər">
            V8 funksiya üçün feedback-i yalnız o bir neçə dəfə işləyəndən sonra ayırır, ona görə soyuq funksiyanın heç inline
            cache-i olmur. Səhnədəki IC vəziyyətləri <Code>--log-ic</Code> və{' '}
            <Code>--no-lazy-feedback-allocation</Code> ilə təsdiqlənib.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Sil, sonra geri əlavə et. Nə çap olunur? (sameShape = %HaveSameMap)"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="x-i silmək (sonuncu key deyil) b-ni başqa map-də qoyur, x-i geri əlavə etmək isə onu sona qoyur: dil səviyyəsində key sırası da dəyişir, ona görə b a ilə uyğun gələ bilməz."
          />
          <Quiz
            question="Constructor-da şərti property. Nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Tag-siz instance-lar yalnız x əlavə edir və bir map bölüşür. Tag-li instance isə əvvəlcə tag əlavə edir, ona görə başqa transition ilə gedir və başqa map-də bitir."
          />
          <Quiz
            question="Eyni field-ləri olan iki class. Nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Hər constructor-un öz ilkin map-i var (o, prototype-u da qeyd edir), ona görə A və B instance-ları eyni field-ləri eyni sırada əlavə etsələr də, fərqli köklərdən başlayır."
          />
        </div>
      </Section>
    </Article>
  )
}
