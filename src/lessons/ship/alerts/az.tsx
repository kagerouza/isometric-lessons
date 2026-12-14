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
 * Azerbaijani copy for "Alerts that matter". Technical terms (alert, page, on-call, rate, error, CPU, batch job,
 * health check, SLO, error budget, burn rate, runbook, dashboard…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'On dəqiqəlik metric-lər',
    caption:
      'Hər dəqiqənin request sayı, error sayı və CPU istifadəsi var. Gündüz trafiki dəqiqədə 2000 request və 1% error-dur, bu servis üçün normaldır.',
  },
  {
    title: 'Vacib olan incident',
    caption:
      'Gecə, 7-dən 9-a qədər dəqiqələrdə request-lərin 30%-i fail olur. Dəqiqədə cəmi 100 request, amma o fail-lərin hər biri ödəniş edə bilməyən real insandır. Kimisə oyatmalı olan budur.',
  },
  {
    title: 'Dörd qayda',
    caption:
      'Dörd alert qaydası, hər biri bir dəqiqənin funksiyası. Dövr hər qaydanı hər dəqiqəyə qarşı yoxlayır və nə vaxt page edəcəyini, gecəni tutub-tutmadığını deyir.',
  },
  {
    title: 'CPU səbəbdir, simptom yox',
    caption:
      'CPU qaydası 2-ci dəqiqədə, batch job məşğul olanda və hər istifadəçi yaxşı olanda page edir. Gecə request-lər fail olarkən CPU 10%-də idi, ona görə heç vaxt işə düşmədi.',
  },
  {
    title: 'Saylar trafiklə böyüyür',
    caption:
      'Error sayı gündəlik pik-də page edir: 8000-dən 80 error yenə 1%-dir. Gecə 100-dən 30 error 50-dən aşağı qalır. Say fail qədər trafiki də ölçür.',
  },
  {
    title: 'Rate gecəni tutur',
    caption:
      'Fail olan request-lərin payı istifadəçilərin hiss etdiyidir. O, gecə page edir, amma 4-cü dəqiqə üçün də: kimsə nəsə edə bilməmişdən əvvəl özü düzələn bir pis dəqiqə.',
  },
  {
    title: 'Ciddi olacaq qədər uzun',
    caption:
      'Ardıcıl üç pis dəqiqə tələb etmək qısa sıçrayışı nəzərə almır və bir dəfə, 9-cu dəqiqədə page edir. Bir page, bir real incident üçün.',
  },
  {
    title: 'Gözləməyin qiyməti',
    caption:
      'İstifadəçilər fail olarkən qayda üç dəqiqə gözlədi. Mübadilə budur: uzun pəncərə daha az yalançı page və daha gec real page deməkdir. Onu hər servis üçün bilərəkdən seç.',
  },
]

export const legend = [
  'bu addımda diqqətdə',
  'normal trafik / səs-küylü page',
  'yalnız istifadəçilər əziyyət çəkəndə page edir',
  'istifadəçilər əziyyət çəkir və ya boş yerə page',
  'sakit',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Page insanı oyadır. Buna yalnız istifadəçilər elə indi əziyyət çəkəndə və kimsə nəsə edə biləndə dəyər. Ona
          görə istifadəçilərin hiss etdiyi <Term>simptomlara</Term> alert qur (fail olan request-lər, yavaş
          request-lər, boşalmayan queue), <Term>rate</Term> kimi ki, threshold gecə saat 3-də də, pik-də də eyni məna
          versin, və <Term>kifayət qədər uzun</Term> ki, qısa sıçrayış olmasın. CPU, yaddaş və disk kimi səbəblər
          dashboard-lara gedir, simptom alert-i səni göndərəndə ora baxırsan.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Səbəb alert-ləri">
            heç nə pis olmayanda işə düşür (məşğul batch job) və nəsə pis olanda susur (10% CPU-da config xətası).
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Saylar">
            trafiklə böyüyür: pik-də səs-küylü, gecə kor. Request-lərə böl.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Saxlanan rate">
            “3 dəqiqə ərzində request-lərin 5%-dən çoxu fail oldu” incident-lər üçün page edir, sıçrayışları nəzərə
            almır.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="SLO burn rate">
            yetkin variant: hədəf qoy (30 gündə request-lərin 99.9%-i uğurlu) və error budget sürətlə xərclənəndə page
            et, qısa və uzun pəncərə birlikdə.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Yalnız istifadəçilərin hiss etdiyi simptomlar üçün page et. Səbəbləri (CPU, yaddaş, disk, pod restart-ları) dashboard-lara və ticket-lərə qoy.',
            'Saylara yox, rate və percentile-lərə alert qur: error-lar bölünsün request-lərə, p99 latency, queue yaşı.',
            'Şərti sıçrayışları ötürəcək qədər uzun pəncərə üçün tələb et və bunun real page-i nə qədər gecikdirdiyini yaz.',
            'Data olmamasına da alert qur: heç request olmaması adətən başqa yerdə outage deməkdir (quiz 3).',
            'Hər page əvvəlcə nəyi yoxlamağı deyən runbook-a link versin. Heç kimin nəsə edə bilmədiyi alert-i sil.',
            'Hər deploy zamanı eyni simptom alert-lərinə bax ki, pis release istifadəçilər yazmamışdan əvvəl page etsin.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Health check istifadəçi yoxlaması deyil">
            <Code>/health</Code> process-in işlədiyini deyir. Bir ödəniş üsulunu sındıran deploy onu yaşıl saxlayır
            (quiz 1). İstifadəçilərin etdiyi request-ləri yoxla və ya real işi görən sintetik request-i.
          </Trap>
          <Trap title="“Ardıcıl” sıfırlanır">
            Gəlib-gedən nasazlıq hər yaxşı dəqiqədə ardıcıl dəqiqə sayğacını sıfırlayır, ona görə vaxtın çoxunda fail
            ola bilər və heç vaxt page etməz (quiz 2). Əvəzində pəncərə üzrə rate işlət (“son 10 dəqiqədə”).
          </Trap>
          <Trap title="Sıfır bölünsün sıfıra">
            Trafik olmayanda error rate <Code>NaN</Code>-dır, <Code>NaN</Code> ilə hər müqayisə isə false-dur. Rate
            alert-ini trafikin normaldan çox aşağı düşməsi üçün alert-lə cütləşdir.
          </Trap>
          <Trap title="Console nə göstərir">
            Metric-lər əllə yazılmış siyahıdır, qaydalar isə adi funksiyalardır; real sistemlər (Prometheus, Datadog,
            CloudWatch) eyni növ ifadəni hər dəqiqə hesablayır. Percentile əsaslı alert-lər üçün percentile-lər düzgün
            hesablanmalıdır:{' '}
            <LessonLink course="ship" slug="percentiles">
              Percentiles, not averages
            </LessonLink>{' '}
            dərsinə bax.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu alert-i approve edərdinmi? /health fail olanda page edir. Deploy config-dən Visa key-i itirib. Kimsə page alırmı?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Page yoxdur. Health check yalnız database-in işlədiyini bilir, checkout-ların 40%-i isə fail olur. İstifadəçilərin hiss etdiyinə, checkout error rate-ə alert qur."
          />
          <Quiz
            filename="predict.js"
            question="Qayda error rate ardıcıl 3 dəqiqə 5%-dən çox olanda page edir. Nasazlıq gəlib-gedir. Neçə page olur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Heç biri. Doqquz dəqiqədən altısı pisdir, amma hər üçüncü pis dəqiqədən əvvəl yaxşı dəqiqə gəlir və sayğacı sıfırlayır. Əvəzində rate-in pəncərə üzrə ortasını götür ki, gəlib-gedən nasazlıq da toplansın."
          />
          <Quiz
            filename="predict.js"
            question="DNS səhvi hər istifadəçini başqa yerə göndərir, ona görə bu servis heç request almır. Error rate qaydası page edirmi?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Xeyr. 0 / 0 NaN-dır, NaN > 0.05 isə false. Ən pis outage sükut kimi görünür. Həmin saat üçün normaldan çox aşağı trafikə alert əlavə et."
          />
        </div>
      </Section>
    </Article>
  )
}
