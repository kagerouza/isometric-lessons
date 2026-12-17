import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "What Array.prototype.sort does". Technical terms (sort, comparator, string, TimSort,
 * run, binary insertion, stable, UTF-16, undefined, hole, toSorted, merge sort…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Beş ədəd',
    caption: 'Arqumentsiz sıralanmaq üzrə olan ədədlər array-i. Çoxları 1 9 10 25 100 gözləyir.',
  },
  {
    title: 'Comparator yoxdur: string kimi müqayisə',
    caption:
      'Comparator olmadan sort() hər elementi string-ə çevirir və string-ləri lüğətdəki sözlər kimi, bir UTF-16 code unit-dən bir müqayisə edir. "100" "25"-dən əvvəl gəlir, çünki "1" "2"-dən əvvəldir.',
  },
  {
    title: 'Mətn kimi sıralandı',
    caption:
      '1, 10, 100, 25, 9: lüğət sırası düzdür, ədəd sırası yanlış. sort() nums-un özünü də sıraladı; kopya yox, eyni array-i qaytarır.',
  },
  {
    title: 'Comparator ədədləri müqayisə edir',
    caption:
      '(a, b) => a - b ilə sort sənin funksiyandan soruşur. Mənfi nəticə a-nı birinci qoyur, müsbət b-ni, 0 isə bərabər deməkdir. İndi 9 10-dan əvvəl gəlir.',
  },
  {
    title: 'Dörd nəfər, iki yaş',
    caption:
      'İndi obyektləri age üzrə sırala. İki cüt bərabərdir: Ann və Cy 30, Bob və Di 25 yaşındadır. Onların input sırası ilə nə baş verdiyinə bax.',
  },
  {
    title: 'Bob Ann-dan əvvələ keçir',
    caption:
      'Bu qədər qısa array-də run axtarışı olmur: V8 birbaşa binary insertion-a keçir və hər elementi özündən əvvəlki sıralı hissəyə yerləşdirir. Bob ilə Ann -5 verir, ona görə Bob qabağa keçir. Bir çağırış.',
  },
  {
    title: 'Cy Ann ilə bərabərdir və arxaya gedir',
    caption:
      'Cy üçün Bob, Ann içində binary search ortadan, Ann-dan başlayır. Cy ilə Ann 0 verir. Bərabərlikdə yeni element artıq yerləşdirilmişin arxasına gedir, ona görə Cy Ann-ın arxasına düşür. İndiyədək iki çağırış.',
  },
  {
    title: 'Di Bob-un arxasına girir',
    caption:
      'Axtarış Bob, Ann, Cy-ı yarıya bölür: Di ilə Ann -5-dir, ona görə sola bax; Di ilə Bob 0-dır, bərabərdir, ona görə Bob-dan sonra get. Dörd element üçün dörd çağırış.',
  },
  {
    title: 'Stable: bərabərlər sıralarını saxlayır',
    caption:
      'Bob hələ də Di-dən, Ann da Cy-dan əvvəldir, input-dakı kimi. ES2019-dan bəri spec sort-un stable olmasını tələb edir, ona görə əvvəl bir key, sonra başqa key üzrə sıralaya bilərsən.',
  },
  {
    title: 'Artıq sıralı: bir run',
    caption:
      '8 elementdən başlayaraq TimSort əvvəlcə run-ları, yəni artıq sırada olan hissələri axtarır. Sıralı array bir run-dır: 8 element üçün 7 müqayisə, heç nə yerindən tərpənmir və sort bitir.',
  },
  {
    title: 'sort əslində nədir',
    caption:
      'V8-də: TimSort, run-ları tapan və qısa hissələr (və 8 elementdən az bütöv array-lər) üçün binary insertion istifadə edən merge sort. Ən pis halda O(n log n), uzun sıralı input-da O(n), stable-dır və kopyanı yox, sənin array-ini yenidən düzür.',
  },
]

export const legend = ['yerləşdirilən element', 'string kimi müqayisə', 'sırada / run', 'hələ yerləşdirilməyib']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Code>Array.prototype.sort</Code> müqavilə və engine-dir. Spec-dəki müqavilə: comparator yoxdursa, elementlər
          string kimi müqayisə olunur; varsa, sənin funksiyan qərar verir; sort <Term>stable</Term>-dır;{' '}
          <Code>undefined</Code> və hole-lar sona gedir; array-in özü yenidən düzülür. Engine isə V8-də 7.0 versiyasından
          bəri <Term>TimSort</Term>-dur: artıq sırada olan <Term>run</Term>-ları tapır, qısalarını binary insertion ilə
          tamamlayır və run-ları merge edir. Node 26-da 8 elementdən az array run axtarışını keçir və yalnız binary
          insertion ilə sıralanır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Default sıra">
            <Code>String(a)</Code> ilə <Code>String(b)</Code>, UTF-16 code unit-lərə görə. Sözlər üçün düz, ədədlər
            üçün yanlışdır və locale-ı nəzərə almır.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Comparator">
            ədəd qaytarır: mənfi <Code>a</Code>-nı birinci qoyur, müsbət <Code>b</Code>-ni, 0 cari sıranı saxlayır.
            Ardıcıl olmalıdır: eyni cüt, hər dəfə eyni cavab.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Run">
            artıq artan (və ya ciddi azalan, TimSort onu tərsinə çevirir) hissə. 8 və daha çox elementli sıralı input bir
            run-dır və n − 1 müqayisəyə başa gəlir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Comparator yoxdursa, string müqayisəsidir: [10, 9, 1].sort() 1, 10, 9 verir.',
            'Artan ədədlər: (a, b) => a - b. Azalan: (a, b) => b - a. İnsanlar üçün sözlər: a.localeCompare(b).',
            'ES2019-dan bəri bütün engine-lərdə stable-dır: bərabər elementlər input sırasını saxlayır.',
            'sort array-i yenidən düzür və eyni array-i qaytarır. toSorted (ES2023) sıralı kopya qaytarır.',
            'undefined dəyərlər comparator çağırılmadan sona köçürülür, hole-lar isə onlardan sonra gedir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Boolean qaytaran comparator">
            <Code>{'(a, b) => a > b'}</Code> <Code>true</Code> və ya <Code>false</Code> qaytarır, onlar da 1 və 0
            olur. O heç vaxt “a birinci” demir, ona görə nəticə engine-in alqoritmindən asılıdır. Hazırkı V8-də array-i
            dəyişməz saxlaya bilər.
          </Trap>
          <Trap title="Ardıcıl olmayan comparator-lar">
            Təsadüfi və ya özü ilə ziddiyyət təşkil edən comparator (a b-dən əvvəl, b c-dən əvvəl, c a-dan əvvəl)
            sıranı implementation-defined edir. <Code>{'() => Math.random() - 0.5'}</Code> ilə qarışdırmaq bərabər
            paylanmır; Fisher–Yates istifadə et.
          </Trap>
          <Trap title="Etmədiyin kopyanı sıralamaq">
            <Code>const sorted = props.items.sort()</Code> <Code>props.items</Code>-ı da sıralayır. React state-də bu
            mutasiyadır. <Code>toSorted()</Code> və ya <Code>[...items].sort()</Code> istifadə et.
          </Trap>
          <Trap title="Saylar V8-ə aiddir">
            Buradakı comparator çağırış sayları Node 26-dan (V8 14.6) gəlir. Onlar TimSort-un necə işlədiyini göstərir,
            amma başqa engine və ya versiya comparator-u fərqli sayda çağıra bilər: Node 20 dörd nəfəri 4 yox, 5
            çağırışla sıralayırdı. Heç vaxt saya və ya çağırış sırasına güvənmə.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Sıralamadan sonra array necədir və comparator neçə dəfə çağırıldı?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="sort müqayisədən əvvəl undefined-ı və hole-ları kənara çıxarır: comparator-a yalnız 3, 1 və 2 çatır və binary insertion onları 3 çağırışla yerləşdirir. undefined onlardan sonra, hole isə ondan da sonra qoyulur, length isə 5 olaraq qalır."
          />
          <Quiz
            question="Birinci comparator boolean qaytarır. İki sətir nə çap edir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="true və false 1 və 0 olur, heç vaxt mənfi ədəd yox, ona görə sort-a heç vaxt a-nı b-dən əvvəl qoymaq deyilmir. Burada heç nə tərpənmir. a - b ilə comparator real cavablar verir və sort işləyir."
          />
          <Quiz
            question="Bu nə çap edir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="sort a-nı yenidən düzdü və a-nın özünü qaytardı, ona görə a === b. toSorted a-ya toxunmadı və yeni, azalan kopya qaytardı."
          />
        </div>
      </Section>
    </Article>
  )
}
