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
 * Azerbaijani copy for "Reviewing a deploy pull request". Technical terms (pull request, release, deploy, migration,
 * rollout, rollback, config, health check, readiness, feature flag, flag store, load balancer, schema…) stay in
 * English.
 */

export const steps: StepCopy = [
  {
    title: 'Dörd hissəli release',
    caption:
      'Bütün release-i AI yazıb: migration, yeni config dəyəri, health check və feature flag. Hər hissə təkbaşına qaydasında görünür. Onu işləyəcəyi kimi review et.',
  },
  {
    title: 'Migration əvvəl işləyir',
    caption:
      'Deploy alətləri migration-ları yeni kod başlamamışdan əvvəl işlədir, ona görə bütün rollout boyunca v1 hələ də yeni schema üzərində xidmət edir. Migration total-ı amount adlandırır.',
  },
  {
    title: 'v1 dərhal sınır',
    caption:
      'v1 hələ də total-ı select edir və onun hər query-si fail olur. Ən pis deşik budur: v2 başlamamış bütün trafikə dəyir və kodu geri qaytarmaq sütunu geri gətirmir.',
  },
  {
    title: 'v2 rahat boot olur',
    caption:
      'Release PAYMENTS_URL əlavə edir, amma production-da onu heç kim təyin etməyib. v2 yenə başlayır, çünki müştəri ödəniş edənə qədər dəyəri heç nə oxumur.',
  },
  {
    title: 'İlk checkout fail olur',
    caption:
      'İlk ödəniş undefined-dan URL qurur və xəta atır. Real trafiki gözləyən config xətası. Process başlayanda hər tələb olunan dəyəri yoxla və o olmadan başlamaqdan imtina et.',
  },
  {
    title: 'Health check “hə” deyir',
    caption:
      'Health check həmişə 200 qaytarır, ona görə load balancer v2-yə real istifadəçilər göndərir və rollout davam edir. Readiness request-in ehtiyac duyduğunu yoxlamalıdır, burada ödəniş config-ini.',
  },
  {
    title: 'Flag açıq fail olur',
    caption:
      'Flag store timeout olanda kod yeni checkout-u hamı üçün açır. Yeni kodu qoruyan flag köhnə yola qayıtmalıdır ki, başqa yerdəki outage onu işə salmasın.',
  },
  {
    title: 'Risk sırası ilə',
    caption:
      'Review-u bu sıra ilə yaz. Migration işləyən kodu sındırır və rollback ilə geri qaytarılmır. Config və health check birlikdə istifadəçiləri sınıq checkout-a göndərir. Flag default-u yalnız outage zamanı dişləyir.',
  },
]

export const legend = [
  'review olunan hissə',
  'hələ review olunmamış hissə',
  'düzəliş / işləyir',
  'deşik və onun sındırdığı',
  'istifadə olunmur',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Deploy pull request-i sətir-sətir yox, <Term>işləyəcəyi kimi</Term> review olunur: sıra ilə, köhnə versiya
          hələ xidmət edərkən, production-un config-i ilə və pis gündə çökəcək dependency-lərlə. Hər hissə üçün üç
          sual ver: iki versiya eyni anda işləyəndə nə olur, ilk real request-də nə olur və bunu necə geri qaytarırıq.
          Sonra deşikləri diff-in sırası ilə yox, vurduqları zərərin sırası ilə yaz.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Migration-lar">
            koddan əvvəl işləyir və onunla birgə rollback olunmur. Rename və drop hələ xidmət edən versiyanı sındırır.
            Əvvəl genişləndir (əlavə et), sonra daralt (sil), ayrı release-lərdə.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Config">
            yeni tələb olunan dəyər onu oxuyan koddan əvvəl hər mühitdə olmalıdır, process də onu boot zamanı
            yoxlamalıdır.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Health check-lər">
            istifadəçilərin nə vaxt yeni versiyaya göndərilməsinə qərar verir. Həmişə “hə” deyən health check hər
            başqa deşiyi outage-ə çevirir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Flag-lər">
            flag store cavab verə bilməyəndə nəyin işləyəcəyinə qərar verir. Yeni kod soruşub “hə” eşidəndə aldığın şey
            olmalıdır, heç vaxt ehtiyat variant yox.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Release-i işləyəcəyi sıra ilə oxu: migration-lar, sonra config, sonra rollout, sonra trafik.',
            'Hər schema dəyişikliyi üçün yoxla ki, hələ xidmət edən versiya yeni schema ilə işləyir və rollback etsən əvvəlki versiya yenə işləyəcək.',
            'Hər yeni config dəyəri üçün production-un onu harada təyin etdiyini və boot zamanı onu yoxlayan sətri tap.',
            'Readiness check-in nəyi yoxladığına bax. Request fail olacaqsa, o da fail olmalıdır.',
            'Hər flag-in default-unu və flag store timeout olanda nə baş verdiyini yoxla.',
            'Deşikləri zərər radiusu və geri qaytarmağın çətinliyinə görə sırala, hər biri üçün düzəlişlə birgə.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="“Rollback edə bilərik”">
            Kod rollback olunur; data və schema yox. Silinmiş sütun yoxdur və ona ehtiyacı olan köhnə versiya rollback-dan
            sonra da fail olur (quiz 1). Hər hissə üçün rollback-ın nə demək olduğunu soruş.
          </Trap>
          <Trap title="Olmaq düzgün olmaq deyil">
            Dəyişənin olub-olmadığını yoxlayan check boş string üçün keçir. Dəyərin özünü yoxla: URL-i, rəqəmi,
            müddəti parse et (quiz 2).
          </Trap>
          <Trap title="Boolean-a oxşayan string-lər">
            Environment variable-lar string-dir, <Code>'false'</Code> isə truthy-dir. <Code>=== 'true'</Code> ilə
            müqayisə et və ya schema ilə parse et (quiz 3).
          </Trap>
          <Trap title="Console nə göstərir">
            v1 və v2 bir process-də bir real PostgreSQL database-ini bölüşən funksiyalardır; environment və flag store
            adi object-lərdir. Hər deşiyin öz dərsi var:{' '}
            <LessonLink course="pg" slug="safe-migrations">
              Safe migrations
            </LessonLink>
            ,{' '}
            <LessonLink course="ship" slug="config-fails-late">
              Config that fails late
            </LessonLink>
            ,{' '}
            <LessonLink course="ship" slug="health-checks">
              Health checks that lie
            </LessonLink>{' '}
            və{' '}
            <LessonLink course="ship" slug="feature-flags">
              Feature flags
            </LessonLink>
            .
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.mjs"
            question="Bu pull request-i approve edərdinmi? v2 legacy_total-ı işlətməyi dayandırır və sütunu silir; plan deyir ki, nəsə səhv getsə v1-ə rollback edəcəklər. Rollback-dan sonra nə olur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. v1 hələ də legacy_total yazır, ona görə rollback-dan sonra hər insert fail olur. v2-ni drop olmadan göndər, sütunu isə heç bir işləyən versiya onu işlətməyəndə sonrakı release-də sil."
          />
          <Quiz
            filename="predict.js"
            question="Boot zamanı config check-i hər tələb olunan key-i axtarır. PAYMENTS_URL deploy UI-da boş qalıb. Nə olur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Key var, ona görə process boot olur və ilk checkout fail olur. Təkcə key-ləri yox, dəyərləri yoxla: URL-i boot zamanı parse et və parse olunmursa dayan."
          />
          <Quiz
            filename="predict.js"
            question="Ops launch üçün NEW_CHECKOUT-u false edib. Yeni checkout açıqdırmı?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Bəli. 'false' boş olmayan string-dir, ona görə truthy-dir. === 'true' ilə müqayisə et və ya environment-i string-ləri boolean-a çevirən schema ilə parse et."
          />
        </div>
      </Section>
    </Article>
  )
}
