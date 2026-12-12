import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "How rows are stored". Technical terms (heap, page, row, ctid, line pointer, slot, UPDATE,
 * VACUUM, snapshot, TOAST, fillfactor…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Cədvəl page-lərdən ibarət fayldır',
    caption:
      'CREATE TABLE diskdə boş fayl yaradır. Postgres onu 0-dan nömrələnən sabit 8 kB-lıq page-lərlə oxuyur və yazır. Cədvələ heap deyilir: row-lar harada yer varsa, ora düşür.',
  },
  {
    title: 'Row-lar page-ləri bir-bir doldurur',
    caption:
      'Hər row təxminən 1 kB mətn, üstəlik 24 baytlıq header və 4 baytlıq line pointer-dir. Bir page-ə yeddisi sığır, ona görə 20 row 0, 1 və 2-ci page-ləri tutur.',
  },
  {
    title: 'Üç page',
    caption:
      'pg_relation_size faylın baytla ölçüsüdür; 8192-yə bölünəndə 3 page verir. Bu cədvəlin hər scan-ı tək row-ları yox, bütöv page-ləri oxuyur.',
  },
  {
    title: 'ctid: page və slot',
    caption:
      'Hər row versiyasının ctid-i, fiziki ünvanı var: (page, line pointer). Row 7 page 0-da sonuncudur, row 8 page 1-də birinci, row 20 isə page 2-də altıncı.',
  },
  {
    title: 'UPDATE yeni versiya yazır',
    caption:
      'Postgres row-u heç vaxt yerində dəyişmir. UPDATE row 1-in tam yeni versiyasını yazır. Page 0-da hələ yer var idi, ona görə o, eyni page-in 8-ci slot-una düşür.',
  },
  {
    title: 'Row yerini dəyişdi',
    caption:
      'Row 1 indi (0,8)-dədir. Eyni id, eyni cədvəl, yeni ünvan: ctid row-u yox, row-un bir versiyasını göstərir.',
  },
  {
    title: 'Köhnə versiya hələ də oradadır',
    caption:
      'pageinspect xam page-i oxuyur. Slot 1 köhnə versiyanı saxlayır: onun xmax-ı təyin olunub (onu bir transaction əvəz edib), t_ctid-i isə (0,8)-dəki yenisini göstərir.',
  },
  {
    title: 'Sorğular bir versiya görür',
    caption:
      'count(*) bir row 1 tapır. Hər scan hər versiyanı öz snapshot-ı ilə yoxlayır və commit olunmuş transaction-ların əvəz etdiklərini keçir. Slot 1-i sonra VACUUM boşaldır.',
  },
  {
    title: 'Ünvandır, id deyil',
    caption:
      'ctid hər UPDATE-də və VACUUM FULL-dan sonra dəyişir. Onu storage-i başa düşmək üçün işlət, heç vaxt key kimi yox: əvəzinə primary key saxla.',
  },
]

export const legend = ['bu addımın nəticəsində', 'page, canlı row versiyası', 'yeni versiya, indicə yazılıb', 'ölü versiya, görünmür']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Cədvəl <Term>heap</Term>-dir: 8 kB-lıq <Term>page</Term>-lərdən ibarət fayl, row-lar isə heç bir sıra olmadan
          harada yer varsa, oraya qoyulur. Hər page <Term>line pointer</Term>-lər massivi ilə başlayır; row versiyasının
          ünvanı, <Term>ctid</Term>-i, page nömrəsi və line pointer-dir: <Code>(0,7)</Code>. Postgres bütöv page-ləri
          oxuyub yazır, ona görə sorğunun toxunduğu page sayı əsas xərcdir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Page">
            8 kB, hər oxuma, yazma və cache girişinin vahidi. 3 page-lik cədvəli scan etmək, nə qədər az row istəsən də, 3
            page oxumağa başa gəlir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Row versiyası">
            UPDATE yeni ctid ilə tam yeni versiya yazır və köhnəni əvəz olunmuş kimi işarələyir. Postgres row-u heç vaxt
            yerində redaktə etmir.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Ölü versiya">
            VACUUM slot-u boşaldana qədər page-ində qalır. Sorğular onu keçir, çünki o, artıq onların snapshot-ına
            görünmür.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'ctid (page, line pointer)-dir: row-un bir versiyasının fiziki ünvanı.',
            'UPDATE yeni versiya yazır; heç bir görünən sütun dəyişməsə belə ctid dəyişir.',
            'DELETE versiyanı yalnız ölü kimi işarələyir; yer VACUUM-dan sonra təkrar istifadə olunur, əvvəl yox.',
            'ctid-i heç vaxt saxlama və ya cache etmə: row-u yenidən tapmaq üçün primary key işlət.',
            'Daha geniş row-lar page başına daha az row və eyni sorğu üçün daha çox oxunacaq page deməkdir.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Row-ların sırası yoxdur">
            Heap heç bir sıra saxlamır. ORDER BY-sız SELECT adətən row-ları page sırası ilə qaytarır, ta ki UPDATE və ya
            VACUUM birini yerindən tərpədənə qədər. Buna heç vaxt güvənmə.
          </Trap>
          <Trap title="Böyük dəyərlər page-dən çıxır">
            Təxminən 2 kB-dan böyük dəyər sıxılır, hələ də böyükdürsə, ayrıca TOAST cədvəlində saxlanılır. Page-dəki row
            onda yalnız pointer saxlayır.
          </Trap>
          <Trap title="Update-lər cədvəli şişirdir">
            Hər UPDATE arxada ölü versiya qoyur. Tez-tez update olunan cədvəl VACUUM çatana qədər böyüyür. MVCC dərsi bunu
            göstərir.
          </Trap>
          <Trap title="Console nə göstərir">
            PostgreSQL 18-in psql çıxışı, nəticələr arasındakı boş sətirlər çıxarılıb. pageinspect superuser tələb edir,
            ona görə onu production-da yox, lokal server-də işlət.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.sql"
            question="Row 3 silinir, sonra row 21 əlavə olunur. Row 21 hara düşür?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="DELETE row 3-ün versiyasını yalnız ölü kimi işarələyir; onun page 0-dakı yeri VACUUM-a qədər təkrar istifadə olunmur. Insert row 20-dən sonra hələ yeri olan sonuncu page-ə, page 2-yə düşür. (\a və \t psql-in çılpaq dəyərlər yazmasını təmin edir.)"
          />
          <Quiz
            filename="predict.sql"
            question="Hər row-un ctid-ini sonra daha tez götürmək üçün cache etməyi təsdiqləyərdinmi?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="UPDATE row 5-in yeni versiyasını başqa yerə yazdı, ona görə cache-dəki (0,5) ünvanı indi heç bir sorğunun görmədiyi ölü versiyanı göstərir. Rədd et: primary key-i cache et, index onu bir neçə page oxumaqla tapır."
          />
          <Quiz
            filename="predict.sql"
            question="Eyni 20 row, 1 kB-lıq, amma fillfactor = 50 ilə. İndi neçə page?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="fillfactor 50 INSERT-in page-i yarıya qədər doldurub dayanmasını təmin edir, qalanını isə onun row-larının update-ləri üçün saxlayır. 4 kB-a cəmi 3 row sığır, ona görə 20 row 3 yox, 7 page tələb edir."
          />
        </div>
      </Section>
    </Article>
  )
}
