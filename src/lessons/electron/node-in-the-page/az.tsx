import type { StepCopy } from '../../../components/LessonPlayer'
import {
  Article,
  Code,
  KeyItem,
  KeyList,
  LessonLink,
  Rules,
  Section,
  Term,
  Trap,
  Traps,
} from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Node in the page". Technical terms (nodeIntegration, contextIsolation, sandbox, preload,
 * require, XSS, innerHTML, textContent, handler, CSP…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Başqasının şərhi',
    caption:
      'Tətbiq başqa istifadəçilərin yazdığı şərhləri göstərir. Bu şərh mətn deyil: içində kod olan onerror handler-li image tag-dır.',
  },
  {
    title: 'HTML kimi parse olunur',
    caption:
      'Səhifə şərhi innerHTML-ə qoyur. Bu, istənilən web tətbiqindəki eyni bug-dır: browser img element-i qurur və handler-i qoşur.',
  },
  {
    title: 'Köhnə ayarlar',
    caption:
      'Birinci pəncərə köhnə tutorial-lardakı ayarları işlədir: nodeIntegration açıq, contextIsolation bağlı. Səhifə require alır, sandbox isə sönür.',
  },
  {
    title: 'Handler işləyir',
    caption:
      'src=x yüklənmir, ona görə onerror işləyir. Bu pəncərədə onun kodu require-i çağıra bilir: inject olunmuş string-in indi Node-u var.',
  },
  {
    title: 'Fayl oxuyur',
    caption:
      'Şərh diskdən main.js-i oxudu. Burada yalnız ölçünü çap edir, amma eyni sətir istifadəçinin fayllarını oxuya və ya proqram işə sala bilərdi.',
  },
  {
    title: 'Default-lar',
    caption:
      'İkinci pəncərə heç bir ayar ötürmür. Electron 12 və 20-dən bəri default-lar belədir: contextIsolation açıq, nodeIntegration bağlı, sandbox açıq.',
  },
  {
    title: 'Eyni bug, Node yoxdur',
    caption:
      'Eyni şərh yenə işləyir və require is not defined. Səhifə adi web səhifəsidir, ona görə inject olunmuş kod diskə çata bilmir.',
  },
  {
    title: 'Hələ də bug-dır',
    caption:
      'Handler yenə işlədi. O, səhifəni oxuya, preload-un açdığı hər şeyi çağıra və IPC göndərə bilər. Default-lar zərəri məhdudlaşdırır; XSS-i düzəltmir.',
  },
  {
    title: 'Hər ikisini düzəlt',
    caption:
      'Default-ları saxla və etibarsız mətni textContent ilə göstər ki, mətn olaraq qalsın (quiz 3). CSP əlavə et ki, biri sızsa belə inline handler-lər işləməsin.',
  },
]

export const legend = ['indi işləyir', 'sakit vəziyyətdə', 'təhlükəsiz / bloklanıb / düzəliş', 'deşik: Node-a çatılıb və ya HTML inject olunub', 'boş']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Hər səhifədə başqasının mətnini script kimi işlədən bug-lar olur: <Term>cross-site scripting</Term>. Browser
          tab-ında həmin script səhifədə ilişib qalır. Node açıq olan Electron pəncərəsində isə eyni script{' '}
          <Code>require</Code>-i çağıra bilir, ona görə şərh, fayl adı və ya chat mesajı istifadəçinin maşınında fayl oxuya
          və proqram işə sala bilər. Inject olunmuş script-in nə qədər uzağa gedəcəyini üç ayar həll edir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="nodeIntegration">
            səhifəyə <Code>require</Code> və <Code>process</Code> qoyur. Electron 5-dən bəri default olaraq bağlıdır. Onu
            açmaq sandbox-u da söndürür.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="contextIsolation">
            preload-u ayrı JavaScript dünyasında işlədir, ona görə səhifə onun dəyişənlərinə və Node-a çata bilmir.
            Electron 12-dən bəri default olaraq açıqdır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="sandbox">
            renderer-i browser tab-ı kimi işlədir: hətta preload da <Code>fs</Code>-i yükləyə bilməyən kiçik{' '}
            <Code>require</Code> alır (quiz 2). Electron 20-dən bəri default olaraq açıqdır.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="XSS-in özü">
            üçü də açıq olanda belə bug olaraq qalır: script preload-un açdığı hər şeyi işlədə bilər. Onu browser-dəki
            kimi düzəlt.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Sənin yazmadığın hər hansı şeyi göstərən pəncərə üçün heç vaxt nodeIntegration: true və ya contextIsolation: false qoyma; istifadəçi data-sı, fayl adları və mesajlar da buna daxildir.',
            'sandbox-u açıq saxla. Preload-a Node lazımdırsa, həmin işi dar IPC çağırışının arxasında main-də gör.',
            'Etibarsız mətni innerHTML ilə yox, textContent və ya framework-ünün text binding-i ilə göstər.',
            'unsafe-inline olmadan Content-Security-Policy qoy ki, onerror kimi inline handler-lər işləməsin.',
            'Approve etməzdən əvvəl yeni kodda və köhnə tutorial-larda nodeIntegration, contextIsolation və sandbox: false axtar.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="“Səhifələrimiz lokaldır”">
            Öz fayllarından yüklənən səhifə də kənardan gələn data göstərir: sənədin adı, server cavabı, yapışdırılmış link.
            HTML səninkidir; içindəki mətn isə yox.
          </Trap>
          <Trap title="Təkcə isolation sandbox-u geri qaytarmır">
            nodeIntegration açıq və isolation açıq olanda səhifə <Code>require</Code> almır, amma sandbox bağlıdır və
            preload-un tam Node-u var (quiz 1). Sonra bir diqqətsiz preload sətri kifayətdir.
          </Trap>
          <Trap title="Frame-lər və yeni pəncərələr">
            <Code>nodeIntegrationInSubFrames</Code> və yeni pəncərənin miras aldığı ayarlar Node-u gözləmədiyin yerə geri
            gətirə bilər. Hər ikisini default-da saxla.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə iki gizli pəncərəni növbə ilə açan real Electron 39 tətbiqidir. Şərh nümunədəki string-dir; o, yalnız
            nümunənin öz <Code>main.js</Code>-inin ölçüsünü oxuyur. Web səhifələrində XSS:{' '}
            <LessonLink course="sec" slug="xss">
              XSS
            </LessonLink>{' '}
            və{' '}
            <LessonLink course="sec" slug="dom-xss">
              DOM XSS
            </LessonLink>
            ; CSP:{' '}
            <LessonLink course="web" slug="csp">
              CSP
            </LessonLink>
            .
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu pull request-i approve edərdinmi? O, nodeIntegration-ı açır və deyir ki, contextIsolation açıq qaldığı üçün bu normaldır. Preload və səhifə nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Səhifə həqiqətən require almır, ona görə iddia düzgün səslənir. Amma nodeIntegration sandbox-u söndürür və preload-un indi fs-i və qalan hər şeyi var. Flag heç nə qazandırmır və hər preload bug-ını pisləşdirir. Onu sil."
          />
          <Quiz
            filename="predict.js"
            question="Preload default ayarlarla işləyir (sandbox açıq). O, require-dən nə alır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Sandbox-dakı preload-un require funksiyası var, amma o yalnız qısa bir modul siyahısını yükləyir və fs onların arasında deyil. Diskə ehtiyacı olan iş IPC arxasında main-ə gedir."
          />
          <Quiz
            filename="predict.js"
            question="Pəncərədə köhnə, təhlükəli ayarlar var, amma səhifə şərhi textContent ilə göstərir. Səhifədə neçə şəkil var?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Heç biri. textContent şərhi text node edir, ona görə tag simvollar kimi göstərilir və işləyəcək handler yoxdur. Ayarlar hələ də səhvdir, amma bu bug yoxa çıxıb. Hər ikisini düzəlt."
          />
        </div>
      </Section>
    </Article>
  )
}
