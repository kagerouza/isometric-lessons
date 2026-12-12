import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Tries". Technical terms (trie, node, root, prefix, end flag, insert, subtree, walk,
 * depth first, Set, O(L)…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Bir boş root',
    caption:
      'Trie hərfsiz tək bir node ilə başlayır. Hər node uşaqların map-ini saxlayır, növbəti hər hərf üçün bir uşaq, bir də sözün burada bitib-bitmədiyini deyən end flag.',
  },
  {
    title: 'insert car: üç yeni node',
    caption:
      'Root-un c uşağı yoxdur, ona görə insert birini yaradır, sonra onun altında a, onun da altında r. Hər hərf üçün bir node, hər biri root-dan bir addım uzaqda.',
  },
  {
    title: 'End flag sözü işarələyir',
    caption:
      'Son hərfdən sonra node.end = true olur. Söz heç yerdə saxlanmır: o, root-dan flag-i qoyulmuş node-a qədər olan hərflər yoludur.',
  },
  {
    title: 'cat c və a-dan yenidən istifadə edir',
    caption: 'insert("cat") mövcud c və a node-larından keçir, ona görə yalnız t yenidir. Ortaq prefix-li sözlər həmin prefix-in node-larını paylaşır.',
  },
  {
    title: 'cart car-dan böyüyür',
    caption:
      'cart c, a, r ilə gedir və r-in altına bir t əlavə edir. r öz end flag-ini saxlayır, ona görə trie indi bir budaqda həm car, həm cart saxlayır.',
  },
  {
    title: 'dog yeni budaq başladır',
    caption: 'Root-un altında d ilə başlayan heç nə yoxdur, ona görə dog hər üç hərfin pulunu ödəyir.',
  },
  {
    title: '13 hərf, 8 node',
    caption:
      'Cəmi 13 hərfi olan dörd sözə cəmi 8 hərf node-u lazımdır. Sözlər prefix-ləri nə qədər çox paylaşsa, trie bir o qədər çox qənaət edir, ona görə lüğətlərə və autocomplete-ə yaraşır.',
  },
  {
    title: 'complete("ca"): prefix-lə get',
    caption:
      'complete prefix-in hər hərfi üçün bir uşağa keçir: root, c, a. Trie-də neçə söz olmasından asılı olmayaraq bu, iki addımdır.',
  },
  {
    title: 'Subtree-ni gəz: car',
    caption:
      'ca ilə başlayan bütün sözlər a node-unun altında yaşayır. walk həmin subtree-ni depth first gəzir və end flag-i olan hər node-u yığır. Birincisi r-dir: car.',
  },
  {
    title: 'Əvvəlcə dərinə: cart',
    caption: 'r-dən çıxmazdan əvvəl walk onun uşağı t-yə girir və cart-ı tapır. Uşaqlar əlavə olunduqları sıra ilə gəzilir.',
  },
  {
    title: 'Sonra digər budaq: cat',
    caption: 'a-ya qayıdanda növbəti uşaq t-dir: cat. Subtree bitdi, üç söz walk sırası ilə çap olunur.',
  },
  {
    title: 'complete("cu"): c-nin altında u yoxdur',
    caption:
      'Gəzinti c-yə çatır, amma c-nin u uşağı yoxdur. node undefined olur və complete bircə sözə də baxmadan dərhal boş array qaytarır.',
  },
  {
    title: 'Qiymət prefix-in ardınca gedir',
    caption:
      'Axtarış prefix-in hər hərfi üçün bir addım, üstəgəl yığdığı subtree-nin ölçüsü qədərdir. Trie-nin başqa yerlərində saxlanan sözlərin sayı buna heç təsir etmir.',
  },
]

export const legend = ['indi gəzilən yol', 'yeni node', 'söz burada bitir', 'hərf node-u']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Trie</Term> (prefix ağacı) sözləri yol kimi saxlayır. Hər edge bir hərfdir, hər node “indiyə qədər
          yazılmış prefix”-dir, node-dakı flag isə bütöv sözün orada bitib-bitmədiyini deyir. Eyni cür başlayan sözlər
          eyni ilk node-ları paylaşır, ona görə <Code>ca</Code> ilə başlayan bütün sözləri tapmaq iki edge keçmək və
          sonra altındakı subtree-ni yığmaq deməkdir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Node">
            növbəti hərfdən uşaq node-a map, üstəgəl <Code>end</Code>. Node öz hərfini və ya sözünü saxlamır: hər ikisi
            ona aparan yoldan gəlir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="End flag">
            tam sözü işarələyir. Onsuz <Code>car</Code> ilə <Code>cart</Code>-ın prefix-i eyni görünərdi.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Walk">
            insert, has və complete root-dan başlayır və hər hərf üçün bir uşağa keçir. Onların qiyməti trie-də neçə söz
            olmasından yox, sözün uzunluğundan asılıdır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'insert və has O(L)-dir, burada L sözün uzunluğudur.',
            'Tamamlamaları yığmaq O(P + S)-dir: prefix-in uzunluğu P, üstəgəl onun altındakı subtree-nin ölçüsü S.',
            'Uğursuz prefix ilk çatışmayan hərfdə dayanır, çox vaxt bir-iki addımdan sonra.',
            'Yaddaş hər fərqli prefix üçün bir node-dur. Ortaq prefix-lər bir dəfə saxlanır; əlaqəsiz sözlər hər hərf üçün bir node tutur.',
            'Adi obyektdə saxlanan uşaqlar insert sırası ilə qayıdır, rəqəm key-lər istisna: onlar ədəd sırası ilə birinci gəlir. Əlifba sırası lazımdırsa, sırala.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Prefix söz deyil">
            <Code>card</Code> insert olunandan sonra c-a-r yolu mövcuddur, amma end flag-i false-dur. Yalnız yolun
            mövcudluğunu yoxlamaq heç vaxt insert etmədiyin sözləri göstərir.
          </Trap>
          <Trap title="Node başına obyektlər toplanır">
            Burada hər node iki JavaScript obyektidir. Böyük lüğət üçün bu, çoxlu kiçik allocation deməkdir; kompakt trie
            tək uşaqlı zəncirləri bir edge-də birləşdirir (radix tree) və ya uşaqları array-də saxlayır.
          </Trap>
          <Trap title="Simvollar həmişə hərf deyil">
            <Code>for…of</Code> string-i code point-lərlə gəzir, ona görə emoji və ya vurğulu hərf bir addımdır. Eyni
            görünən iki string fərqli ola bilər (é bir code point kimi və ya e üstəgəl vurğu kimi): əvvəlcə{' '}
            <Code>str.normalize()</Code> ilə normallaşdır.
          </Trap>
          <Trap title="Set kifayət edəndə">
            Yalnız “bu dəqiq söz varmı?” sualını verirsənsə, <Code>Set</Code> orta hesabla O(1)-də, xeyli az kodla cavab
            verir. Trie prefix-lər lazım olanda öz yerini qazanır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Neçə node yaranır (root-u saymadan)?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="to, tea, ted və ten t-ni paylaşır; tea, ted və ten te-ni paylaşır. Bu, t, o, e, a, d, n: altı node edir. in və inn i və n-i paylaşır, inn daha bir n əlavə edir: üç node. 6 + 3 = 9."
          />
          <Quiz
            question="İki sətir nə çap edir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="card insert olunandan sonra r-ə qədər yol var, amma onun end flag-i false-dur, ona görə has('car') false-dur. cards trie-nin sonundan çıxır, n undefined olur və optional chain false verir. car-ı insert etmək yalnız mövcud r node-unda flag-i dəyişir."
          />
          <Quiz
            question="Sözlər ab, a2, a1 sırası ilə insert olunur. Walk onları hansı sıra ilə tapır?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Obyekt üzərində for…in əvvəlcə tam ədədə bənzəyən key-ləri artan sıra ilə, sonra qalan string key-ləri insert sırası ilə verir. Ona görə a-nın uşaqları hansı sıra ilə əlavə olunmasından asılı olmayaraq 1, 2, b kimi çıxır."
          />
        </div>
      </Section>
    </Article>
  )
}
