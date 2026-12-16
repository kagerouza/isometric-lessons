import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Slots and provide/inject". Technical terms (slot, scoped slot, provide, inject, ref, readonly,
 * render, template, setup, default…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Scoped slot data-nı yuxarı verir',
    caption:
      'Item-lər List-indir və o onları dövr edir, amma sətrin necə görünəcəyinə qərar vermir. Hər sətir üçün slot-unu render edir və item və n-i onu dolduran kəsə ötürür.',
  },
  {
    title: 'Sətri parent yazır',
    caption:
      'v-slot="{ item, n }" həmin dəyərləri alır. Markup parent-indir, data child-ın: parent-in template-i List-in ona verdiyi hər item üçün item.toUpperCase() çağırır.',
  },
  {
    title: 'Default ilə inject',
    caption:
      'Badge lang, plain və theme istəyir. Tree-də yuxarıda heç kim lang provide etmir, ona görə inject default-u, en qaytarır. Default olmasaydı undefined olardı və Vue xəbərdarlıq edərdi.',
  },
  {
    title: 'Adi dəyəri provide etmək',
    caption:
      'Root-un setup-ı theme.value-nu plain adı ilə provide edir. Bu ref-i bir dəfə oxuyur və dark string-ini provide edir. Aşağıdakı istənilən komponent, nə qədər dərində olsa da, onu inject edə bilər.',
  },
  {
    title: 'Ref-in özünü provide etmək',
    caption:
      'O həm də readonly(theme) provide edir: oxuyanların yaza bilməməsi üçün bükülmüş ref. Onu inject edən hər kəs theme.value-nu onun üzərindən oxuyur və öz ref-ini oxuyan kimi izlənir.',
  },
  {
    title: 'İlk render',
    caption: 'List parent-in markup-ı ilə 1. TEA və 2. JAM render edir. Badge dark dark en göstərir: kopya, ref və default.',
  },
  {
    title: 'Root theme-i dəyişir',
    caption:
      'theme.value = light. Badge ref-i inject ilə oxumuşdu, ona görə onun render-i yenidən işləyir. Provide props kimi hər render-də dəyər ötürmür; ona verdiyini bir dəfə təhvil verir.',
  },
  {
    title: 'Kopya heç vaxt dəyişmir',
    caption:
      'Badge indi dark light en göstərir. Ref ona çatdı, adi dəyər çatmadı: plain provide anında bir dəfə oxunmuş dark string-i idi. Canlı qalmalıdırsa ref (və ya computed) provide et.',
  },
  {
    title: 'Oxuyan yazmağa çalışır',
    caption:
      'Badge-ə klik onun template-ində theme = pink işlədir. Inject olunmuş ref readonly-dir, ona görə yazma alınmır və development build xəbərdarlıq edir.',
  },
  {
    title: 'Nəzarət sahibində qalır',
    caption:
      'Hələ də dark light en. theme-i yalnız root dəyişə bilər. Child-lar onu dəyişməlidirsə, readonly ref-in yanında setTheme kimi funksiya provide et ki, hər yazma bir yerdən keçsin.',
  },
]

export const legend = ['indi işləyir', 'ötürülmüş və ya provide olunmuş, sakit', 'lazım olduğu kimi yeniləndi', 'köhnəlmiş, rədd olunmuş, xəbərdarlıq', 'default, heç nə provide olunmayıb']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Props bir səviyyə aşağı gedir. Digər iki kanal tree-ni fərqli keçir. <Term>Slot</Term> parent-ə child-ın
          markup-ının bir hissəsini yazmağa imkan verir; <Term>scoped slot</Term> child-a həmin markup-a data-nı yuxarı
          verməyə imkan verir (React bunu render props və ya funksiya kimi children ilə edir). <Term>provide</Term>{' '}
          dəyəri komponentə qoyur ki, aradakı hər səviyyə onu ötürmədən istənilən nəsil, nə qədər dərində olsa da, onu
          adı ilə <Term>inject</Term> edə bilsin.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Slot props yuxarı gedir">
            <Code>{'<slot :item="x" />'}</Code> x-i parent-in <Code>{'v-slot="{ item }"'}</Code>-una ötürür. Data və dövr
            child-ındır; hər sətrin necə görünəcəyi parent-in.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Canlı qalsın deyə ref provide et">
            inject dəqiq provide olunanı qaytarır. Ref, reactive object və ya computed provide et, oxuyanlar onu izləsin;{' '}
            <Code>ref.value</Code> provide etsən, kopya alırlar.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Ən yaxın provider qalib gəlir">
            inject onu render edən komponentin parent zəncirində yuxarı baxır və ilk uyğunu götürür, ona görə komponent
            dəyəri bütün subtree-si üçün əvəz edə bilər.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="readonly bir sahib saxlayır">
            <Code>provide(key, readonly(state))</Code> hamıya oxumağa, yalnız provider-ə yazmağa imkan verir. Child-ların
            istəyə biləcəyi dəyişikliklər üçün yanında funksiya provide et.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Ref, reactive object və ya computed provide et; heç vaxt .value və ya sonra yenidən təyin edəcəyin adi dəyişən yox.',
            'State-i readonly provide et və onu dəyişən funksiyaları da provide et ki, yazmalar bir yerdə baş versin.',
            'Provider məcburi deyilsə inject-ə default ver, kitabxanalarda ad toqquşmasın deyə Symbol key-lər (TypeScript-də InjectionKey) işlət.',
            'Data child-ındırsa və markup-a parent qərar verməlidirsə scoped slot işlət; hər ikisinə child qərar verirsə props işlət.',
            'Provide-ı yalnız çox səviyyənin ehtiyac duyduğu şeylər üçün işlət (theme, locale, form context). Paylaşılan app state store-a aiddir.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Provide etdiyini yenidən təyin etmək">
            <Code>provide('cart', cart)</Code> həmin object-i təhvil verir. Sonra dəyişənə yeni array təyin etmək provide
            olunanı dəyişmir, adi array isə onsuz da izlənmir. Ref provide et və onun <Code>.value</Code>-sunu təyin et.
          </Trap>
          <Trap title="Slot məzmunu render olunduğu yerdən inject edir">
            Child-ın slot-una qoyduğun markup həmin child-ın içində render olunur, ona görə onun komponentləri yazıldıqları
            yerin yox, child-ın zəncirindən inject edir. Nəsə provide edən wrapper slot məzmununun gördüyünü dəyişir.
          </Trap>
          <Trap title="inject yalnız setup-da işləyir">
            inject-i (və provide-ı) event handler-də və ya await-dən sonra yox, setup zamanı sinxron çağır. Setup-dan
            kənarda axtarılacaq cari komponent yoxdur və Vue xəbərdarlıq edir.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə Node-da real Vue 3.5 ilə işləyir; komponentlər Vue-nun öz SFC compiler-i ilə compile olunur. Vue-nun
            xəbərdarlıqları ilk sətirlə çap olunur; readonly xəbərdarlığına əlavə etdiyi ref və component trace buraxılır. Quiz-lər <Code>import</Code> sətrini buraxır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Cart-ı paylaşmağın bu yolunu approve edərdinmi? Item push olunur, sonra cart əvəz olunur. Badge nə göstərir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. cart adi array-dir, ona görə push onu heç kimə demədən dəyişir, dəyişəni yenidən təyin etmək isə provide olunanı dəyişmir. Badge 0 render etdi və bir daha işləmədi. Ref (və ya reactive) provide et və onu dəyiş."
          />
          <Quiz
            filename="predict.js"
            question="Card-ın adlı title slot-u və default slot-u var, hər birinin fallback text-i ilə. Yalnız title doldurulub. Nə render olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="#title adlı slot-u doldurur, ona görə Hello Untitled-ı əvəz edir. Default slot-a heç nə ötürülməyib, ona görə onun fallback-i, No body render olunur."
          />
          <Quiz
            filename="predict.js"
            question="Root dark provide edir. Panel light provide edib slot render edir. Hər Leaf hansı theme-i görür?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Birinci Leaf-in ən yaxın provider-i root-dur: dark. İkinci Leaf root-un template-ində yazılıb, amma Panel-in slot-unda render olunur, ona görə onun parent zənciri Panel-dən keçir və onun light-ı qalib gəlir."
          />
        </div>
      </Section>
    </Article>
  )
}
