import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Testing failure paths". Technical terms (test, happy path, error, throw, catch, finally,
 * transaction, mock, validation…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Hər test üçün təzə bank',
    caption:
      'bank() iki hesab və transfer funksiyası qurur. Hər test onu çağırır, ona görə heç bir test başqasının pulunu görmür. transfer()-də iki bug var, ikisi də nəyinsə səhv getdiyi yollardadır.',
  },
  {
    title: 'Happy path işləyir',
    caption: 'ana-dan ben-ə 30 köçürmək 70 və 30 saxlayır. Test hər iki balansı yoxlayır və düzgün olaraq keçir.',
  },
  {
    title: 'Xəta atdı. Test keçir',
    caption:
      'Mövcud olmayan zed-ə 10 göndərmək xəta atır, ikinci argument-siz throws() isə istənilən xətanı qəbul edir. Test orada bitir. ana-ya heç kim baxmır.',
  },
  {
    title: 'Pul yoxlamadan əvvəl çıxdı',
    caption:
      'transfer() pulu əvvəlcə ana-dan götürür, yalnız sonra zed-in olmadığını görür. Throw onu dayandırır, amma debit artıq baş verib: ana-da 90 qalıb.',
  },
  {
    title: 'Yaşıl, amma heç soruşulmayıb',
    caption:
      'Hər iki test keçir. Heç biri xətanın arxada nə qoyduğunu yoxlamır və heç bir test mənfi məbləğ göndərmir. Happy path bug-ların ən az olduğu yerdir.',
  },
  {
    title: 'Hansı xəta olduğunu yoxla',
    caption:
      'Failure-path test-i throws()-a validation obyekti ötürür: mesaj dəqiq “no account: zed” olmalıdır. Elədir, bu hissə keçir. İndi test davam edir.',
  },
  {
    title: 'Arxada nə qaldığını yoxla',
    caption:
      'Xətadan sonra hər iki balans toxunulmamış olmalıdır. ana-da 100 yox, 90 var: expected { ana: 100, ben: 0 }, got { ana: 90, ben: 0 }. Birinci bug tutuldu.',
  },
  {
    title: 'Heç kimin yoxlamadığı input-u yoxla',
    caption:
      '−50 göndərmək rədd edilməlidir. transfer() onu qəbul edir: ana 50 artır, ben mənfiyə düşür. throws() heç bir exception görmür və fail olur.',
  },
  {
    title: 'Nəyisə dəyişməzdən əvvəl hər şeyi yoxla',
    caption:
      'Hər ikisinin düzəlişi: əvvəlcə məbləği və hər iki hesabı yoxla, sonra pulu köçür. Funksiyanın ata biləcəyi hər xəta üçün onun hansı xəta olduğunu və hansı state qoyduğunu test et.',
  },
]

export const legend = [
  'indi işləyir',
  'dayanıqda olan balans',
  'düzünü deyən yoxlama',
  'xətanın qoyduğu ziyan / kodun qazanmadığı pass',
  'heç yoxlanmayıb',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Kod happy path boyunca yazılır və sınanır, ona görə işlədiyi yer də oradır. <Term>Failure path</Term>-lər (pis
          input, olmayan record, xəta atan dependency, timeout) nadir işləyir və onların bug-ları başqadır: səhv xəta,{' '}
          <Code>null</Code>-a udulmuş xəta, yarımçıq qalıb geri qaytarılmayan iş, heç bağlanmayan connection.
          Failure path-in test-i üç şeyi yoxlamalıdır: fail olduğunu, necə fail olduğunu və arxada nə qoyduğunu.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="İstənilən xəta olar">
            ikinci argument-siz <Code>assert.throws(fn)</Code> istənilən xətada keçir, typo-dan gələn{' '}
            <Code>TypeError</Code> da daxil. Hansı xəta olduğunu de: class, mesaj regex-i, validation obyekti və ya
            funksiyası.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Yarımçıq">
            xəta atan yoxlamadan əvvəl edilən yazı, debit və ya yaradılan fayl. Xətadan sonra state-in tam əvvəlki kimi
            olduğunu assert et.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Udulmuş">
            <Code>null</Code> qaytaran və ya log yazıb davam edən <Code>catch</Code>. Çağıran xətanı uğurdan ayıra
            bilmir; <Code>assert.rejects</Code> bunu göstərir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Sızan">
            xətadan əvvəl açılıb yalnız happy path-də bağlanan connection, lock, timer və ya fayl handle-ı. Onu{' '}
            <Code>finally</Code>-də bağla və sonra sayını test et.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Funksiyanın ata biləcəyi hər xəta üçün onu işə salan test yaz.',
            'assert.throws / assert.rejects-ə ikinci argument ötür: error class, mesaj regex-i və ya validation obyekti.',
            'Xətadan sonra state-i assert et: balanslar, row-lar, fayllar və sayğaclar tam əvvəlki kimidir.',
            'Yalnız işləməli olan input-ları yox, rədd edilməli olanları da test et (mənfi, boş, çox uzun, səhv tip).',
            'null və ya default qaytaran catch üçün çağıranın nəyinsə səhv getdiyini yenə də bildiyini göstərən test lazımdır.',
            'Resursların xəta yolunda da buraxıldığını yoxla: açıq connection-lar, lock-lar, timer-lər.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Argument-siz toThrow()">
            Jest-in və Vitest-in <Code>expect(fn).toThrow()</Code>-u argument-siz assert.throws ilə eynidir: istənilən
            xəta keçir. AI-ın yazdığı test-lər bu formanı daim işlədir. Test-in hansı xətanı gözlədiyini soruş.
          </Trap>
          <Trap title="Dəyişiklikdən sonra gələn validation">
            Nümunədəki bug sıra bug-ıdır: əvvəl debit, sonra yoxlama. Database-də addımları transaction-a bük ki, xəta
            hamısını rollback etsin; yaddaşda isə nəyisə dəyişməzdən əvvəl hər şeyi yoxla.
          </Trap>
          <Trap title="Heç vaxt fail olmayan mock-lar">
            Həmişə resolve olan mock dependency bütün failure path-ləri test olunmaz edir. Double-a xəta atmaq, timeout
            olmaq və ya pis data qaytarmaq imkanı ver və hər birini test et.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə Node 20-də node:test ilə işləyir. Bank yaddaşda yaşayır, bank() onu hər test üçün yenidən qurur.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Birinci test-i approve edərdinmi? parseQty(-5) üçün xəta halını əhatə edir. Nə çap olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. parseQty(-5) xəta atır, amma atmaq üçün yazıldığı RangeError-u yox: -5 rəqəmdir, ona görə input.trim funksiya deyil və TypeError ilə çökür. Argument-siz throws() bunu qəbul edir. İkinci test mesajı yoxlayır və real xətanı göstərir."
          />
          <Quiz
            filename="predict.js"
            question="signup() request çökməsin deyə xətaları tutur. Nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="catch database xətasını null-a çevirir, promise resolve olur və assert.rejects fail olur: Missing expected rejection. Çağıran null-u yoxlamalıdır və heç nə ona səbəbi demir. Xətanı burax və ya nəyin səhv getdiyini deyən nəticə qaytar."
          />
          <Quiz
            filename="predict.js"
            question="exportCsv() connection açır və qayıtmazdan əvvəl bağlayır. Nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Boş export c.close()-dan əvvəl xəta atır, ona görə connection açıq qalır: expected 0, got 1. Server-də hər uğursuz export bir connection da sızdırardı. Onu finally blokunda bağla."
          />
        </div>
      </Section>
    </Article>
  )
}
