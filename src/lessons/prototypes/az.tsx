import type { StepCopy } from '../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Trap, Traps } from '../../components/Prose'
import { Quiz } from '../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for the prototypes lesson. Technical terms (prototype, prototype chain,
 * [[Prototype]], class, extends, constructor, instance, property, lookup…) stay in English,
 * as do code and scene labels.
 */

export const steps: StepCopy = [
  {
    title: 'class zəncir qurur',
    caption:
      'Hər class metodlarını saxlayan bir prototype obyekti yaradır. extends Dog.prototype-u Animal.prototype-a bağlayır və hər adi zəncir Object.prototype-da, sonra null-da bitir.',
  },
  {
    title: "new Dog('Rex')",
    caption:
      'new [[Prototype]]-u Dog.prototype olan boş obyekt yaradır, sonra constructor-ları işlədir. this.name = name name-i birbaşa rex-in üstünə qoyur: bu, own property-dir.',
  },
  {
    title: 'rex.name',
    caption: 'Hər lookup obyektin özündən başlayır. name own property-dir, ona görə ilk dayanacaqda tapılır.',
  },
  {
    title: 'rex.bark: rex-də yoxdur',
    caption: 'rex-də bark yoxdur. Engine təslim olmur, [[Prototype]] keçidi ilə növbəti obyektə keçir.',
  },
  {
    title: 'rex.bark: Dog.prototype-da tapıldı',
    caption: 'İkinci dayanacaqda var. Metod hər Dog-a kopyalanmır, hamısı onu bölüşür.',
  },
  {
    title: 'rex.speak: iki dəfə yoxdur',
    caption: 'Nə rex-də, nə Dog.prototype-da. Lookup yoluna davam edir.',
  },
  {
    title: 'rex.speak: Animal.prototype-da tapıldı',
    caption:
      'İki səviyyə yuxarıda tapıldı, amma this = rex ilə, yəni lookup-ın başladığı obyektlə çağırılır. Bir metod hər instance-a belə xidmət edir.',
  },
  {
    title: 'rex.toString',
    caption: 'Üç dəfə yoxdur, sonra Object.prototype-da var. Hər adi obyekt built-in metodlarını buradan alır.',
  },
  {
    title: 'rex.fly: zəncir bitir',
    caption:
      'Gediş heç nə tapmadan null-a çatdı, ona görə nəticə undefined-dır. Hələ xəta yoxdur; xətanı rex.fly() çağırışı atardı.',
  },
  {
    title: 'Hazırdır',
    caption:
      'Oxuma zəncir boyu ilk uyğunluğa və ya null-a qədər gedir. Metodlar prototype-larda bir dəfə yaşayır; instance-lar yalnız öz datalarını saxlayır.',
  },
]

export const legend = ['instance', 'Dog.prototype', 'Animal.prototype', 'Object.prototype']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Hər obyektin başqa bir obyektə və ya <Code>null</Code>-a gizli keçidi var: <Code>[[Prototype]]</Code>.
          Property-ni oxumaq açarı tapana qədər bu zəncir boyu gedir. JavaScript-də runtime-da class şablonları yoxdur;
          işi başqa obyektlərə həvalə edən obyektlər var.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Own property-lər">
            instance-ın üstünə yazılan data, adətən constructor tərəfindən (<Code>this.name = name</Code>).
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Prototype obyektləri">
            <Code>Dog.prototype</Code> class gövdəsində təyin olunan metodları saxlayır və hər instance onları bölüşür.
          </KeyItem>
          <KeyItem swatch="bg-[#334155]" name="Yolun sonu">
            <Code>Object.prototype</Code> (toString, hasOwnProperty, …), sonra isə <Code>null</Code>.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Oxuma əvvəlcə obyektin özünə, sonra növbə ilə hər prototype-a baxır və ilk uyğunluğu qaytarır, null-a çatanda isə undefined.',
            <>
              Zəncirin istənilən yerində tapılan metod <Code>this</Code> ilkin obyekt olmaqla çağırılır.
            </>,
            'Yazma (obj.x = 1) həmişə own property yaradır və ya dəyişir. Setter vasitəsilə olmasa, heç vaxt prototype-a yazmır.',
            <>
              <Code>class</Code> və <Code>extends</Code> eyni keçidlərin üstündəki sintaksisdir:{' '}
              <Code>Object.getPrototypeOf(Dog.prototype) === Animal.prototype</Code>.
            </>,
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Prototype-lar canlıdır">
            Prototype-u dəyişmək ondan miras alan hər obyekti dərhal dəyişir, dəyişiklikdən əvvəl yaradılanlar da daxil
            olmaqla.
          </Trap>
          <Trap title="Yazma yeniləmir, shadowing edir">
            Miras alınmış metodun içindəki <Code>this.count++</Code> count-u prototype-dan oxuyur, sonra instance-ın
            üstünə yeni own property yazır. Prototype-dakı dəyər olduğu kimi qalır.
          </Trap>
          <Trap title="Uzun zəncirlər lookup-a başa gəlir">
            Hər tapılmama daha bir addımdır. Engine-lər sabit formalar üçün bunu yaxşı cache-ləyir, amma runtime-da
            prototype-u dəyişmək (<Code>Object.setPrototypeOf</Code>) bu cache-ləri atır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Canlı prototype-lar: nə çap olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="o-nun öz greet-i yoxdur, ona görə hər çağırış onu proto-da axtarır, proto isə artıq yeni funksiyanı saxlayır."
          />
          <Quiz
            question="Shadowing: üç dəyər nədir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="this.count++ zəncir vasitəsilə 0 oxuyur, sonra count = 1-i child-ın own property-si kimi yazır. base-ə toxunulmur."
          />
          <Quiz
            question="class əslində nədir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="class constructor funksiyasıdır. extends iki zənciri bağlayır: instance-lar üçün Dog.prototype → Animal.prototype, static üzvlər üçün Dog → Animal. instanceof rex-in zəncirində Animal.prototype-u axtarır."
          />
        </div>
      </Section>
    </Article>
  )
}
