import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "What a template compiles to". Technical terms (template, render function, vnode, patch flag,
 * cache, block, key, DOM, ref, effect…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Template koda compile olunur',
    caption:
      'compileTemplate HTML-ə bənzər string-i JavaScript-ə çevirir: vnode-lar qaytaran render function. SFC plugin-i bunu build zamanı edir; template option-u isə brauzerdə.',
  },
  {
    title: 'Hər element patch flag alır',
    caption:
      'Compiler nəyin dəyişə biləcəyini əvvəlcədən bilir. h1-də dinamik heç nə yoxdur, ona görə CACHED-dir: bir dəfə qurulur, həmişə saxlanır. p TEXT, CLASS ilə işarələnib: update-də yalnız bu ikisi müqayisə olunur.',
  },
  {
    title: 'v-if key-li bir branch olur',
    caption:
      'v-if ternary-yə compile olunur: count > 9 olanda i elementi, əks halda comment node. Onun props object-i { key: 0 } funksiyadan çıxarılır (hoist), hər render onu təkrar işlədir.',
  },
  {
    title: 'Eyni template-i işlətmək',
    caption:
      'template-i createApp-ə vermək eyni string-i runtime-da eyni render function-a compile edir. setup ona count və cls verir, render-in oxuyacağı iki ref.',
  },
  {
    title: 'İlk render',
    caption:
      'mount render-i bir dəfə işlədir və DOM-u qurur. count 1-dir, ona görə v-if branch-i placeholder comment-dir, <!--v-if-->: Vue i-nin sonra hara gələcəyini bilsin deyə saxlanır.',
  },
  {
    title: 'Kimsə DOM-u əllə dəyişir',
    caption:
      '27 və 28-ci sətirlər Vue-dan xəbərsiz h1 və p-yə hacked yazır. Vue DOM-u oxumur, ona görə heç nə hiss etmir. Onun son virtual tree-si hələ də Cart və 1 items deyir.',
  },
  {
    title: 'count dəyişir, render yenidən işləyir',
    caption:
      'count = 10 komponentin render effect-ini trigger edir. Bir tick sonra o yeni virtual tree qurur. Cached h1 birbaşa _cache-dən gəlir: əvvəlki eyni vnode, ona görə keçilir.',
  },
  {
    title: 'Yalnız flag-li hissələr patch olunur',
    caption:
      'p-nin text-i 1 items-dən 10 items-ə dəyişdi, ona görə TEXT onu yenidən yazır və hacked yox olur. v-if branch-i comment-i <i>bulk</i> ilə əvəz edir. h1 hələ də hacked deyir: onda dinamik heç nə yoxdur.',
  },
  {
    title: 'Yalnız class dəyişir',
    caption:
      'p yenə hacked olur, sonra cls high olur. Render yenidən işləyir və p-nin yeni vnode-unu köhnəsi ilə müqayisə edir: class fərqlidir, text isə hər iki dəfə 10 items-dir.',
  },
  {
    title: 'Vue DOM-u yox, vnode-ları diff edir',
    caption:
      'Ona görə yalnız class yazılır və hacked qalır. Vue köhnə virtual tree-ni yenisi ilə müqayisə edir və səhifəyə heç vaxt baxmır. DOM-u özün dəyişsən, Vue onu düzəltməyəcək.',
  },
]

export const legend = ['indi işləyir', 'sakit duran template, compile olunmuş kod, DOM', 'lazım olduğu kimi patch olundu, cache-də', 'data ilə uyğun gəlməyən DOM', 'keçildi, placeholder']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Vue template-i Vue-nun runtime-da oxuduğu HTML deyil. <Term>Compiler</Term> onu <Term>render function</Term>-a,
          virtual node-lar (<Term>vnode</Term>) qaytaran adi JavaScript-ə çevirir. Komponentin render-i effect-dir: oxuduğu
          ref dəyişəndə yenidən işləyir, yeni vnode tree qurur, Vue isə yeni tree-ni əvvəlki ilə müqayisə edib DOM-u{' '}
          <Term>patch</Term> edir. React da eyni diff-i edir, amma nəyin dəyişdiyini yalnız hər şeyi müqayisə edərək
          öyrənir; Vue-nun compiler-i nəyin dəyişə biləcəyini əvvəlcədən yazır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Patch flag-lər">
            hər dinamik elementdə hansı hissələrin dəyişə biləcəyini deyən rəqəm: <Code>TEXT</Code>, <Code>CLASS</Code>,{' '}
            <Code>STYLE</Code>, <Code>PROPS</Code> (prop adlarının siyahısı ilə). Patch yalnız bunları müqayisə edir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Cache-lənmiş statik node-lar">
            dinamik heç nəyi olmayan element bir dəfə qurulur və <Code>_cache</Code>-də saxlanır (flag{' '}
            <Code>CACHED</Code>). Sonrakı hər render eyni vnode-u qaytarır, patch onu keçir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Block-lar">
            <Code>openBlock()</Code> block-un dinamik nəsillərini düz siyahıya yığır, ona görə update bütün tree-ni yox,
            həmin siyahını gəzir. <Code>v-if</Code> və <Code>v-for</Code> hər biri key ilə yeni block başladır.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="DOM yalnız nəticədir">
            Vue vnode-ları vnode-larla müqayisə edir. Səhifəni heç vaxt geri oxumur, ona görə Vue-dan kənarda edilən
            dəyişiklik, Vue həmin yerə yazmaq üçün öz səbəbini tapana qədər qalır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Render etdiyi DOM-u template-ə burax. Data-nı dəyiş, yazmanı Vue etsin; onun elementlərinə textContent və ya class-ı özün qoyma.',
            'Səhifənin bir hissəsini Vue olmayan kitabxana idarə etməlidirsə, ona Vue-nun boş render etdiyi və bir daha toxunmadığı element ver.',
            'Dinamik binding-ləri lazım olan yerdə saxla: dinamik class-ın yanında statik class əlavə xərc deyil, compiler onları birləşdirir.',
            'v-once və v-memo-nu yalnız həqiqətən heç vaxt dəyişməyən (və ya sənin idarə etdiyin key-lə dəyişən) hissələr üçün işlət; bükdüklərini dondururlar.',
            'Template-ləri build zamanı compile et (Vite plugin-li SFC-lər), belə ki runtime-only build kifayət etsin və brauzerə compiler getməsin.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="v-once içindəki hər şeyi dondurur">
            <Code>v-once</Code> bir dəfə render edir, sonra statik node kimi cache-lənir, interpolation-lar da daxil. Onu
            dəyər saxlayan bir şeyə qoysan, həmin dəyər ilk render-dəki kimi ilişib qalır.
          </Trap>
          <Trap title="Üçüncü tərəf script DOM-u dəyişdi">
            jQuery plugin-ləri, brauzer extension-ları və tərcümə alətləri Vue-nun render etdiyi text-i dəyişə bilər. Vue
            onu düzəltməyəcək, sonra üstündən yaza və ya gözlədiyi node-u tapmaya bilər. Belə koda öz elementini ver.
          </Trap>
          <Trap title="template option-u compiler tələb edir">
            <Code>createApp({'{ template: … }'})</Code> yalnız compiler-i olan build ilə işləyir (burada Node-da olduğu
            kimi). Default brauzer build-i runtime-only-dir və template-in compile oluna bilmədiyini xəbər verir. SFC-lər
            bundan qaçır, çünki plugin onları əvvəlcədən compile edir.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə Node-da real Vue 3.5 ilə işləyir, DOM-u jsdom verir. <Code>html()</Code> app-in innerHTML-ini çap edir;{' '}
            <Code>{'<!--v-if-->'}</Code> gizli branch-in yerində Vue-nun qoyduğu comment-dir. Vue 3.5 statik node-ları
            cache-ləyir və <Code>CACHED</Code> çap edir; köhnə versiyalar onları hoist edib <Code>HOISTED</Code> çap
            edirdi. Quiz-lər <Code>import</Code> sətrini buraxır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu performans PR-ını approve edərdinmi? Düyməyə iki dəfə klik olunur. Paraqraf nə deyir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. v-once paraqrafı bir dəfə render edib cache-ləyir, interpolation da daxil, ona görə count 2 olduğu halda o həmişə 0 deyir. v-once içində reactive dəyər olmayan məzmun üçündür; bu label hər klikdə dəyişir."
          />
          <Quiz
            filename="predict.js"
            question="Bir element, bir statik class, bir bağlı attribute və interpolation. Compiler hansı flag-ləri yazır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Text dinamikdir (TEXT), href bağlı prop-dur (PROPS), müqayisə üçün prop adlarının siyahısı ilə: yalnız href. Statik btn class-ı heç vaxt müqayisə olunmur, ona görə CLASS flag-i yoxdur."
          />
          <Quiz
            filename="predict.js"
            question="Hər iki element əllə dəyişdirilib. n əvvəl 1, sonra 2 olur. Hər birindən sonra app-də nə var?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="n = 1 eyni dəyərdir, ona görə heç nə yenidən işləmir və hər iki dəyişiklik qalır. n = 2 render-i yenidən işlədir; p-nin text-i 1-dən 2-yə dəyişdi, ona görə yazılır və x yox olur. Statik b cache-dədir və heç vaxt patch olunmur, ona görə y qalır."
          />
        </div>
      </Section>
    </Article>
  )
}
