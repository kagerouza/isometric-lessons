import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Crypto mix-ups". Technical terms (PRNG, CSPRNG, seed, token, hash, HMAC, IV, nonce,
 * keystream, XOR, auth tag, ciphertext, plaintext…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Saatdan token',
    caption:
      'Vaxtla seed olunmuş pseudo-random generator-un düzəltdiyi parol sıfırlama token-i. Random görünür, amma hər value seed-dən çıxır.',
  },
  {
    title: 'Hər saniyəni yoxla',
    caption:
      'Sıfırlamanı hücumçu özü istəyib, ona görə vaxtı bir dəqiqə dəqiqliyi ilə bilir. O, həmin aralıqdakı hər saniyə üçün eyni generator-u işlədir.',
  },
  {
    title: '61 cəhddə tapıldı',
    caption:
      'Saniyələrdən biri token-i tam təkrarlayır. Math.random da eyni növ generator-dur: sürətli, statistik cəhətdən yaxşı və bir neçə çıxışdan proqnozlaşdırıla bilən.',
  },
  {
    title: 'Sistemin CSPRNG-ini işlət',
    caption:
      'crypto.randomBytes əməliyyat sisteminin kriptoqrafik generator-unu oxuyur. 32 byte heç kimin təkrarlaya bilmədiyi 256 bit-dir; id-lər üçün randomUUID yaxşıdır.',
  },
  {
    title: 'Erkən dayanan müqayisə',
    caption:
      'steps() === kimi müqayisə edir: simvol-simvol, ilk fərqdə dayanaraq. Əvvəldən səhv olan təxmin bir addım çəkir.',
  },
  {
    title: 'Vaxt irəliləyişi göstərir',
    caption:
      'Üç düzgün simvol dörd addım, beşi altı addım çəkir. Çoxlu request-lər üzərində ölçülən bu fərq hücumçuya secret-i simvol-simvol tapmağa imkan verir.',
  },
  {
    title: 'Eyni key, eyni IV',
    caption:
      'seal() iki mesajı AES-GCM ilə bir key və bir IV altında şifrələyir. GCM key və IV-dən keystream düzəldir və onu mətnlə XOR edir, ona görə ikisi eyni stream-i paylaşır.',
  },
  {
    title: 'XOR key-i silir',
    caption:
      'a ⊕ b keystream-i çıxarır və iki plaintext-i bir-biri ilə XOR olunmuş halda qoyur. Bir mesajı, burada təxmin edilən şablonu bilmək key olmadan digərini verir.',
  },
  {
    title: 'Alətləri təyinatı ilə işlət',
    caption:
      'Hər mesaja təzə random IV, secret olan hər şeyə crypto.randomBytes, secret-lərə timingSafeEqual və datanı imzalamaq üçün sadə hash yox, HMAC.',
  },
]

export const legend = [
  'hücumçunun təxminləri və bildiyi mətn',
  'primitive və onun qoruduğu secret-lər',
  'təyinatı ilə işlədilib',
  'səhv işlədilib / sızıb',
  'siqnal yoxdur',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Kriptoqrafik primitive-lər yalnız öz şərtləri daxilində təhlükəsizdir: secret randomluq, heç vaxt təkrarlanmayan
          nonce, vaxt sızdırmadan müqayisə olunan secret-lər, iş üçün düzgün alət. Bu şərtlərdən birini pozan kod yenə
          işləyir, yenə random görünür və yenə hər testdən keçir. Sınıq yalnız kimsə ona hücum edəndə üzə çıxır. Kripto
          kodunun review-u əsasən riyaziyyatı yox, bu şərtləri yoxlamaqdır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Randomluq">
            <Code>crypto.randomBytes</Code>, <Code>randomUUID</Code> və <Code>randomInt</Code> əməliyyat sisteminin
            CSPRNG-indən gəlir. <Code>Math.random</Code>, <Code>Date.now()</Code> və təxmin edilən input-ların hash-ləri
            secret deyil.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Secret-lərin müqayisəsi">
            <Code>===</Code> ilk fərqli simvolda dayanır, ona görə vaxt təxminin nə qədərinin düzgün olduğunu açır.{' '}
            <Code>crypto.timingSafeEqual</Code> həmişə hər byte-ı oxuyur.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Hash, MAC, şifrələmə">
            hash (SHA-256) datanı kimin düzəltdiyi barədə heç nə sübut etmir; secret key ilə <Term>HMAC</Term> sübut edir.
            Şifrələmə datanı gizlədir, amma authentication olmadan (CTR, CBC) onun dəyişdirilməsinə imkan verir; AES-GCM
            hər ikisini edir, şərtlə ki, hər IV bir dəfə işlənsin.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Hər token, key, salt, IV və sıfırlama kodu crypto.randomBytes-dan (və ya randomUUID, randomInt) gəlir; heç vaxt Math.random və ya vaxtdan.',
            'Secret-ləri, MAC-ları və token-ləri eyni uzunluqlu buffer-lərdə crypto.timingSafeEqual ilə və ya hash-lərini müqayisə et.',
            'Datanı imzalamaq üçün secret key ilə crypto.createHmac işlət, heç vaxt sha256(secret + data): sadə SHA-256 length-extension saxtakarlığına imkan verir.',
            'AES-256-GCM (və ya ChaCha20-Poly1305) ilə şifrələ və hər mesaja təzə 12 byte-lıq random IV götür, onu auth tag ilə birlikdə ciphertext-in yanında saxla.',
            'Protokol dizayn etmə: saxlanılan kitabxana və ya platforma imkanı (TLS, session-lar, JWT kitabxanaları) işlət və onun default-larını saxla.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Təxmin edilən input-un hash-i təxmin edilir">
            <Code>sha256(email + Date.now())</Code> 64 random simvol kimi görünür, amma input-ları bir saniyə dəqiqliyi ilə
            bilən hər kəs min value yoxlayır. Birinci quiz bunu göstərir.
          </Trap>
          <Trap title="Şifrələnmiş dəyişdirilməz demək deyil">
            AES-CTR və ya CBC ilə hücumçu ciphertext-də bit-ləri çevirib plaintext-də eyni bit-ləri key olmadan çevirə
            bilər. İkinci quiz məbləği dəyişir.
          </Trap>
          <Trap title="Base64 şifrələmə deyil">
            Sabit string ilə XOR və ya geri çevrilən “obfuscation” da deyil. Key olmadan decode olunursa, heç nəyi qorumur.
          </Trap>
          <Trap title="Console nə göstərir">
            PRNG saxta saatla seed olunmuş kiçik Lehmer generator-udur və istənilən qeyri-kriptoqrafik generator-u əvəz
            edir (V8-in <Code>Math.random</Code>-u xorshift128+-dır, onun state-i bir neçə çıxışdan bərpa olunur).
            Key-lər və IV-lər hər işə salmada random-dur; bərpa olunan mətn isə yox.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu sıfırlama token-ini approve edərdinmi? O, email və vaxtın SHA-256-ıdır."
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Hər input məlum və ya təxmin ediləndir: email-i hücumçu özü yazıb və nə vaxt istədiyini təxminən bilir. Ən çoxu min hash onu tapır. crypto.randomBytes(32) işlət, yalnız onun hash-ini saxla və tez expire et."
          />
          <Quiz
            filename="predict.js"
            question="AES-CTR və kimsə key olmadan ciphertext-də bit-ləri çevirir. Nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="CTR keystream ilə XOR edərək şifrələyir, ona görə ciphertext-i ('10' ⊕ '99') ilə XOR etmək plaintext-i də eyni cür dəyişir. Deşifrə bunu hiss etməyə yol tapmır. AES-GCM kimi authenticated mode işlət."
          />
          <Quiz
            filename="predict.js"
            question="Eyni bit çevirməsi auth tag-ı yoxlanan AES-GCM-ə qarşı. Nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="GCM ciphertext üzərində tag hesablayır; final() onu yenidən hesablayır və fərqli olanda xəta atır, ona görə dəyişdirilmiş mesaj deşifrə olunmaq yerinə rədd edilir. Tag-ı həmişə qoy və yoxla, final() uğurlu olmamış plaintext-i işlətmə."
          />
        </div>
      </Section>
    </Article>
  )
}
