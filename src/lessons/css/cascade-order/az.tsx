import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Who wins the cascade". Technical terms (cascade, declaration, origin, user-agent,
 * author, !important, layer, specificity, selector, style attribute, stylesheet…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Altı declaration, bir property',
    caption:
      'Link səhifədəki beş rule-a və brauzerin öz stylesheet-indəki bir rule-a uyğun gəlir, hər biri color təyin edir. Cascade birini seçmək üçün beş sual verir, həmişə eyni sıra ilə.',
  },
  {
    title: 'Filtr 1: origin',
    caption:
      'Hər declaration ya brauzerdən (user-agent), ya istifadəçidən, ya da səhifədən (author) gəlir. Adi declaration-larda author user-agent-i üstələyir, ona görə brauzerin link mavisi kənara düşür.',
  },
  {
    title: 'Filtr 2: importance',
    caption:
      '!important declaration-u ayrı, daha güclü qrupa keçirir. Yeganə important olan .hot-dur, ona görə layer-indən və selector-undan asılı olmayaraq bütün adi declaration-lar düşür.',
  },
  {
    title: 'Qırmızı, 2-ci filtrdə həll olundu',
    caption:
      'Bir namizəd qaldı, ona görə cascade burada dayanır. Layer, specificity və sıra heç soruşulmur. Namizədləri ayıran ilk filtr qərar verir.',
  },
  {
    title: '.hot-u götür',
    caption:
      'Class olmadan .hot artıq uyğun gəlmir, ona görə onun declaration-u yarışdan çıxır. Qalan beşi filtrlərdən yenidən, birincidən başlayaraq keçir.',
  },
  {
    title: 'Origin, sonra importance',
    caption:
      'Origin brauzerin mavisini yenə kənara atır. İndi heç bir declaration important deyil, ona görə importance-in ayıracağı heç nə yoxdur və dörd author declaration-u keçir.',
  },
  {
    title: 'Filtr 3: layer',
    caption:
      'Heç bir @layer-də olmayan stillər hər layer-i üstələyir. Burada ən güclü selector #go-dur, amma o base layer-indədir, ona görə specificity-yə baxılmamış düşür.',
  },
  {
    title: 'Filtr 4: specificity',
    caption:
      'a (0, 0, 1) xal alır; .btn və .cta (0, 1, 0). Bir class istənilən sayda type selector-u üstələyir, ona görə teal düşür, .btn ilə .cta isə bərabərdir.',
  },
  {
    title: 'Filtr 5: sıra',
    caption:
      'Origin, importance, layer və specificity eynidir: source-da sonra gələn declaration qalib gəlir. .cta .btn-dən sonradır, ona görə .btn düşür.',
  },
  {
    title: 'Mavi, 5-ci filtrdə həll olundu',
    caption:
      'Link mavidir. Sıranın söz haqqı yalnız ona görə oldu ki, ondan əvvəlki hər filtr .btn ilə .cta arasında bərabərlik verdi.',
  },
  {
    title: 'Səhifənin stylesheet-ini söndür',
    caption:
      'disabled = true bütün author declaration-larını birdən çıxarır. Brauzerin link rule-u, hər iki dəfə origin filtrində uduzmuşdu, indi tək qalıb.',
  },
  {
    title: 'Brauzerin default-u',
    caption:
      'rgb(0, 0, 238) default link rəngidir. User-agent declaration-ları həmişə iştirak edir; yalnız onları heç nə üstələməyəndə qalib gəlirlər.',
  },
  {
    title: 'Sıra ilə soruş, tez dayan',
    caption:
      'Origin və importance, sonra layer, sonra specificity, sonra sıra. Tək bir declaration saxlayan ilk sualda dayan. Style attribute layer-lərdən dərhal əvvəl yer alır.',
  },
]

export const legend = ['indi soruşan filtr', 'artıq soruşulmuş filtr', 'hələ yarışda', 'kənara düşüb', 'tətbiq olunur']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Brauzer hər element-in hər property-si üçün uyğun gələn bütün declaration-ları, həm öz stylesheet-indən,
          həm də səninkindən toplayır. Sonra onları sabit <Term>filtrlər</Term> ardıcıllığından keçirir. Hər filtr
          bir ölçüyə görə yalnız ən güclüləri saxlayıb növbətiyə ötürür. Tək declaration saxlayan ilk filtr qərar
          verir, ondan sonrakı filtrlər isə heç soruşulmur. id-li selector-un sadə <Code>a</Code>-ya uduza
          bilməsinin səbəbi budur: yarış specificity-yə növbə çatmamış, layer filtrində həll olundu.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Origin və importance">
            user-agent, user və author stylesheet-ləri, hər biri adi və <Code>!important</Code> olaraq bölünür. Adi
            author adi user-agent-i üstələyir; istənilən important declaration istənilən adi declaration-u
            üstələyir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Layer">
            author origin-in içində heç bir <Code>@layer</Code>-də olmayan declaration-lar layer-dəkiləri
            üstələyir, sonrakı layer-lər isə əvvəlkiləri. <Code>style</Code> attribute bundan dərhal əvvəl yoxlanır.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Specificity, sonra sıra">
            yalnız indiyə qədər bərabər qalan declaration-lar üçün: daha yüksək (a, b, c) xalı qalib gəlir, o da
            bərabərdirsə, source-da sonra gələn declaration qalib gəlir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Kənara düşüb">
            hansısa filtrdə uduzan declaration bu element və property üçün yoxa çıxır. Nə qədər spesifik və ya gec
            olsa da, sonrakı filtrdə geri qayıtmır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Sıra belədir: origin və importance, sonra element-ə bağlı stillər (style attribute), sonra layer, sonra specificity, sonra görünmə sırası.',
            'Adi declaration-lar üçün origin sırası: user-agent, sonra user, sonra author (author qalib gəlir). !important üçün tərsinə çevrilir: important user-agent important user-i, o da important author-u üstələyir.',
            'Cascade hər property üçün ayrıca işləyir. Bir rule eyni element-də color-u udub margin-i uduza bilər.',
            'Görünmə sırası bütün stylesheet-lər üzrə sayılır: sonrakı <style> və <link> element-ləri sonra gəlir.',
            'Heç bir declaration qalmasa, dəyər inheritance-dan və ya property-nin initial dəyərindən gəlir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Origin və importance bir filtrdir">
            Spec onları iki sual yox, səkkiz pilləli bir addım sayır. Bu yalnız user-agent və user{' '}
            <Code>!important</Code> declaration-ları üçün önəmlidir: onlar səhifənin öz important-larını üstələyir.
            Form-lar və accessibility ayarları bundan istifadə edir.
          </Trap>
          <Trap title="Style attribute məğlubedilməz deyil">
            Inline stillər səhifədəki hər selector-u üstələyir, amma yenə də adi declaration-lardır. Stylesheet-dəki
            bir <Code>!important</Code> onları üstələyir, çünki əvvəlcə importance soruşulur.
          </Trap>
          <Trap title="Specificity ilk sual deyil">
            Döyüşü udmaq üçün specificity-ni artırmaq yalnız ondan əvvəlki hər şey bərabər olanda işləyir. Layer-siz
            və ya important declaration-a qarşı heç bir selector kifayət qədər güclü deyil.
          </Trap>
          <Trap title="Konsol nəyi göstərir">
            <Code>getComputedStyle</Code> qalib dəyəri brauzerin həll etdiyi kimi qaytarır, ona görə adlı rənglər{' '}
            <Code>rgb()</Code> kimi gəlir. Nümunə headless Edge-də işləyir, orada ziyarət olunmamış link{' '}
            <Code>rgb(0, 0, 238)</Code>-dir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.html"
            question="Paragraph-ın style attribute-u var, stylesheet-də isə sadə p selector-u. Hansı rəng tətbiq olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Style attribute origin və importance-dən sonra yoxlanır. !important declaration importance filtrində qalib gəlir, ona görə style attribute-a növbə heç çatmır: qırmızı."
          />
          <Quiz
            filename="predict.html"
            question="Layer-dəki important declaration layer-siz, id-li adi declaration-a qarşı. Hansı rəng?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Importance layer və specificity-dən əvvəl gəlir. Layer-dəki p important-dır, #msg.note isə yox, ona görə #msg.note 2-ci filtrdə düşür: qırmızı."
          />
          <Quiz
            filename="predict.html"
            question="Hər paragraph hansı rəngdədir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Üç rule-un hamısı layer-siz author rule-dur. one üçün .box p və p.note hər ikisi (0, 1, 1) xal alır, ona görə sıra sonrakı p.note-u seçir: yaşıl. two üçün yalnız .box p (0, 1, 1) və p (0, 0, 1) uyğun gəlir; specificity sıradan əvvəl qərar verir: qırmızı."
          />
        </div>
      </Section>
    </Article>
  )
}
