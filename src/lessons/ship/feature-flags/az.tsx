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
 * Azerbaijani copy for "Feature flags". Technical terms (feature flag, flag, kill switch, rollout, deploy, rollback,
 * cache, hash, bucket, server, request…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Store-da flag',
    caption:
      'Feature flag kodun run zamanı soruşduğu dəyərdir. O, deploy-dan kənarda, flag servisində yaşayır, ona görə davranışı göndərmədən dəyişə bilərsən. Burada store bir object-dir.',
  },
  {
    title: 'Onu oxumağın iki yolu',
    caption:
      'Server A flag-i başlayanda bir dəfə oxuyub dəyəri saxlayır. Server B hər request-də store-dan soruşur. Review-da hər ikisi eyni görünür.',
  },
  {
    title: 'Onu yandır',
    caption:
      'Kimsə yeni checkout-u yandırır. B onu elə növbəti request-də göstərir. A hələ köhnəni göstərir: restart olana qədər belə davam edəcək, bu da növbəti deploy ola bilər.',
  },
  {
    title: 'Yeni kod yeni data yazır',
    caption:
      'Yeni checkout order-i item-lərin siyahısı kimi saxlayır. Ana flag yanılı ikən checkout edir, ona görə onun order-i yeni formadadır.',
  },
  {
    title: 'Kill switch',
    caption:
      'Nəsə səhvdir, ona görə flag yenidən söndürülür: deploy yox, rollback yox, hərəkət üçün saniyələr. Kill switch bunun üçündür. Ben köhnə yolla checkout edir.',
  },
  {
    title: 'Data yanılı qaldı',
    caption:
      'Flag-i söndürmək data-nı yox, kod yolunu dəyişdi. Köhnə kod sku və qty gözləyir, siyahı tapır və Ana-ya “undefined x undefined” göstərir.',
  },
  {
    title: 'Hər iki formanı həmişə oxu',
    caption:
      'Düzəliş: flag nəyin yazılacağına qərar verir, reader isə flag nə deyirsə desin, hər iki formanı başa düşür. Onda flag-i söndürmək artıq yazılmış order-lər üçün təhlükəsizdir.',
  },
  {
    title: 'Hash ilə rollout',
    caption:
      'Rollout flag-i bəzi istifadəçilər üçün yandırır. Flag adı və user id-ni 100 bucket-dən birinə hash et: eyni istifadəçi hər server-də, heç nə saxlamadan həmişə eyni bucket-ə düşür.',
  },
  {
    title: 'Onu 20%-ə qaldır',
    caption:
      '10-dan aşağı bucket-lər yanılı idi; indi 20-dən aşağı olanlar yanılıdır. 1000 istifadəçi 95 və 208 bölünür: faizə yaxın, amma dəqiq deyil.',
  },
  {
    title: 'Heç kim geri dönmür',
    caption:
      '10%-də yeni checkout-u olan hər kəsdə 20%-də də var. Request başına Math.random() ilə istifadəçilər onun səhifə yükləmələri arasında gəlib-getdiyini görərdi (quiz 1).',
  },
]

export const legend = [
  'indi dəyişir',
  'server, flag və ya data',
  'düzgün / uyğun',
  'köhnəlmiş flag / oxunmayan data',
  'flag söndürülüb',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Feature flag <Term>kodu deploy etməyi</Term> <Term>onu yandırmaqdan</Term> ayırır. Yeni kod gizli göndərilir və
          run zamanı oxunan dəyər onu kimin alacağına qərar verir. Bu, yalnız dəyər qərarın verildiyi yerdə oxunanda və
          onu söndürmək səni həqiqətən köhnə vəziyyətə qaytaranda işləyir. Kod dərhal geri qayıdır; flag yanılı ikən
          yazılan data isə qayıtmır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Bir dəfə oxumaq">
            başlanğıcda dəyişənə köçürülən flag artıq flag deyil: onu dəyişmək process restart olana qədər heç nəyi
            dəyişmir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Kill switch">
            riskli yolun ətrafındakı flag: incident zamanı deploy-u rollback etmək əvəzinə saniyələr içində söndürmək
            üçün saxlanılır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Tolerant reader">
            flag nəyin yazılacağına qərar verir; reader-lər flag indi nə deyirsə desin, artıq saxlanıla biləcək hər
            formanı emal edir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Stabil bucket-ləmə">
            <Code>hash(flag + user id) % 100 &lt; percent</Code>: eyni istifadəçi həmişə eyni bucket-ə düşür, faizi
            qaldırmaq isə yalnız istifadəçi əlavə edir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Flag-ləri qərarın verildiyi yerdə oxu: request başına və ya qısa cache ilə. Heç vaxt başlanğıcda constant-a köçürmə.',
            'Flag-i yandırmazdan əvvəl yoxla ki, flag sönülü kod flag yanılı kodun yazdığı hər şeyi oxuya bilir.',
            'İstifadəçiləri request başına Math.random() ilə yox, flag adı və user id-nin hash-i ilə bucket-lə.',
            'Hər flag-ə sahib və silinmə tarixi ver. Rollout bitəndə flag-i və ölü budağı sil.',
            'CI-da flag-in hər iki tərəfini test et, o cümlədən flag yanılı ikən data yazılandan sonra flag sönülü halı.',
            'Kill switch-lərin cache vaxtını qısa saxla, ya da flag servisi dəyişiklikləri push etsin.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Kill switch-i gecikdirən cache">
            Flag-ləri dəqiqələrlə cache etmək flag servisini qoruyur, amma həm də o deməkdir ki, switch-i basandan sonra
            incident dəqiqələrlə davam edir (quiz 2). Kill switch-in nə qədər tez işləməli olduğuna qərar ver və cache-i
            ona uyğun qur.
          </Trap>
          <Trap title="Hər experiment-də eyni istifadəçilər">
            Yalnız user id-ni hash etmək eyni 10%-i 10%-lik hər rollout-a salır (quiz 3), ona görə bir qrup istifadəçi bütün
            yeni riskləri birdən alır və nəticələr qarışır. Hash etdiyin şeyə flag adını da daxil et.
          </Trap>
          <Trap title="Ölməyən flag-lər">
            Hər flag qoruduğu kodda yolların sayını ikiqat artırır. Heç kimin silməyə cəsarət etmədiyi köhnə flag-lər
            heç kimin anlamadığı konfiqurasiyaya çevrilir. Flag-i silmək feature-u bitirməyin bir hissəsidir.
          </Trap>
          <Trap title="Console nə göstərir">
            Flag servisi yaddaşdakı object-dir, iki server iki funksiyadır, orders table-ı isə array-dir. Real flag
            servisləri (LaunchDarkly, Unleash, OpenFeature provider-ləri) eyni ideyanın üstünə caching və streaming əlavə
            edir. Flag altında yazılan data schema dəyişikliyi qədər diqqət tələb edir: bax{' '}
            <LessonLink course="ship" slug="deploy-order">
              Migrations and deploy order
            </LessonLink>
            .
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu rollout yeni checkout-u request-lərin 50%-inə verir. Ana səhifəni beş dəfə yükləyir. O, nə görür?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Hər request yenidən zər atır, ona görə bir istifadəçi köhnə ilə yeni arasında dəyişir, bir checkout-da başlanan səbət digərində bitə bilər. Request başına yox, stabil hash ilə istifadəçi başına qərar ver."
          />
          <Quiz
            filename="predict.js"
            question="Bu pull request-i approve edərdinmi? O, kill switch əlavə edir və flag-ləri beş dəqiqəlik cache edir. Switch 10 s-də söndürülür. Search nəyi istifadə edir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Bu halda yox. Cache-lənmiş dəyər onu dolduran request-dən 300 s sonraya qədər yaşayır, ona görə sınıq yol switch-dən sonra təxminən beş dəqiqə işləməyə davam edir. Kill switch-lər üçün qısa cache işlət, ya da servis dəyişiklikləri push etsin."
          />
          <Quiz
            filename="predict.js"
            question="İki experiment 1000 istifadəçinin hər birində 10%-də işləyir. Əvvəl yalnız user id ilə, sonra flag adı və user id ilə bucket-ləyəndə neçə istifadəçi hər ikisindədir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Yalnız user id ilə hər iki flag tam eyni istifadəçiləri seçir: birindəki hər kəs digərindədir. Hash-də flag adı olanda qruplar müstəqildir və 10%-in təxminən 10%-i üst-üstə düşür."
          />
        </div>
      </Section>
    </Article>
  )
}
