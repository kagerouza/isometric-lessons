import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "CSS that leaks". Technical terms (remote, host, build, deploy, chunk, selector, stylesheet,
 * CSS modules, Shadow DOM, shadow root…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'CSS göndərən remote',
    caption:
      'experiments.css webpack 5-ə .css fayllarını loader-siz build etməyə imkan verir. Promo komandası widget-ini adi yolla stilləyir: kodun yanında stylesheet.',
  },
  {
    title: 'Scope-u olmayan bir qayda',
    caption:
      'button { color: red; } promo-nun öz səhifəsində qaydasındadır, orada hər button promo-nundur. Amma bu qayda hansı document-ə düşəcəyi barədə heç nə demir.',
  },
  {
    title: 'CSS module ilə birlikdə gedir',
    caption:
      'Promo.js stylesheet-i import edir, ona görə webpack onu açılan module ilə yüklənən CSS chunk-ına ayırır. Promo-nu kim mount etsə, CSS-ini də alır.',
  },
  {
    title: 'Host-un da button-u var',
    caption: 'Host komandası öz Buy button-unu çəkir və onu rəngləyən stylesheet-i yoxdur. Brauzerin default qara mətnini gözləyir.',
  },
  {
    title: 'Stylesheet səhifəyə qoşulur',
    caption:
      'Səhifə main.js-i, promo-nun remoteEntry.js-ini və Promo chunk-ını, sonra __federation_expose_Promo.css-i yükləyir. Document-dəki stylesheet bütün document-ə tətbiq olunur.',
  },
  {
    title: 'Host-un button-u qırmızı olur',
    caption:
      'getComputedStyle Buy button-unu rgb(255, 0, 0) kimi oxuyur. Host kodu dəyişməyib: başqa komandanın deploy-u onu yenidən stilləyib və heç bir build xəbərdarlıq edə bilməzdi.',
  },
  {
    title: 'Qaydanı promo-ya bağla',
    caption:
      'mount artıq öz element-inə class="promo" qoyur. Düzəliş qaydaya bu prefix-i əlavə edir: .promo button yalnız promo-nun içindəki button-lara uyur.',
  },
  {
    title: 'Yalnız promo redeploy olunur',
    caption:
      "build('promo') promo app-ini yerində yenidən build edir, səhifə reload olunur. Host build olunmur: düzəliş də sızma kimi tək promo komandasından gəlir.",
  },
  {
    title: 'Hər button öz rəngində qalır',
    caption:
      'Buy yenə rgb(0, 0, 0)-dır, promo-nun button-u isə qırmızı qalır. Amma prefix sadəcə razılaşmadır: quiz-lər bunu məcbur edən CSS modules və Shadow DOM-u göstərir.',
  },
]

export const legend = ['indi işdədir', 'sakit duran fayl və ya ayar', 'yükləndi, nəzərdə tutulan kimi stillənib, düzəliş', 'başqa app-a keçən CSS', 'build olunub, heç yüklənmir']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Federation bir neçə build-dən JavaScript-i birləşdirir və o module-ların import etdiyi CSS də onlarla gəlir.
          Amma səhifədə <Term>bir document</Term> və bir cascade var: ona düşən hər stylesheet, qaydanı hansı komanda
          yazmasından və element-in kimə məxsus olmasından asılı olmayaraq, içindəki hər element-ə tətbiq olunur.
          Remote-un öz səhifəsi üçün yazılmış selector, orada bütün button-lar remote-un idi, indi host-un
          button-larına da uyur. Bunu heç bir build görə bilmir; bu yalnız brauzerdə, hər ikisi deploy olunandan sonra
          var olur.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Qlobal qayda">
            <Code>button {'{…}'}</Code>, <Code>h1</Code>, <Code>.btn</Code>, <Code>*</Code>, <Code>body</Code>:
            remote-un öz element-ini adlandırmayan hər selector host-a və digər remote-lara uzanır.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Prefix">
            hər qayda remote-un öz root class-ı ilə başlayır (<Code>.promo button</Code>). Ucuzdur və hər yerdə işləyir,
            amma razılaşmadır: prefix-siz bir qayda, ya da başqa komandanın da işlətdiyi prefix yenə sızır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="CSS modules">
            <Code>*.module.css</Code> build zamanı hər class-ı hash-li ada çevirir, ona görə iki build-dəki{' '}
            <Code>.btn</Code> iki fərqli class olur. Module içindəki element selector-ları (<Code>button</Code>) yenə
            qlobaldır.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Shadow DOM">
            remote shadow root-a mount olunur və <Code>&lt;style&gt;</Code>-ini ora qoyur. Qaydalar sərhədi heç bir
            tərəfə keçmir; <Code>font</Code> və <Code>color</Code> kimi miras keçən xassələr isə host element-indən yenə
            içəri axır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Divar seçmək">
        <p>
          Prefix-lər və CSS modules remote-u host-un document-ində saxlayır, ona görə host-un theme-i, font-ları və
          reset-ləri yenə tətbiq olunur; məhsula adətən elə bu lazımdır. Shadow DOM sərt seçimdir: remote istənilən
          səhifədə eyni görünür və heç bir host qaydası onu sındırmır, amma host onu yalnız miras keçən xassələr və CSS
          custom property-lər vasitəsilə theme edə bilər, remote isə öz baza style-larını gətirməlidir. Sızma əks
          tərəfə də gedir: host-un qlobal qaydaları hər remote-u yenidən stilləyir. Nəyi seçsən də, bütün komandalar
          üçün bir dəfə razılaş və qlobal reset-ləri yalnız host-da saxla.{' '}
          <LessonLink course="web" slug="shadow-dom">
            Shadow DOM dərsi
          </LessonLink>{' '}
          sərhədi ətraflı göstərir,{' '}
          <LessonLink course="css" slug="cascade-layers">
            cascade layers dərsi
          </LessonLink>{' '}
          isə host-un öz qaydalarını remote-unkulardan yuxarı qoymasının başqa yolunu göstərir.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Remote yalnız özünün çəkdiyini stilləyir: hər selector remote-un öz root-undan başlayır.',
            'Remote-larda class adları üçün CSS modules (və ya başqa heç kimin işlətmədiyi komanda prefix-i) işlət.',
            'Element selector-ları, reset-lər və :root dəyişənləri remote-a yox, host-a aiddir.',
            'İstənilən səhifədə eyni görünməli olan widget üçün onu style-ları ilə birlikdə shadow root-a mount et.',
            'Remote-un CSS-ini təkcə remote-un öz səhifəsində yox, host səhifəsində yoxla: sızmalar orada görünür.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyər tələlər">
        <Traps>
          <Trap title="Remote gedəndə CSS qalır">
            Remote-un element-i silinəndə webpack chunk-ın stylesheet-ini silmir. Single-page app-də sızma istifadəçi
            promo-ya bir dəfə baxanda başlaya və reload-a qədər sonrakı hər view-u yenidən stilləyə bilər.
          </Trap>
          <Trap title="Bərabərliyi sıra həll edir">
            Host və remote eyni specificity ilə <Code>button</Code>-u stilləyəndə document-də sonra gələn qayda qalib
            gəlir. webpack chunk-ın stylesheet-ini chunk yüklənəndə head-in sonuna əlavə edir, ona görə remote-un CSS-i
            adətən host-unkundan sonra düşür və qalib gəlir; hansı remote-un qalib gələcəyi isə hansının sonra
            yükləndiyindən asılıdır.
          </Trap>
          <Trap title="Console nəyi göstərir">
            CSS-i <Code>experiments.css</Code> ilə real webpack 5 build edir (loader-siz), hər app öz port-unda verilir
            (host :3000, promo :3001) və headless Edge-də açılır. <Code>run.js</Code> rəngləri{' '}
            <Code>getComputedStyle</Code> ilə oxuyur, ona görə <Code>red</Code> <Code>rgb(255, 0, 0)</Code> kimi,
            brauzerin default button mətni isə <Code>rgb(0, 0, 0)</Code> kimi çap olunur.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Hər iki komanda btn adlı class işlədir. Promo-nunku CSS module-dan gəlir. Hansı rənglər çap olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Module promo-nun .btn-ini hash-li class-a çevirdi və qayda yalnız o adı hədəfləyir. Host-un adi .btn-i promo-nun CSS-ində heç nəyə uymur, ona görə Buy default qara qalır."
          />
          <Quiz
            filename="predict.js"
            question="Host bütün button-ları göy rəngə boyayır. Promo öz qırmızı qaydası ilə shadow root-a mount olunur. Nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Qaydalar shadow root-u heç bir tərəfə keçmir: host-un göy qaydası promo-nun button-una çatmır, promo-nun qırmızı qaydası isə öz shadow tree-sində qalır."
          />
          <Quiz
            filename="predict.js"
            question="Bu PR-ı təsdiqləyərdinmi? O, promo-nun button qaydasını .card-a bağlayır. Host-un Buy button-u hansı rəngdədir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Xeyr. .card host-un da işlətdiyi addır, ona görə scope host-un Buy button-una uyur və o qırmızı olur. Prefix yalnız komandaya unikal olanda təcrid edir; CSS modules məhz bunu zəmanət verir."
          />
        </div>
      </Section>
    </Article>
  )
}
