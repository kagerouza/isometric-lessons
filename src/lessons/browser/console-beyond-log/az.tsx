import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "The Console beyond console.log". Technical terms (Console, prompt, preview, node, scope,
 * module, snapshot…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Səhifə obyekti log edir',
    caption: 'app.js yüklənəndə cart-ı bir dəfə log edir. Console mesajı obyektin həmin andakı bir sətirlik preview-u ilə saxlayır: iki item, total 7.',
  },
  {
    title: 'Node seç, $0 al',
    caption: 'Elements-də node-a klik etmək (və ya sağ klik → Inspect) onu Console-da $0 edir. page.inspect() eyni şeyi DOM.setInspectedNode ilə edir.',
  },
  {
    title: '$0 əsl elementdir',
    caption: '$0 yazanda elementin özü çap olunur. Bu kopiya yox, canlı node-dur: mətnini oxu, metodlarını çağır və ya property dəyiş və səhifənin dəyişdiyini gör.',
  },
  {
    title: '$$ array kimi querySelectorAll-dur',
    caption: '$$(selector) əsl array qaytarır, ona görə .length, .map və .filter dərhal işləyir. O yalnız prompt-da var: səhifənin öz kodu onu çağıra bilməz.',
  },
  {
    title: 'Prompt səhifənin içində işləyir',
    caption: 'cart klassik script-in yuxarısında const ilə elan olunub, ona görə prompt onu adı ilə oxuya bilir. Console ayrı sandbox deyil: səhifənin global scope-unda evaluate edir.',
  },
  {
    title: 'Click cart-ı dəyişir',
    caption: 'Buy handler-i hər iki sahəni 0 edir. Heç nə log olunmur: yüklənmədən qalan mesaj köhnə preview-u ilə hələ də Console-da durur.',
  },
  {
    title: 'Preview snapshot-dur',
    caption: 'Yığılmış sətir hələ də items: 2 göstərir. O preview console.log işləyəndə götürülüb və heç vaxt yenilənmir, baxmayaraq ki göstərdiyi obyekt dəyişib.',
  },
  {
    title: 'Açmaq onu indi oxuyur',
    caption: '▶ oxuna klik et, DevTools property-ləri canlı obyektdən yenidən alır: 0 və 0. Yanındakı kiçik “i” ikonu da məhz bunu deyir: “value evaluated just now”.',
  },
]

export const legend = ['indi işdədir', 'sakit duran fayl, node və ya dəyər', 'prompt-un cavabı, indiki dəyər', 'köhnəlmiş preview']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Console bir paneldə iki şeydir. O, <Term>log</Term>-dur: səhifənin etdiyi hər <Code>console.log</Code> qısa
          preview ilə mesaj kimi ora düşür. Və o, <Term>prompt</Term>-dur: yazdığın şey səhifənin içində, onun global
          scope-unda, yalnız prompt-da olan bir neçə əlavə helper ilə işləyir. Console-un sürprizlərinin çoxu bu ikisini
          qarışdırmaqdan gəlir, ən çox da köhnə mesajı indiki halı göstərirmiş kimi oxumaqdan.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="$0">
            Elements-də seçilmiş node. <Code>$1</Code>-dən <Code>$4</Code>-ə qədər ondan əvvəl seçdiklərindir,{' '}
            <Code>$_</Code> isə prompt-un çap etdiyi son dəyər.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="$$ və $">
            <Code>$$(sel)</Code> əsl array qaytaran <Code>querySelectorAll</Code>-dur; <Code>$(sel)</Code> isə{' '}
            <Code>querySelector</Code> (səhifə jQuery kimi öz <Code>$</Code>-ını təyin etməyibsə).
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Səhifə dəyişənləri">
            global-lar və klassik script-lərin yuxarı səviyyəli <Code>const</Code>/<Code>let</Code>-ləri adı ilə
            oxunur. Module script-lər və bundle olunmuş app-lar özlərininkini gizli saxlayır.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Preview">
            yığılmış bir sətir mesaj log olunan andan qalan snapshot-dur. Onu açmaq obyekti indiki halında oxuyur.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Console-u oxumaq">
        <p>
          Mesaj canlı obyektə istinad və bir preview-dur. Preview heç dəyişmir; ▶-a klik edəndən sonra gördüyün
          property-lər məhz o an alınır və DevTools onların yanına “value evaluated just now” deyən kiçik “i” qoyur.
          Dəyəri olduğu kimi saxlamaq üçün kopiyasını log et: <Code>[...list]</Code>, <Code>{'{ ...obj }'}</Code>,{' '}
          <Code>structuredClone(obj)</Code> və ya <Code>JSON.stringify(obj)</Code>. Bilməyə dəyən başqa prompt
          helper-ləri: <Code>copy(value)</Code> dəyəri JSON kimi clipboard-a qoyur, <Code>console.table(rows)</Code>{' '}
          obyektlər array-ini sıralana bilən cədvəl kimi çəkir, <Code>monitorEvents($0, 'click')</Code> node-dakı hər
          event-i log edir, <Code>getEventListeners($0)</Code> onun handler-lərini siyahıya alır,{' '}
          <Code>queryObjects(Map)</Code> isə hər canlı Map-i tapır. Göz ikonu (Live expression) ifadəni saniyənin dörddə
          birindən bir yenidən işlədir, bir dəyəri izləyəndə log-lar səpməkdən yaxşıdır. Obyekt zamanla böyüyəndə alət
          heap snapshot-dur; bax{' '}
          <LessonLink course="debug" slug="heap-snapshots">
            Debugging kursuna
          </LessonLink>
          .
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Yığılmış log sətrinə log olunduğu andan qalan snapshot kimi bax; onu açmaq obyekti indiki halında göstərir.',
            'Dəyəri həmin sətirdə olduğu kimi görmək lazımdırsa kopiyasını log et (spread, structuredClone, JSON.stringify).',
            'Elements-də node seç və onu yenidən tapmaq üçün selector yazmaq əvəzinə $0 işlət.',
            'Elementləri saymaq, map və ya filter etmək istəyəndə $$(sel) işlət: o NodeList yox, array qaytarır.',
            'Prompt-un module-un və ya bundle-ın dəyişənlərini görəcəyini gözləmə; debug edərkən birini window-a çıxar və ya kodun içində dayan.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="“Console hələ də 2 deyir”">
            Yazılandan bir dəqiqə sonra oxuduğun log sətri köhnə xəbərdir. Quiz 3 bu səhv üzərində qurulmuş real PR-dır:
            preview <Code>items: 2</Code> göstərirdi, kod onu artıq 0 etmişdi və mövcud olmayan bug-ı düzəltmək üçün
            ikinci listener ship olunmaq üzrə idi.
          </Trap>
          <Trap title="Prompt-da ReferenceError">
            <Code>type="module"</Code> script-də və ya Vite, webpack bundle-ında yuxarı səviyyəli dəyişənlər global
            scope-da yox, module scope-da yaşayır. Kod adı açıq-aydın işlətsə də prompt <Code>is not defined</Code> deyir.
            Module-un içində breakpoint qoy, prompt onda həmin scope-da evaluate edəcək.
          </Trap>
          <Trap title="Console-un göstərdiyi">
            Nümunə localhost:5300-də xidmət olunan kiçik saytdır və headless Edge-də açılır. <Code>run.js</Code> onu
            DevTools pəncərəsinin işlətdiyi Chrome DevTools Protocol üzərindən idarə edir: <Code>page.inspect()</Code>{' '}
            <Code>DOM.setInspectedNode</Code>-dur, <Code>page.console()</Code> command-line API açıq olan{' '}
            <Code>Runtime.evaluate</Code>-dir (<Code>$0</Code> və <Code>$$</Code>-ı mövcud edən budur),{' '}
            <Code>expand()</Code> isə log olunmuş obyekt üzərində <Code>Runtime.getProperties</Code>-dir.{' '}
            <Code>browser ·</Code> ilə başlayan sətirlər səhifənin öz console mesajlarıdır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Eyni cart, amma app.js module kimi yüklənir. Prompt cart üçün nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Module-un yuxarı səviyyəli const-u prompt-un evaluate etdiyi global scope-a yox, module-a aiddir. Kod işləyir və 2 log edir; prompt adı görmür, ona görə xəta atır, typeof isə 'undefined' verir."
          />
          <Quiz
            filename="predict.js"
            question="Səhifə array-i, sonra onun kopiyasını log edir, sonra 'Milk' push edir. Hər mesajı açanda nə görünür?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Hər iki preview ['Tea'] deyir, çünki hər ikisi log anında götürülüb. Birincini açmaq orijinal array-i oxuyur və indi onda Milk var; kopiya isə heç nəyin dəyişmədiyi başqa array idi."
          />
          <Quiz
            filename="predict.js"
            question="Bu PR-ı təsdiq edərdinmi? Müəllif Buy-a klik edib, console-da cart {items: 2, total: 7} görüb və reset-in heç işləmədiyi qənaətinə gəlib."
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Xeyr. Handler reset-dən əvvəl log edir və preview həmin anda donub. Mesajı açmaq və ya cart.items-i soruşmaq 0 göstərir: reset işləyir. İkinci listener heç nəyi düzəltmir."
          />
        </div>
      </Section>
    </Article>
  )
}
