import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Rate limiting". Technical terms (rate limit, token bucket, login, endpoint, request, IP,
 * process, store, upsert, lockout…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Login və söz siyahısı',
    caption:
      'ana-nın parolu sunshine-dır, hücumçunun siyahısında 900-cü. Real siyahılarda milyonlarla sızmış parol olur və adi parollar birinci gəlir. Hücumçu saniyədə 10 təxmin göndərir.',
  },
  {
    title: 'Heç nə yox demir',
    caption:
      'Təxmin 1, pw1, parol yoxlamasına çatır və səhvdir. Login dərhal cavab verir və heç nə bu hesabın indicə uğursuz olduğunu yadda saxlamır.',
  },
  {
    title: '90 saniyəyə tapıldı',
    caption:
      'Təxmin 900 sunshine-dır. 900 cəhdin hər biri yoxlanıldı və hesab bir dəqiqə yarıma düşdü. Limit olmadan login formu parol təxmin etmə API-sidir.',
  },
  {
    title: 'Token-lərlə dolu bucket',
    caption:
      'limiter(5, 1) hər key-ə dəqiqədə 1 dolan 5 token-lik bucket verir. Cəhd bir token xərcləyir; boş bucket yox deməkdir. Buradakı key hesabdır, ana.',
  },
  {
    title: 'Beş sürətli cəhd',
    caption:
      'İlk beş təxminin hər biri bir token götürür və parol yoxlamasına çatır. Bir neçə dəfə səhv yazan insan limiter-i heç hiss etmir.',
  },
  {
    title: 'Altıncı rədd olunur',
    caption:
      'Bucket boşdur, ona görə allow() parola baxılmamış false qaytarır. Hücumçu hər 100 ms-dən bir göndərməyə davam edir; hər biri rədd olunur və server-ə demək olar ki, heç nəyə başa gəlmir.',
  },
  {
    title: 'Hər dəqiqə bir əlavə',
    caption:
      'Sətir 13 keçən vaxtı rate-ə vurub geri əlavə edir. t = 60 s-də bir tam token olur, beləcə təxmin 6 keçir, sonra bucket yenə boşalır. Sürət artıq önəmli deyil, yalnız vaxt.',
  },
  {
    title: '90 s əvəzinə 14.9 saat',
    caption:
      'Eyni 900 təxmin indi 14.9 saat və 536,101 rədd alır. Parol sonda yenə düşür: limit alert-in, lockout email-inin və ya ikinci faktorun işləməsi üçün vaxt qazandırır.',
  },
  {
    title: 'Hesaba görə, IP-yə görə, ortaq',
    caption:
      'Hesaba görə bucket bu hücumu dayandırır; IP-yə görə olan isə bir parolun bütün hesablarda sınanmasını. Bu Map isə bir prosesdə yaşayır: bir neçə server olanda counter-ləri ortaq store-da saxla.',
  },
]

export const legend = [
  'təxmin, gəldiyi kimi',
  'bucket-dəki token-lər / saat',
  'limiter tərəfindən rədd olunub',
  'parol tapılıb',
  'səhv təxmin / boş yer',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Login endpoint-i bir suala cavab verir, bu parol düzdürmü, həm də sən soruşa bildiyin qədər tez. Online
          təxmin bunu axtarışa çevirir, sızmış parollar siyahısı isə axtarışı qısaldır. <Term>Rate limit</Term>{' '}
          təxmini səhv etmir; təxmini yavaşladır ki, hücum saatlara və ya illərə uzansın və başqa şeyin (alert, lockout
          email-i, ikinci faktor) işə düşməyə vaxtı olsun. Nümunə hücumu saxta saatda simulyasiya edir: təxminlər və
          dolmalar hesablanır, heç nə gözləmir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Token bucket">
            hər key-in ən çox <Code>size</Code> token-i olur və dəqiqədə <Code>perMin</Code> geri qazanır; request bir
            token xərcləyir və ya rədd olunur. Normal istifadənin ani partlayışları sığır; davamlı təxmin sığmır.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Key-ləri seç">
            hesaba görə limit bir istifadəçiyə çoxlu təxmini dayandırır. IP-yə (və şəbəkəyə) görə limit bir adi
            parolun çox istifadəçidə sınanmasını dayandırır, buna <Term>password spraying</Term> deyilir. Hər ikisini
            işlət; onlar fərqli hücumları dayandırır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Ortaq, atomic counter-lər">
            <Code>Map</Code> bir prosesdə yaşayır. Bir neçə server olanda counter-ləri hamının gördüyü yerdə saxla və
            onları bir statement-də yenilə, yoxsa hər server hücumçuya öz payını verir (update-in niyə atomic olmalı
            olduğunu <LessonLink course="conc" slug="read-modify-write">read-modify-write</LessonLink> izah edir).
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Secret yoxlayan hər endpoint-i limitlə: login, parol bərpası, OTP və 2FA kodları, API key-lər, dəvət link-ləri.',
            'Həm hesaba, həm IP-yə görə limitlə; yalnız birini limitləmək digər hücumu açıq qoyur.',
            'Limiti bahalı işdən (parol hash-i) əvvəl yoxla ki, rədd etmək ucuz qalsın.',
            'Rədd olunanlara 429 və Retry-After ilə cavab ver; hesabın mövcud olub-olmadığını açma.',
            'Login-ə birdən çox proses xidmət edəndə counter-ləri atomic update-li ortaq store-da saxla.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Sərt lockout-lar silahdır">
            5 uğursuzluqdan sonra hesabı bir günlük bağlamaq hər kəsə hər kəsi bağlamağa imkan verir. Sərt bağlamaq
            əvəzinə yavaşlatmanı, CAPTCHA-nı və ya sahibinə bildirişi seç.
          </Trap>
          <Trap title="Hansı IP?">
            Proxy arxasında <Code>req.socket.remoteAddress</Code> proxy-nin IP-sidir. <Code>X-Forwarded-For</Code>-u
            yalnız etibar etdiyin proxy-lərdən oxu, yoxsa hər client öz IP-sini seçir.
          </Trap>
          <Trap title="Limiti keçən sürətli yol">
            Öz yoxlaması olan və limiti olmayan ikinci route (API login, mobil endpoint, bir request-də çoxlu login-i
            birləşdirən GraphQL) birincini boşa çıxarır. URL-i yox, yoxlamanı limitlə.
          </Trap>
          <Trap title="Console nə göstərir">
            Saxta saatda adi Node: hücumçu simulyasiya olunmuş vaxtın hər 100 ms-ində təxmin göndərir, bucket isə keçən
            simulyasiya dəqiqələri qədər dolur. Üçüncü quiz PostgreSQL 18-də təzə database-də işləyir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu login limitini approve edərdinmi? Hücumçu bir parolu 1000 hesabda sınayır."
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Hər hesabın bucket-i təzədir, ona görə 1000 cəhdin hamısı 100 simulyasiya saniyəsində keçir. Adi parolla o hesabların bəziləri açılır. Yalnız hesaba görə yox, IP-yə görə də bucket əlavə et (və hesablar üzrə uğursuzluqları izlə)."
          />
          <Quiz
            filename="predict.js"
            question="Load balancer arxasında iki server, hər birinin öz 5 cəhdlik limiter-i var. Neçə cəhd keçir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Hər prosesin öz Map-i var, ona görə ana hər server-də 5 cəhd alır: cəmi 10, daha çox server isə daha çox cəhd deməkdir. Counter-i bütün server-lərin paylaşdığı store-da saxla."
          />
          <Quiz
            filename="predict.js"
            question="PostgreSQL-də ortaq counter, eyni anda səkkiz request. Neçəsinə icazə verilir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Upsert bir statement-də artırır və yeni sayı qaytarır, eyni key üzrə eyni vaxtlı upsert-lər bir-birini gözləyir, ona görə saylar təkrarsız 1-dən 8-ə qədərdir. Düz 5-inə icazə verilir. Oxu, sonra ayrıca yaz olsaydı, bir neçə request eyni sayı görərdi."
          />
        </div>
      </Section>
    </Article>
  )
}
