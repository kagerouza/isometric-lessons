import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Reactive proxies". Technical terms (Proxy, effect, track, trigger, reactive, render, key,
 * composable, template…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Object-in qarşısında proxy',
    caption:
      'reactive(raw) raw-u dəyişmir. O, Proxy qaytarır: hər oxumanı və yazmanı raw-a ötürən və Vue-ya onları izləməyə imkan verən yeni object. Ona görə user === raw false-dur.',
  },
  {
    title: 'Effect oxuduqlarını qeyd edir',
    caption:
      'watchEffect funksiyasını dərhal bir dəfə işlədir. O işləyərkən proxy üzərindən hər oxuma qeyd olunur: o user.name-i oxudu, ona görə name indi bu effect-i siyahıya alır.',
  },
  {
    title: 'Yazma oxuyanları trigger edir',
    caption:
      'user.name-i dəyişmək də proxy-dən keçir. Vue name-i kimin oxuduğuna baxır, effect-i tapır və onu yenidən işlədir. Komponentin render funksiyası məhz belə bir effect-dir.',
  },
  {
    title: 'Oxunmayan key-lər heç nə trigger etmir',
    caption:
      'city-ni heç kim oxumayıb, ona görə onu dəyişmək heç nəyi yenidən işlətmir. Vue object-ə görə yox, key-ə görə izləyir: effect yalnız ötən dəfə işlətdiyi key-lər üçün yenidən işləyir.',
  },
  {
    title: 'Eyni dəyər dəyişiklik deyil',
    caption: 'Ben-i yenidən yazmaq heç nəyi dəyişmir, ona görə heç nə yenidən işləmir. Vue trigger etməzdən əvvəl köhnə və yeni dəyəri müqayisə edir.',
  },
  {
    title: 'Raw object izlənmir',
    caption:
      'raw.name = Cem data-nı dəyişir, user.name də Cem oxuyur, amma effect bundan xəbər tutmadı. Yalnız proxy üzərindən yazmalar trigger edir. Orijinalı yox, həmişə proxy-ni işlət.',
  },
  {
    title: 'Destructuring dəyəri kopyalayır',
    caption:
      '{ name } = user user.name-i bir dəfə oxuyur və string-i adi dəyişənə kopyalayır. Yeni effect proxy-ni yox, həmin dəyişəni oxuyur, ona görə heç nədən asılı deyil.',
  },
  {
    title: 'Yalnız proxy-ni oxuyan yenidən işləyir',
    caption:
      'user.name = Dan proxy üzərindən oxuyan render-i yenidən işlədir. Copy effect-i susur və name hələ də Cem-dir: kopyalandığı an əlaqəni itirdi.',
  },
  {
    title: 'İç object-lər oxunduqca izlənir',
    caption:
      's.cart-ı oxumaq daxili object üçün də proxy qaytarır, ilk müraciətdə yaradılır. Effect cart, items və length-i izlədi, ona görə push onu yenidən işlədir.',
  },
  {
    title: 'Hər object-ə bir proxy',
    caption:
      'isReactive(s.cart) true-dur və s.cart-ı iki dəfə oxumaq eyni proxy-ni verir: Vue hər raw object üçün bir proxy-ni cache-də saxlayır. Ona görə reactive data üzərində bərabərlik yoxlamaları işləyir.',
  },
]

export const legend = ['indi işləyir', 'sakit duran data və ya asılılıq', 'lazım olduğu üçün yenidən işlədi', 'heç kimin görmədiyi dəyişiklik, köhnəlmiş kopya', 'izlənmir']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          React setter çağıranda komponenti yenidən işlədir. Vue isə sənin data-na baxır. <Code>reactive()</Code>{' '}
          object-i <Term>Proxy</Term> ilə bükür. <Term>Effect</Term> işləyərkən (komponentin render-i,{' '}
          <Code>computed</Code>, <Code>watchEffect</Code>) proxy üzərindən hər oxuma “bu effect bu key-dən asılıdır” kimi
          qeyd olunur (<Term>track</Term>). Proxy üzərindən hər yazma həmin key-dən kimin asılı olduğuna baxır və onları
          yenidən işlədir (<Term>trigger</Term>). Başqa heç nə izlənmir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Key-ə görə, run-a görə">
            effect son run-ında oxuduğu dəqiq key-lərdən asılıdır. <Code>if</Code>-in arxasında buraxdığı key, hansısa
            run onu həqiqətən oxuyana qədər sayılmır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Yalnız real dəyişikliklər">
            eyni dəyəri yazmaq heç nə trigger etmir; key əlavə etmək və ya silmək object-i dövr edən hər kəsi trigger
            edir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Yalnız proxy üzərindən">
            orijinal object-ə və ya kopyaladığın dəyərə yazmaq heç kimə demədən data-nı dəyişir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Lazy və dərin">
            iç object-lər ilk dəfə oxunanda öz proxy-lərini alır, hər object-ə bir dənə, cache-də.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Proxy-ni saxla və yalnız proxy-ni işlət. reactive()-ə ötürdüyün object-i heç vaxt saxlama və ona yazma.',
            'Hissələrin canlı qalmasını istəyirsənsə, reactive object-i destructure və ya spread etmə: toRefs(obj) işlət və ya obj.key oxumağa davam et.',
            'Composable reactive object-in spread-ini yox, ref-lər (və ya state-inin toRefs-ini) qaytarmalıdır.',
            'Effect-in oxuya biləcəyi hər şeydən yox, ötən dəfə oxuduğundan asılı olduğunu gözlə. Şərtlər onun asılılıqlarını dəyişir.',
            'isReactive və toRaw-u yalnız debug üçün və ya update trigger etməməli olan koda data vermək üçün işlət.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Props və ya state-i spread etmək">
            <Code>{'{ ...cart }'}</Code> və <Code>{'const { count } = cart'}</Code> hər dəyəri bir dəfə oxuyub kopyalayır.
            Template-də bu həmişəlik ilk dəyəri göstərir. <Code>toRefs(cart)</Code> isə proxy üzərindən oxuyan ref-lər
            verir.
          </Trap>
          <Trap title="Primitiv-lər proxy oluna bilməz">
            Proxy-yə object lazımdır. <Code>reactive(0)</Code> xəbərdarlıq edib 0 qaytarır, <Code>ref()</Code> da buna
            görə var: <Code>.value</Code>-su izlənən kiçik object. Bu, növbəti dərsdir.
          </Trap>
          <Trap title="Bəzi object-lər reactive olmamalıdır">
            Kitabxanalardan gələn class instance-ları, minlərlə sətirlik map-lər və ya DOM node-ları izlənməyə ehtiyac
            duymur. Onları bükmək vaxt aparır və bərabərliyi müqayisə edən kodu sındıra bilər. Performans dərsi{' '}
            <Code>markRaw</Code> və <Code>shallowRef</Code>-i göstərir.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə Node-da real Vue 3.5 ilə işləyir. <Code>flush: 'sync'</Code> hər effect-i data-sı dəyişən an yenidən
            işlədir ki, hər trigger ardıcıllıqla görünsün. Komponentin render-i toplanır və sonra işləyir; bunu scheduler
            dərsi göstərir. Quiz-lər <Code>import</Code> sətrini buraxır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu composable-ı approve edərdinmi? add() iki dəfə işləyir. Komponent nə görür?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Spread count-u proxy-dən bir dəfə, 0 rəqəmi kimi kopyalayır. add() reactive cart-ı dəyişir, amma kopya heç vaxt dəyişmir. count bağlı qalsın deyə toRefs(cart) (və ya ref) qaytar."
          />
          <Quiz
            filename="predict.js"
            question="Effect b-ni yalnız a 5-dən böyük olanda oxuyur. Nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="İlk run-ında effect yalnız a-nı oxudu, ona görə b = 3 heç nəyi yenidən işlətmir. a = 10 onu işlədir və bu dəfə b-ni də oxuyur, ona görə b = 4 onu yenə işlədir. Cəmi üç run."
          />
          <Quiz
            filename="predict.js"
            question="Effect list.length-i oxuyur. Üç yazmadan hansıları onu yenidən işlədir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="push length-i dəyişir, ona görə yenidən işlədir. list[0] = 'b' elementi əvəz edir, amma length-i yox, index 0-ı da heç kim oxumayıb, ona görə heç nə olmur. length-i 0 etmək onu yenidən işlədir."
          />
        </div>
      </Section>
    </Article>
  )
}
