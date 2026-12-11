import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Structural typing and assignability". Technical terms (interface, property,
 * object literal, excess property check, structural typing, assignable, optional, error…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Point bir formadır',
    caption: 'Interface dəyərdə nə olmalı olduğunu sadalayır: number x və number y. Bütün type bu siyahıdır; ad sadəcə onun etiketidir.',
  },
  {
    title: 'Vec: eyni forma, yeni ad',
    caption: 'Vec eyni iki property-ni tələb edir. Onu Point-ə heç nə bağlamır və buna ehtiyac da yoxdur.',
  },
  {
    title: 'p Point-i doldurur',
    caption: 'Literal-da x və y var, ikisi də number. Hər tələb ödənib, ona görə p Point-dir.',
  },
  {
    title: 'Point həm də Vec-dir',
    caption:
      'TypeScript p-nin Vec kimi elan olunub-olunmadığını heç vaxt soruşmur. Formanı yoxlayır: x və y var, ona görə mənimsətmə compile olunur. Bu structural typing-dir.',
  },
  {
    title: 'p3-də bir artıq var',
    caption: 'Burada annotation yoxdur, ona görə p3 literal-ının formasını alır: x, y və z.',
  },
  {
    title: 'Dəyişəndən gələndə artıq olan problem deyil',
    caption:
      'Point-ə x və y lazımdır; p3-də onlar var. z nəzərə alınmır: daha çox property-si olan dəyər yenə də x və y-i olan şeylərin set-indədir.',
  },
  {
    title: 'Amma təzə literal-dan yox',
    caption:
      'Eyni property-lər, amma yerindəcə yazılıb. Təzə object literal excess property check-dən keçir: z-ni Point type-ı ilə heç vaxt oxumaq olmaz, deməli bu, çox güman ki, səhvdir.',
  },
  {
    title: 'Optional property-lər',
    caption: 'color? olmaya bilər. Varsa, string olmalıdır.',
  },
  {
    title: 'Onu buraxmaq',
    caption: 'text məcburidir və var. color optional-dır və yoxdur, buna icazə var.',
  },
  {
    title: 'Onu doldurmaq',
    caption: "color: 'red' string-dir, ona görə optional slot da dolur.",
  },
  {
    title: 'Typo tutan check',
    caption:
      'colour color deyil. Struktur baxımından obyekt yenə də Label-dir: color optional-dır. Onu yalnız excess property check dayandırır və tsc hətta düzəlişi təklif edir.',
  },
  {
    title: 'Funksiyaların da forması var',
    caption: 'Function type-da slot-lar çağıranın ötürəcəyi argument-lərdir: iki number.',
  },
  {
    title: 'Az parametr sığır',
    caption:
      'Bu funksiya yalnız a-nı oxuyur. Çağıranlar yenə də iki number ötürür; ikincisi sadəcə nəzərə alınmır, JavaScript buna həmişə icazə verir. a kontekstdən number type-ı alır.',
  },
  {
    title: 'Çox parametr sığmır',
    caption:
      'three-ə c lazımdır, amma Pair saxlayan çağıran həmişə yalnız iki argument ötürür. c undefined olardı, ona görə mənimsətmə rədd olunur.',
  },
]

export const legend = ['yoxlanılır', 'hədəfin tələbi', 'uyğun gəlir, assignable', 'error', 'nəzərə alınmır və ya optional']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          TypeScript <Term>adları yox, formaları</Term> müqayisə edir. Hədəf type tələblər siyahısıdır; mənbə onların
          hamısını ödəyəndə sığır. Mənbənin haradan gəldiyi, hansı interface ilə elan olunduğu və istəniləndən çox şeyi
          olub-olmaması önəmli deyil. Bu <Term>structural typing</Term>-dir və JavaScript kodunun obyektlərdən əslində
          necə istifadə etdiyinə uyğundur: property oxuyaraq.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Tələblər">
            hədəfin hər məcburi property-si mənbədə assignable type ilə olmalıdır.
          </KeyItem>
          <KeyItem swatch="bg-muted" name="Artıqlar">
            hədəfin çəkmədiyi property-lər nəzərə alınmır, əgər mənbə təzə object literal deyilsə.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Excess property check">
            birbaşa type-lı yerə yazılan object literal-lar üçün ayrıca, lint-ə bənzər qayda. Type uyğunsuzluqlarını yox,
            typo-ları tutur.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Eyni property-ləri olan iki type, adlarından asılı olmayaraq, bir-birini əvəz edə bilər.',
            'Mənbədə hədəfdən çox property ola bilər; dəyişəndən mənimsədilən dəyər artıqlarını səssizcə saxlayır.',
            'Type-lı dəyişənə, parametrə və ya return-ə birbaşa yazılan object literal excess property check-dən keçir.',
            'Optional property olmaya bilər; varsa, type-ı uyğun olmalıdır.',
            'Az parametrli funksiya çox parametrli type-a sığır: artıq argument-lər sadəcə nəzərə alınmır. Daha çox məcburi parametri olan funksiya sığmır.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Excess check dəyişəndən keçəndə yox olur">
            Literal-ı əvvəlcə <Code>const</Code>-a köçür, typo artıq tutulmur, çünki dəyişən daha təzə deyil. Config
            obyektlərini type-ın məlum olduğu yerdə yerindəcə yaz və ya <Code>satisfies</Code> istifadə et.
          </Trap>
          <Trap title="Hamısı optional olan type-lar weak type-dır">
            Hədəfin bütün property-ləri optional-dırsa, TypeScript weak type check əlavə edir: mənbə, hətta dəyişəndən
            gəlsə də, onunla ən azı bir property bölüşməlidir. <Code>{'{ verbos: true }'}</Code>-nu tutan budur.
          </Trap>
          <Trap title="Adlar səni qorumur">
            <Code>string</Code> kimi elan olunmuş <Code>UserId</Code> və <Code>OrderId</Code> eyni type-dır. Onları
            fərqləndirmək lazımdırsa, kursun sonrakı branded type-lar dərsinə bax.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Class-lar da structural-dır: hansı sətirdə error var?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Cat-in string name-i var, Dog-un istədiyi də yalnız budur, ona görə 4-cü sətir compile olunur. 5-ci sətir Dog-un elan etmədiyi property-si olan təzə object literal-dır, ona görə excess property check işə düşür."
          />
          <Quiz
            question="Eyni typo iki dəfə: tsc nə deyir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="4-cü sətir təzə literal-dır, ona görə excess property check verbos-u tutur. 6-cı sətir dəyişən ötürür və bu check-i keçir, amma Opts-un yalnız optional property-ləri var: weak type. Onun heç bir property-sini bölüşməyən dəyər TS2559 ilə rədd olunur."
          />
          <Quiz
            question="Callback parametrləri: hansı mənimsətmələr alınmır?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="a ona verilən number-ı nəzərə almır, bu normaldır. b-yə Cb çağıranın heç vaxt ötürmədiyi ikinci argument lazımdır. c çağıranların number ötürdüyü yerdə string gözləyir."
          />
        </div>
      </Section>
    </Article>
  )
}
