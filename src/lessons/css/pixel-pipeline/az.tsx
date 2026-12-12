import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "The pixel pipeline". Technical terms (pipeline, parse, style, layout, paint, composite,
 * compositor, layer, frame, trace, DOM, CSSOM, transform, opacity, will-change…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Fayldan pixel-lərə',
    caption:
      'Brauzerin göstərdiyi hər frame eyni pipeline-dan çıxır: parse, style, layout, paint, composite. Səhifədəki dəyişiklik pipeline-a hansısa mərhələdən yenidən girir və ondan sonrakı hər şeyi işə salır.',
  },
  {
    title: 'Parse',
    caption:
      'HTML DOM-a, <style> bloku isə CSSOM-a çevrilir. Bu, fayl yüklənərkən baş verir. Sonradan script-dən style-ı dəyişmək heç nəyi yenidən parse etmir.',
  },
  {
    title: 'Style',
    caption:
      'Style hər qaydanı hər element-lə tutuşdurur və hər element-in computed dəyərlərini çıxarır: .box width 100px, height 100px, background teal alır.',
  },
  {
    title: 'Layout',
    caption:
      'Layout computed dəyərləri həndəsəyə çevirir: hər box hara gedir və nə böyüklükdədir. .box body-nin margin-i içində, (8, 8)-də 100 × 100 düzbucaqlı olur.',
  },
  {
    title: 'Paint',
    caption:
      'Paint hər box üçün çəkmə əmrlərini yazır: bu düzbucaqlını teal ilə doldur. O, rəngləri, border-ləri və mətni bilir, harada çəkəcəyini bilmək üçün isə layout-un həndəsəsinə ehtiyacı var.',
  },
  {
    title: 'Composite',
    caption:
      'Paint olunmuş məzmun layer-lərdə yaşayır. Compositor öz thread-ində və GPU-da layer-ləri frame-də birləşdirir, layer-i yenidən paint etmədən onu yerindən tərpədə və ya solğunlaşdıra bilir.',
  },
  {
    title: 'Səhifəyə sakitləşməyə imkan ver',
    caption:
      'Script load-dan sonra 2 s, sonra iki frame gözləyir ki, başlanğıc işlərindən heç nə gözləmədə qalmasın. İndi pipeline boşdadır: nəsə dəyişənə qədər heç nə işləməyəcək.',
  },
  {
    title: 'Mark qoy, sonra width-i dəyiş',
    caption:
      'performance.mark(\'start\') trace-in sayacağı pəncərəni açır. width-i dəyişmək .box-un style-ını etibarsız edir. Hələ heç nə çəkilmir: brauzer sadəcə işin gələcəyini qeyd edir.',
  },
  {
    title: 'Növbəti frame işi görür',
    caption:
      'Növbəti frame-də brauzer style-ı yenidən hesablayır. Yeni width yeni həndəsə deməkdir, ona görə layout işləyir; yeni həndəsə yeni pixel-lər deməkdir, ona görə paint işləyir; sonra frame composite olunur.',
  },
  {
    title: 'Geri oxu',
    caption: 'mark(\'end\')-dən sonra offsetWidth 200 qaytarır. O vaxta layout artıq yenidir, ona görə bu oxuma heç nəyə başa gəlmir.',
  },
  {
    title: 'Trace işi sayır',
    caption:
      'Mark-lar arasında: bir style recalc, bir Layout, iki Paint hadisəsi. PrePaint və Layerize heç nə dəyişməsə də hər frame-də bir dəfə işləyir, ona görə iki frame ×2 verir.',
  },
  {
    title: 'background: yalnız paint',
    caption:
      'Əvəzinə background-u dəyiş, həndəsə yerində qalır: style işləyir, layout ötürülür, paint işləyir. 1-ci quiz məhz bu dəyişikliyi işlədir; onun trace-ində Paint var, Layout yoxdur.',
  },
  {
    title: 'transform: yalnız composite',
    caption:
      'Artıq transform-u olan box-u tərpət, yalnız layer hərəkət edir: style işləyir, sonra compositor. Layout yox, Paint yox. 2-ci quiz trace-i göstərir.',
  },
  {
    title: 'Mümkün qədər gec gir',
    caption:
      'Dəyişiklik öz mərhələsinə və ondan sonrakı hər mərhələyə başa gəlir. Həndəsə (width, left, font-size) layout və paint-ə; rəng paint-ə; transform və opacity isə yalnız compositing-ə başa gələ bilər.',
  },
]

export const legend = ['fokusdakı mərhələ və ya box', 'mərhələ işləyir', 'layout / paint işi', 'mərhələ ötürüldü', 'boşda']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Brauzer səhifəni sabit sıra ilə pixel-lərə çevirir: <Term>parse</Term>, <Term>style</Term>, <Term>layout</Term>,{' '}
          <Term>paint</Term>, <Term>composite</Term>. Hər mərhələ növbətisini qidalandırır. Nəsə dəyişəndə brauzer
          yenidən başlamır: dəyişikliyin təsir etdiyi ilk mərhələdən girir və növbəti frame-də ondan sonrakı hər
          mərhələni işlədir. Deməli style dəyişikliyinin qiymətini onun hansı mərhələdən girdiyi həll edir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Həndəsə: layout + paint">
            <Code>width</Code>, <Code>height</Code>, <Code>margin</Code>, <Code>padding</Code>, <Code>top</Code>/
            <Code>left</Code>, <Code>font-size</Code>, element əlavə etmək və ya silmək. Başqa box-lar yerini dəyişə
            bilər, ona görə layout işləyir, sonra onun tərpətdiyi hər şey yenidən paint olunur.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Görünüş: yalnız paint">
            <Code>color</Code>, <Code>background</Code>, <Code>box-shadow</Code>, <Code>outline</Code>. Heç bir box
            tərpənmir, ona görə layout ötürülür, amma pixel-lər yenidən çəkilməlidir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Layer-lər: yalnız composite">
            artıq transform-u (və ya opacity-si, will-change-i) olan element-də <Code>transform</Code> və{' '}
            <Code>opacity</Code>. Compositor artıq paint olunmuş olanı tərpədir və ya solğunlaşdırır; layout yox, paint
            yox.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Dəyişiklik öz mərhələsini və ondan sonrakı hər mərhələni işlədir, heç vaxt əvvəlkiləri.',
            'Style recalculation hər style dəyişikliyində işləyir; bu, növbəti mərhələləri həll edən ucuz addımdır.',
            'Yazılar qruplaşdırılır: iş hər yazıda yox, növbəti frame-də bir dəfə görülür, əgər script arada layout oxumursa (Layout thrashing dərsinə bax).',
            'Element-in artıq transform-u, 1-dən az opacity-si və ya uyğun will-change-i varsa, transform və opacity layout və paint-i ötürür; none-dan ilk dəyişiklik yenə paint edə bilər.',
            'Təxmin etmə, ölç: DevTools-un Performance paneli hər frame üçün Recalculate Style, Layout və Paint-i göstərir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="left ucuz transform deyil">
            Box-u <Code>left</Code> ilə tərpətmək onu <Code>translateX</Code> ilə eyni yerə gətirir, amma hər frame-də
            layout və paint işlədir. Əvəzinə <Code>transform</Code>-u animasiya et.
          </Trap>
          <Trap title="Layout olmadan da paint baha başa gəlir">
            Yalnız paint dəyişikliyi layout dəyişikliyindən ucuzdur, amma hər frame-də böyük sahəni (bütün səhifənin
            background-u, böyük bulanıq kölgə) yenidən paint etmək yenə frame büdcəsini aşa bilər.
          </Trap>
          <Trap title="İlk transform paint edə bilər">
            Transform-suzluqdan transform-a keçid yeni layer yarada bilər və həmin frame paint edir. Animasiya
            edəcəyin element-lərdə <Code>transform</Code> (və ya <Code>will-change: transform</Code>) saxla; qiyməti
            Compositor layer-lər dərsində izah olunur.
          </Trap>
          <Trap title="Konsol nəyi göstərir">
            Trace sətirləri headless Edge-dən gəlir və <Code>mark(&apos;start&apos;)</Code> ilə{' '}
            <Code>mark(&apos;end&apos;)</Code> arasındakı hadisələri sayır. PrePaint və Layerize hər frame-də bir dəfə
            işləyir, ona görə gözlənilən iki frame dəyişiklik olmasa da ×2 göstərir. Nümunə load-dan sonra 2 s gözləyir
            ki, brauzerin başlanğıc işləri pəncərəyə düşməsin; daha qısa gözləmələrdə saylar sabit deyildi.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.html"
            question="Eyni səhifə, amma width əvəzinə background dəyişir. Trace nə göstərir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Yeni background heç bir box-u tərpətmir, ona görə mark-lar arasında Layout yoxdur. Pixel-lər yenə dəyişir, ona görə Paint işləyir."
          />
          <Quiz
            filename="predict.html"
            question="Box-un artıq transform: translateX(0)-ı var və transform ilə 50 px tərpənir. Trace nə göstərir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Style yeni transform-u görmək üçün bir dəfə yenidən hesablanır. Box-un artıq transform-u var, ona görə brauzer yalnız həmin transform-u yeniləyir və compositor paint olunmuş pixel-ləri tərpədir: Layout yox, Paint yox. Box yenə x 58 qaytarır (8 px margin + 50)."
          />
          <Quiz
            filename="predict.html"
            question="İndi box position: relative-dir və left ilə 50 px tərpənir. Ekranda eyni yer. Trace nə göstərir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="left həndəsəni dəyişir, ona görə layout, sonra paint işləyir, width dəyişikliyi ilə eyni iş. Box transform-dakı kimi eyni x 58-də bitir, amma daha baha qiymətə."
          />
        </div>
      </Section>
    </Article>
  )
}
