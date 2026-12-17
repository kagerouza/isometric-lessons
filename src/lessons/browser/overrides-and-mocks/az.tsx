import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Overrides: try a fix on the live site". Technical terms (override, mock, request, response,
 * block, Local Overrides, deploy…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Canlı sayt sınıqdır',
    caption: 'API title göndərir, format.js isə name oxuyur, ona görə .trim() xəta atır və siyahı boş qalır. Düzəliş bir sözdür. İşləyib-işləmədiyini bilmək üçün onu deploy etmək yavaşdır.',
  },
  {
    title: 'Faylı override et',
    caption: 'Sources → Overrides-da bir dəfə local qovluq seç. Sonra format.js-i editor-da dəyiş və saxla: DevTools sənin kopiyanı o qovluqda saxlayır və server-inkinin yerinə onu verir.',
  },
  {
    title: 'Reload: düzəliş işləyir',
    caption: 'Reload-dan sonra səhifə sənin format.js-ini işlədir və hər iki todo-nu göstərir. Düzəlişi real API və real data ilə, build və deploy olmadan yoxladın.',
  },
  {
    title: 'Server onu heç görməyib',
    caption: 'Server-in həmin reload üçün log-unda /, app.js və API var, amma format.js yoxdur. Override brauzerinin içində cavab verib. Sənin kopiyanı başqa heç kim almır.',
  },
  {
    title: 'Boş response mock et',
    caption: 'Network-də API sətrinə sağ klik → Override content və body-ni [] ilə əvəz et. İndi real data-nın heç vaxt yaratmadığı boş state-i görə bilərsən.',
  },
  {
    title: '500 mock et',
    caption: 'Override-lar status-u və header-ləri də dəyişə bilər (Response Headers tab-ı → edit). 500 ilə səhifə öz xəta mesajını göstərir, əks halda yalnız server-i sındırmaqla yoxlaya biləcəyin yol.',
  },
  {
    title: 'Request-i blokla',
    caption: 'Sağ klik → Block request URL və fetch heç bir response olmadan uğursuz olur. load()-da catch yoxdur, ona görə səhifə “Failed to fetch” atır və heç nə göstərmir. Bloklamaq override-ların tapmadığı bug-ı tapdı.',
  },
  {
    title: 'Network kimin blokladığını deyir',
    caption: 'Sətir blocked: inspector göstərir, DevTools-un özünə verdiyi ad. Override olunmuş sətirlərin Name sütununda bənövşəyi nöqtə olur, ona görə dünəndən qalmış mock-u görmək asandır.',
  },
]

export const legend = ['indi işdədir', 'sakit duran fayl', 'düzəliş, səhifənin göstərdiyi', 'sınıq, uğursuz, bloklanıb', 'server-də var, heç istənməyib']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Səhifə ilə server arasında brauzerin dayanır və DevTools request çıxmazdan əvvəl ona cavab verə bilər.{' '}
          <Term>Override</Term> faylı və ya API response-unu öz kopiyanla əvəz edir; <Term>block</Term> isə request-i
          birbaşa uğursuz edir. Hər ikisi yalnız sənin brauzerində və yalnız DevTools açıq olanda baş verir, ona görə
          server-ə və ya başqasının session-ına toxunmadan düzəlişi production-da yoxlaya, UI-a boş siyahı və ya 500
          göstərə bilərsən.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Local Overrides">
            Sources → Overrides → Select folder. Bundan sonra Sources-da (və ya Elements-in Styles-ında) dəyişib
            saxladığın hər fayl o qovluğa yazılır və hər yükləmədə oradan verilir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Override content və headers">
            Network-də sətrə sağ klik → Override content (response body) və ya Override headers. Eyni qovluq, eyni
            mexanizm, fetch response-ları üçün də.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Request blocking">
            sağ klik → Block request URL və ya <Code>*/api/*</Code> kimi pattern-lərlə Network request blocking
            bölməsi. Request şəbəkə onu atıbmış kimi uğursuz olur.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Real server">
            override və ya blok olunmuş request-i heç görmür, başqa heç bir istifadəçi də.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Nəyin override olunduğunu oxumaq">
        <p>
          Override-lar diskində, hər host üçün bir alt qovluqda yaşayır və sən <Term>Enable Local Overrides</Term>-un
          işarəsini götürənə və ya faylı silənə qədər açıq qalır. Network hər override olunmuş sətri adının yanında
          bənövşəyi nöqtə ilə işarələyir, Sources → Overrides tab-ı isə əvəz etdiyin hər faylı siyahıya alır. Bloklanmış
          sətirlər qırmızı ilə <Code>blocked: inspector</Code> (DevTools-un özünə verdiyi ad) göstərir. “API boş siyahı
          qaytarır” deməzdən əvvəl o nöqtəni yoxla: dünən etdiyin mock ən çox rast gəlinən yalançı həyəcandır. Bundle
          olunmuş app-da düzəlişi yoxlamaq üçün build olunmuş faylı override et və onun içində axtar, və ya source
          map-lər işlət; bax{' '}
          <LessonLink course="debug" slug="source-maps">
            Debugging kursuna
          </LessonLink>
          . Override-lar request-i yox, response-u dəyişir: yavaş şəbəkənin nə etdiyini görmək üçün əvəzinə throttle et.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Bir sətirlik düzəlişi build və deploy etməzdən əvvəl override ilə canlı saytda yoxla.',
            'Boş, xəta və yavaş state-ləri backend-in sınmasını gözləməklə yox, response-u override etməklə yoxla.',
            'Heç bir response olmayanda nə baş verdiyini görmək üçün request-i blokla: o yolda adətən catch olmur.',
            'Override əlavə etdikdən sonra reload et: o, səhifənin artıq yüklədiyini yox, növbəti request-i dəyişir.',
            'İşin bitəndə override-ları söndür və API-ni günahlandırmazdan əvvəl bənövşəyi nöqtəni yoxla.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="“Mənim kompüterimdə işləyir”, sözün həqiqi mənasında">
            Override səhifəni yalnız sənin üçün düzəltdi, başqa heç kim üçün yox. Dəyişikliyi source-a köçür və ship et;
            override qovluğu deploy deyil. Tərsi də ağrıdır: köhnə override ship olunmuş düzəlişi gizlədə bilər.
          </Trap>
          <Trap title="500 və bloklanmış request fərqli testlərdir">
            Mock olunmuş 500 response-dur, ona görə <Code>fetch</Code> resolve olur və <Code>res.ok</Code> false-dur.
            Bloklanmış request-in response-u yoxdur, ona görə <Code>fetch</Code> reject olur. Dərsin app-ı birincini emal
            edir, ikincidə isə çökür: hər ikisini yoxla.
          </Trap>
          <Trap title="Console-un göstərdiyi">
            Nümunə localhost:5300-də xidmət olunan kiçik saytdır və headless Edge-də açılır. <Code>run.js</Code> onu
            DevTools pəncərəsinin işlətdiyi Chrome DevTools Protocol üzərindən idarə edir: <Code>page.override()</Code>{' '}
            <Code>Fetch.enable</Code>-ı açır və uyğun request-lərə Local Overrides-ın arxasındakı mexanizm olan{' '}
            <Code>Fetch.fulfillRequest</Code> ilə cavab verir, <Code>page.block()</Code> isə{' '}
            <Code>Network.setBlockedURLs</Code>-dur. <Code>served()</Code> test server-inin öz log-udur, dərs override
            olunmuş faylın ona heç çatmadığını onunla göstərir. <Code>browser ·</Code> ilə başlayan sətirlər səhifənin öz
            console mesajlarıdır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Override səhifə yükləndikdən sonra əlavə olunur. Səhifə Refresh-dən əvvəl və sonra nə göstərir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Override təyin olunduqdan sonra edilən request-lərə cavab verir. Birinci fetch artıq baş verib, ona görə səhifə hələ də 1 deyir. Refresh yenidən fetch edir, override olunmuş []-ni alır və 0 deyir."
          />
          <Quiz
            filename="predict.js"
            question="API 500 kimi mock olunub. Səhifə, Network paneli və server hər biri nə görür?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Səhifə də, Network sətri də 500 görür, çünki brauzer üçün bu real response-dur. Server-in log-unda səhifə və app.js var, amma /api/todos yoxdur: mock request çıxmazdan əvvəl cavab verib."
          />
          <Quiz
            filename="predict.js"
            question="Bu PR-ı təsdiq edərdinmi? API [] qaytaranda göstəriləcək boş state əlavə edir."
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Xeyr. todos === [] yeni array ilə müqayisə edir, ona görə heç vaxt true olmur və boş siyahı “0 todos” göstərir. API-ni [] ilə override etmək bunu bir reload-da göstərir; əvəzinə todos.length === 0 yoxla."
          />
        </div>
      </Section>
    </Article>
  )
}
