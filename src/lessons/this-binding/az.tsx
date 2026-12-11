import type { StepCopy } from '../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../components/Prose'
import { Quiz } from '../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for the this-binding lesson. Technical terms (this, call site, strict mode,
 * call/apply/bind, arrow function, scope…) stay in English, as do code and scene labels.
 */

export const steps: StepCopy = [
  {
    title: 'this hər çağırışda təyin olunur',
    caption:
      'who this.name-i oxuyur, bəs this hansı obyektdir? who-nun harada yazıldığı yox, hər dəfə call site həll edir. ?. sayəsində undefined halı xəta atmır, çap olunur.',
  },
  {
    title: 'Default: adi çağırış',
    caption:
      'who()-da nöqtədən əvvəl heç nə yoxdur, call/bind/new da yoxdur. Strict mode-da və modullarda this undefined-dır. (Sloppy script-lərdə globalThis olardı.)',
  },
  {
    title: 'Implicit: nöqtədən əvvəlki obyekt',
    caption:
      'cat.who() funksiyanı cat vasitəsilə çağırır, ona görə this cat-dir. Funksiya əvvəlkinin eynisidir; yalnız call site dəyişdi.',
  },
  {
    title: 'Explicit: call this-i özü verir',
    caption:
      'call və apply funksiyanı bir dəfə işə salır, birinci arqumenti this kimi götürür. dog-un who metodu yoxdur və ona ehtiyac da yoxdur.',
  },
  {
    title: 'bind yeni funksiya yaradır',
    caption: 'who.bind(dog) heç nəyi çağırmır. this-i həmişəlik dog-a bağlanmış yeni funksiya qaytarır.',
  },
  {
    title: 'Bağlanmış this-i dəyişmək olmur',
    caption:
      'Bound funksiyada .call(cat) this-ə təsir etmir. Bound funksiya who-nu həmişə dog ilə çağırır, ona görə yenə dog çap edir.',
  },
  {
    title: 'new: təzə obyekt',
    caption:
      'new boş obyekt yaradır, Pet-i this həmin obyektə yönəlmiş halda işə salır və onu qaytarır. this.name = name yeni obyektə yazır.',
  },
  {
    title: 'owl.later() implicit çağırışdır',
    caption: 'later-in içində this owl-dur. later arrow function yaradıb qaytarır.',
  },
  {
    title: 'Arrow-ların öz this-i yoxdur',
    caption:
      'Arrow adi qaydada çağırılır, amma bunun fərqi yoxdur. Arrow yazıldığı scope-un this-ini işlədir: later-in, orada isə this owl idi.',
  },
  {
    title: 'cat.who sadəcə dəyərdir',
    caption: 'cat.who-nu çağırmadan oxumaq obyektdən ayrılmış funksiyanı verir. cat-ə aid heç nə onunla birlikdə run-a keçmir.',
  },
  {
    title: 'İtirilmiş this',
    caption:
      'run fn()-i nöqtəsiz çağırır: default qayda, ona görə this undefined-dır. Metodları callback kimi ötürəndə yaranan bug məhz budur.',
  },
  {
    title: 'Hazırdır',
    caption:
      'this-i tapmaq üçün call site-a bax: new? call, apply və ya bind? nöqtədən əvvəl obyekt? Heç biri deyilsə, undefined. Arrow-lar bu sualı ötürüb xarici this-i işlədir.',
  },
]

export const legend = ['call site / qayda / this', 'obyekt', 'undefined']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Code>this</Code> mənbə kodda görünən dəyişən deyil. O, hər adi funksiya çağırışının ötürdüyü gizli
          arqumentdir və dəyərini <Term>call site</Term> həll edir. Eyni funksiya hər çağırışda fərqli{' '}
          <Code>this</Code> görə bilər. Nümunə strict mode-u nəzərdə tutur: ES modullarında, class-larda və{' '}
          <Code>'use strict'</Code> ilə başlayan istənilən faylda elə bu rejim olur.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Default">
            <Code>f()</Code> kimi adi çağırış. Strict kodda <Code>this</Code> <Code>undefined</Code>-dır, sloppy
            klassik script-də isə <Code>globalThis</Code>.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Implicit">
            <Code>obj.f()</Code> və ya <Code>obj['f']()</Code>. <Code>this</Code> çağırış anında nöqtədən əvvəlki
            obyektdir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Explicit">
            <Code>f.call(x)</Code> və <Code>f.apply(x)</Code> bir çağırış üçün <Code>x</Code>-i ötürür.{' '}
            <Code>f.bind(x)</Code> həmişə <Code>x</Code>-i işlədən yeni funksiya qaytarır.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="new">
            <Code>new F()</Code> <Code>F.prototype</Code>-a bağlı təzə obyekt yaradır, <Code>F</Code>-i{' '}
            <Code>this</Code> həmin obyekt olmaqla işə salır və onu qaytarır, əgər <Code>F</Code> başqa obyekt
            qaytarmırsa.
          </KeyItem>
        </KeyList>
        <p className="mt-6">
          <Term>Arrow function</Term>-lar bu dörd qaydanın heç birinə tabe deyil. Onların öz <Code>this</Code>-i yoxdur,
          ona görə arrow-un içindəki <Code>this</Code> hər hansı başqa dəyişən kimi əhatə edən scope-da axtarılır. call,
          apply və bind onu dəyişə bilmir.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Tərifi yox, call site-ı tap. Funksiyanın harada yazılması onun this-i barədə heç nə demir (arrow deyilsə).',
            'Bu ardıcıllıqla yoxla: new ilə çağırılıb? Onda yeni obyekt. Bind olunub və ya call/apply ilə çağırılıb? Onda həmin dəyər. obj.f() kimi çağırılıb? Onda obj. Əks halda undefined (sloppy script-lərdə globalThis).',
            'new bind-dan güclüdür: bound funksiyaya new tətbiq etsən də, yenə təzə obyekt alırsan.',
            'Arrow this-i yarandığı yerdən götürür və necə çağırılmasından asılı olmayaraq onu saxlayır.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Metodu callback kimi ötürmək">
            <Code>setTimeout(obj.method, 0)</Code>, <Code>arr.map(obj.method)</Code> və{' '}
            <Code>button.addEventListener('click', obj.method)</Code> hamısı obyektdən ayrılmış funksiyanı ötürür. <Code>this</Code>-i
            sonra onu kim çağırırsa, o həll edir. <Code>obj.method.bind(obj)</Code> və ya{' '}
            <Code>{'() => obj.method()'}</Code> kimi bükücü arrow ilə düzəlt.
          </Trap>
          <Trap title="Obyekt metodu kimi arrow function-lar">
            <Code>{"{ name: 'a', say: () => this.name }"}</Code> obyekti görmür. Arrow <Code>this</Code>-i obyekt
            literal-ının ətrafındakı koddan götürür, ES modulunda isə bu <Code>undefined</Code>-dır.
          </Trap>
          <Trap title="İç-içə adi funksiyalar this-i itirir">
            Metodun içində <Code>function () {'{}'}</Code> callback-i adi qaydada çağırılır, ona görə metodun{' '}
            <Code>this</Code>-i qaydasında olsa da, callback-in <Code>this</Code>-i <Code>undefined</Code>-dır. Daxili
            callback-lər üçün arrow işlət.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Daxili callback-lər (strict mode): nə çap olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="map adi funksiyanı this-siz çağırır, ona görə o undefined alır. Arrow-un öz this-i yoxdur və arrow()-un this-ini, yəni timer-i işlədir."
          />
          <Quiz
            question="Klassik script kimi işlədilir (modul yox): nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Hər ikisi adi çağırışdır, ona görə default qayda tətbiq olunur. Sloppy kod undefined this-i globalThis ilə əvəz edir; strict kod onu undefined saxlayır. ES modulunda hər ikisi strict-dir və sətir false undefined çap edir."
          />
          <Quiz
            question="new ilə bind: nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="new bind-dan üstündür. Bağlanmış this nəzərə alınmır, Tag.prototype-a bağlı təzə obyekt yaranır və Tag name-i ona yazır."
          />
        </div>
      </Section>
    </Article>
  )
}
