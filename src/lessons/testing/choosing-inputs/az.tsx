import type { StepCopy } from '../../../components/LessonPlayer'
import {
  Article,
  Code,
  KeyItem,
  KeyList,
  LessonLink,
  Rules,
  Section,
  Term,
  Trap,
  Traps,
} from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Choosing inputs". Technical terms (boundary, edge case, happy path, off-by-one, test, input…)
 * stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Siyahı üçün səhifələr',
    caption:
      'pages() siyahıya 10-luq neçə səhifə lazım olduğunu deyir. Bölür, aşağı yuvarlaqlaşdırır və bir əlavə edir: əksər saylar üçün düzdür, iki növ input üçün səhvdir.',
  },
  {
    title: 'Happy path keçir',
    caption:
      '25 item-ə 3 səhifə, 7 item-ə 1 səhifə lazımdır. İkisi də diapazonun ortasından adi dəyərlərdir və ikisi də düsturun işlədiyi yerə düşür.',
  },
  {
    title: 'Kənarlardan input seç',
    caption:
      'Bug-lar davranışın dəyişdiyi yerdə toplanır: heç nə, bir, düz bölünən, ondan bir artıq və mənasız input. Edges suite hər birindən bir dəyər götürür.',
  },
  {
    title: 'Sıfır item',
    caption:
      'Boş siyahıya səhifə lazım deyil. floor(0 / 10) + 1 isə 1-dir, ona görə UI içi boş "səhifə 1 / 1" göstərərdi.',
  },
  {
    title: 'Bir item',
    caption:
      'Bir item, bir səhifə. Düzdür. Keçən edge case-ləri də saxlamağa dəyər: sonrakı dəyişikliyin poza biləcəyi davranışı bərkidirlər.',
  },
  {
    title: 'Düz bir dolu səhifə',
    caption:
      '10 item bir səhifəyə sığır, amma 10 / 10 düz 1-dir və düstur yenə bir əlavə edir: 2 səhifə, ikincisi boş. Off-by-one budur və onu yalnız düz bölünən say tapır.',
  },
  {
    title: 'Mənasız input',
    caption:
      '11 item-ə 2 səhifə lazımdır: düzdür. 0 ölçülü səhifə rədd olunmalıdır, amma JavaScript-də 5 / 0 Infinity-dir, ona görə pages() xəta atmaq əvəzinə Infinity qaytarır.',
  },
  {
    title: 'İki keçən test, üç bug',
    caption:
      'Happy path üç səhv cavabı olan kodda yaşıl idi. İstənilən input üçün əvvəlcə kənarları sırala: boş, bir, boundary, ondan bir artıq, ən böyük və yanlış.',
  },
]

export const legend = [
  'sınanmağı gözləyən input',
  'doğru deyən yoxlama',
  'bug / kodun qazanmadığı pass',
  'hələ işləməyib',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Diapazonun ortasından götürülən input-ların hamısı kodda eyni yoldan keçir, ona görə onların onu təxminən biri
          qədər sübut edir. Bug-lar davranışın dəyişdiyi yerdə yaşayır: <Term>boundary</Term>-lərdə. Hər input üçün
          cavabın dəyişməli olduğu yerləri tap və hər iki tərəfini test et, sonra mənasız input-ları əlavə et. İki happy
          path və üç edge test-i iyirmi happy path test-indən dəyərlidir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Sıfır və boş">
            item yoxdur, boş string, boş array. "Bir neçə" üçün yazılmış kod "heç biri" ilə çox vaxt qəribə iş görür:
            burada bir boş səhifə.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Bir">
            ən kiçik real hal. Bir dəfə işləyən loop, ilk və son elementi eyni olan siyahı.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Düz boundary-də və bir artıq">
            10 item bir dolu səhifədir, 11 isə iki. Off-by-one bug-lar yalnız düz bölünənlərdə və limitlərdə görünür.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Yanlış">
            sıfır, mənfi, NaN, səhv tip. Nə olmalı olduğuna qərar ver (throw, clamp, error qaytar) və onu test et, yoxsa
            dil sənin əvəzinə qərar verir: <Code>5 / 0</Code> <Code>Infinity</Code>-dir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Test yazmazdan əvvəl hər input-un kənarlarını sırala: boş, bir, boundary, ondan bir artıq, ən böyük, yanlış.',
            'Hər qaydanın iki tərəfini test et: aid olduğu ilk dəyəri və aid olmadığı son dəyəri.',
            'Adi dəyərləri qəsdən kənarlardan fərqli seç: 10 və 20 yox, 25 və 7.',
            'Yanlış input-un nə etməli olduğuna qərar ver və onu test et, Infinity və NaN-a buraxma.',
            'Case-lər cədvəlini (input, gözlənilən) işlət ki, kənar əlavə etmək bir sətir olsun və hər case hesabatda öz adını alsın.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="String-lərin də kənarları var">
            Boş, bir simvol, ardıcıl iki boşluq, əvvəldə və ya sonda boşluq, ASCII olmayan hərflər, emoji (iki UTF-16
            vahidi). 3-cü quiz onlardan biri haqqındadır.
          </Trap>
          <Trap title="Rəqəmlərin düşündüyündən çox kənarı var">
            0, −0, mənfi, kəsrlər, <Code>NaN</Code>, <Code>Infinity</Code>, <Code>Number.MAX_SAFE_INTEGER</Code>-dən
            böyük dəyərlər və təmiz yuvarlaqlaşmayan pul.
          </Trap>
          <Trap title="Qalanını generator tapsın">
            Kənarları əllə seçmək təsəvvür edə bildiyin bug-ları tapır.{' '}
            <LessonLink course="testing" slug="property-based">
              Property-based test-lər
            </LessonLink>{' '}
            ağlına gəlməyən yüzlərlə input-u sınayır.
          </Trap>
          <Trap title="Sayı yox, input-ları review et">
            On beş test-i olan AI suite-də çox vaxt on beş happy path olur. Review edərkən input sütununu oxu və 0-ı,
            1-i və limitləri axtar.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu test-i approve edərdinmi? 0-dan 120-yə qədər yaşlar, ikisi də daxil, etibarlıdır. Runner nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Üçü də keçir, funksiya isə iki ucda səhvdir: > 0 və < 120 etibarlı olan 0 və 120-ni rədd edir. Test-lər 30, −5 və 200 işlədir, hamısı limitlərdən uzaq. 0, 120, −1 və 121-i test et."
          />
          <Quiz
            filename="predict.js"
            question="last() son elementi qaytarmalıdır. Hansı case-lər keçir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Yalnız boş array keçir, o da təsadüfən: a[a.length] həmişə sondan bir sonradır, ona görə həmişə undefined-dir. Edge case-in bug-la razılaşması bir kənarın heç vaxt bəs etmədiyinin səbəbidir. Düzəliş a[a.length - 1]-dir."
          />
          <Quiz
            filename="predict.js"
            question="initials() ad qəbul edir. Hansı input-lar keçir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Yalnız adi ad. İki boşluq aralarında boş söz yaradır, boş string isə bir boş sözə bölünür; ''[0] undefined-dir, ona görə toUpperCase xəta atır. Boş sözləri filter et və boş adın nə qaytarmalı olduğuna qərar ver."
          />
        </div>
      </Section>
    </Article>
  )
}
