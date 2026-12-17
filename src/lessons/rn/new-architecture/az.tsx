import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "The New Architecture". Technical terms (bridge, JSI, host object, TurboModule, Fabric,
 * native module, JSON, queue, callback…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Native kod',
    caption:
      'App-ın içində ekranın enini bilən native kod (Swift, Kotlin, C++) var. JavaScript onu birbaşa çağıra bilmir; çağırışı nəsə o tərəfə daşımalıdır.',
  },
  {
    title: 'Köhnə bridge: mesaj',
    caption:
      'Köhnə arxitektura hər çağırışı JSON mesajına çevirir, queue-yə qoyur və queue-ni paketlərlə o tərəfə göndərirdi. JS native object-lərə heç toxunmurdu.',
  },
  {
    title: 'Çağırış boş qayıdır',
    caption:
      'Çağırış native kod işləməmiş dərhal qayıdır. Növbəti sətirdə width hələ undefined-dir: cavab yalnız sonra, başqa mesaj kimi gələ bilər.',
  },
  {
    title: 'Cavab sonra gəlir',
    caption:
      'Cavab sonrakı task-da qayıdır və callback width-i 390 edir. Hər bridge çağırışı belə idi: async, serialise olunmuş, paketlərlə.',
  },
  {
    title: 'JSI: sadəcə çağırış',
    caption:
      'New Architecture JSI işlədir: native kod JS engine-ə host object kimi açılır. JS funksiyanı çağırır və cavabı elə həmin sətirdə alır. JSON yox, queue yox.',
  },
  {
    title: 'Modulu axtarmaq',
    caption:
      'TurboModule-lar JSI ilə əlçatan native modullardır. TurboModuleRegistry.get modulu, app-da o adda modul yoxdursa null qaytarır.',
  },
  {
    title: 'getEnforcing throw edir',
    caption:
      'getEnforcing isə mesajda modulun adı ilə throw edir. Onu app-ın onsuz işləyə bilmədiyi modullar üçün işlət ki, çatışmayan modul yüklənəndə açıq-aşkar düşsün.',
  },
  {
    title: 'Nə dəyişdi',
    caption:
      'Eyni native kod, keçməyin iki yolu. Bridge hər çağırışda serialise, queue və gözləmə tələb edirdi; JSI bir funksiya çağırışıdır. React Native 0.89 default olaraq New Architecture işlədir.',
  },
]

export const legend = [
  'yolda olan çağırış və ya mesaj',
  'sakit / gözləyir',
  'cavab verildi / düzəliş',
  'hələ cavab yoxdur / çatışmır',
  'boş',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          JavaScript və native kod ayrı dünyalarda yaşayır. <Term>Köhnə bridge mesaj göndərirdi</Term>: hər çağırış
          JSON-a çevrilir, queue-yə düşür, paketlərlə o tərəfə gedir və sonra başqa mesajla cavablanırdı.{' '}
          <Term>New Architecture JSI işlədir</Term>: native object-lərin JS engine-in içində görünməsinə imkan verən C++
          interfeysi. Belə ki, JS onları funksiya kimi çağıra və modul icazə verirsə cavabı həmin sətirdə ala bilir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Bridge">
            yalnız async, hər arqument serialise olunur, çağırışlar paketlənir. “Bunu saxla” üçün yaxşıdır, “dəyəri indi
            ver” və ya hər frame-də çağırılan şey üçün yavaşdır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="JSI">
            C++ host object-lərinə birbaşa çağırış. TurboModule-lar (native modullar) və Fabric (renderer) onun üzərində
            qurulub. Modullar sinxron metodlar aça və ilk axtarışda lazy yüklənə bilər.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Axtarış">
            <Code>TurboModuleRegistry.get(name)</Code> modulu və ya <Code>null</Code> qaytarır;{' '}
            <Code>getEnforcing(name)</Code> modul yoxdursa throw edir. Köhnə <Code>NativeModules.X</Code>{' '}
            <Code>undefined</Code> verir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'App-ın onsuz işləyə bilmədiyi modul üçün getEnforcing işlət ki, çatışmayan modul ödəniş zamanı yox, yüklənəndə düşsün.',
            'İstəyə bağlı modullar üçün get işlət və nəyisə çağırmazdan əvvəl null-u yoxla.',
            'JSI olsa belə native modulu hər frame-də və ya siyahının hər sətri üçün çağırma: hər çağırış yenə də C++-a keçir.',
            'Sinxron native çağırışlar işləyərkən JS thread-i bloklayır; onları qısa saxla, yavaş işi async et.',
            'Köhnə bridge üçün yazılmış kitabxana uyğunluq qatı ilə işləyə bilər; əlavə etməzdən əvvəl New Architecture-ı dəstəklədiyini yoxla.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="null hələ xəta deyil">
            <Code>get()</Code>-in <Code>null</Code> qaytarması sonra, ilk metod çağırışında, modulun adını çəkməyən
            TypeError ilə düşür (quiz 1).
          </Trap>
          <Trap title="Bridge üçün yazılmış kod">
            Async bridge çağırışından dərhal sonra dəyəri oxuyan kod cavabı yox, default dəyəri alırdı (quiz 2).
            Callback və promise ilə dolu köhnə kod çox vaxt işə görə yox, buna görə belə formadadır.
          </Trap>
          <Trap title="Console nə göstərir">
            Bridge və JSI nümunədə modelləşdirilib: Jest altında native tərəf, C++ və keçiləcək thread yoxdur.{' '}
            <Code>TurboModuleRegistry</Code> və <Code>NativeModules</Code> React Native 0.89-un real JavaScript-idir,
            test setup-ı ilə; o, bir neçə mock modul qeydə alır, quiz-lərdəkiləri isə yox.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.jsx"
            question="Bu pull request-i approve edərdinmi? O, wallet-i Biometrics TurboModule-u ilə açır, app-da isə belə modul qeydə alınmayıb. Nə baş verir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. get() null qaytardı, ona görə çağırış Biometrics-i heç çəkməyən TypeError ilə düşür. getEnforcing('Biometrics') başlanğıcda modulun adı ilə throw edərdi; modul istəyə bağlıdırsa, null-u yoxla və başqa yol göstər."
          />
          <Quiz
            filename="predict.jsx"
            question="Köhnə bridge üçün yazılmış kod, dərsdəki kimi modelləşdirilib: eni istədikdən dərhal sonra oxuyur. Neçə sütun düzür?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="0. Cavab sonrakı task-da gəlir, ona görə növbəti sətir işləyəndə width hələ 0-dır. Bridge ilə cavaba ehtiyacı olan hər şey callback-in içinə getməli idi."
          />
          <Quiz
            filename="predict.jsx"
            question="App-da Camera modulu yoxdur. Köhnə NativeModules və TurboModuleRegistry nə qaytarır?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="NativeModules.Camera undefined-dir, get('Camera') isə null. Heç biri throw etmir, ona görə ikisi də yoxlama tələb edir; axtarışda yalnız getEnforcing düşür."
          />
        </div>
      </Section>
    </Article>
  )
}
