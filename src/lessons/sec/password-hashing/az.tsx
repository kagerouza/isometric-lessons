import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Storing passwords". Technical terms (hash, salt, password KDF, scrypt, argon2id, bcrypt,
 * dictionary, GPU, event loop, threadpool…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Sızmış cədvəl',
    caption:
      'Database dump-ı: istifadəçi adları və hər parolun salt-sız SHA-256-ı. ana ilə ben eyni parolu seçib, ona görə row-larında eyni hash var.',
  },
  {
    title: 'Ehtimal olunan parollar siyahısı',
    caption:
      'Hücumçu dictionary gətirir. Real siyahılarda milyardlarla sızmış parol olur; ideyanı göstərmək üçün yeddisi bəsdir.',
  },
  {
    title: 'Hər sözü bir dəfə hash et',
    caption:
      'SHA-256 sürətli olmaq üçün qurulub: GPU saniyədə milyardlarla hesablayır. Hücumçu hər sözü bir dəfə hash edir və hash-dən sözə map saxlayır.',
  },
  {
    title: 'Hər istifadəçini axtar',
    caption:
      'Hər sızmış hash indi bir map lookup-dır. Hər iki parol düşür və istifadəçi çoxaldıqca hücum yavaşlamır: bir cədvəl bütün dump-a xidmət edir.',
  },
  {
    title: 'Eyni parol, eyni hash',
    caption:
      'Cəmi yeddi təxmin, üstəlik eyni hash-lər ana ilə ben-in eyni parolu paylaşdığını kimsə sındırmamışdan əvvəl göstərdi. Başqa saytdakı eyni hash də uyğun gəlir.',
  },
  {
    title: 'Hər istifadəçiyə salt',
    caption:
      'hash() hər istifadəçi üçün 16 random byte götürür və onları parolla birlikdə scrypt-ə verir. Salt key-in yanında saxlanır; o secret deyil, sadəcə unikaldır.',
  },
  {
    title: 'Eyni parol, fərqli key-lər',
    caption:
      'ana ilə ben hələ də sunshine-ı paylaşır, amma key-ləri fərqlidir, cədvəl artıq bunu demir. Əvvəlcədən hesablanmış map yararsızdır: hər təxmin hər salt üçün yenidən hash olunmalıdır.',
  },
  {
    title: 'Hər təxminin qiyməti var',
    caption:
      'Bir sözü ana-ya qarşı yoxlamaq burada 10 ms-dən çox çəkir, qəsdən: N scrypt-in nə qədər yaddaş və vaxt istədiyini təyin edir. Saniyədə milyardlar core başına yüzə yaxın olur.',
  },
  {
    title: 'Login yenə işləyir',
    caption:
      'verify() scrypt-i ana-nın saxlanmış salt-ı ilə yenidən işlədir və timingSafeEqual ilə müqayisə edir; byte-lar harada fərqlənsə də eyni vaxt çəkir. Düzgün parol true verir.',
  },
  {
    title: 'Qəsdən yavaş',
    caption:
      'Password KDF işlət: node:crypto-dan scrypt, ya da saxlanılan kitabxanadan argon2id və ya bcrypt. Elə tənzimlə ki, server-ində bir login on millisaniyələrlə çəksin.',
  },
]

export const legend = [
  'hücumçunun təxminləri',
  'hash funksiyası və ayarları',
  'təhlükəsiz saxlanılıb / düzəliş',
  'sındırılıb / sızıb',
  'toxunulmayıb / işlənib bitib',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          İstifadəçi cədvəlinin sızacağı günə hazırlaş. Parol hash-i geri çevrilmir, amma təxmin edilə bilər: ehtimal
          olunan parolu hash et və müqayisə et. Bütün oyun bunun nə qədər sürətli getməsindədir. SHA-256 kimi ümumi hash
          sürətli olmaq üçün qurulub, ona görə hücumçu saniyədə milyardlarla təxmin yoxlayır, salt olmadan isə bir
          əvvəlcədən hesablanmış cədvəl bütün istifadəçiləri birdən sındırır. scrypt, argon2id və ya bcrypt kimi{' '}
          <Term>password KDF</Term> (key derivation function) qəsdən yavaş və yaddaş tələb edəndir, hər istifadəçiyə
          ayrıca salt götürür, beləcə hər təxmin hər istifadəçi üçün ayrıca real vaxt aparır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Sürətli və salt-sız">
            <Code>sha256(password)</Code>: eyni parollar eyni hash verir, dictionary bütün dump üçün bir dəfə hash
            olunur, qalanını GPU-lar edir. MD5, SHA-1 və SHA-256 hamısı bura aiddir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Salt">
            hər istifadəçi üçün random byte-lar, key-in yanında saxlanır. Onlar secret deyil; hər istifadəçinin hash-ini
            fərqli edir, beləcə heç nə əvvəlcədən hesablanmır və istifadəçilər arasında paylaşılmır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Qiymət">
            scrypt-in <Code>N</Code>-i (argon2id-in yaddaş və vaxt ayarları, bcrypt-in round-ları) bir təxminin nə qədər
            iş tələb etdiyini təyin edir. Server-in bunu login başına bir dəfə ödəyir; hücumçu isə hər istifadəçi üçün
            hər təxmində.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Parolları scrypt, argon2id və ya bcrypt ilə saxla; heç vaxt MD5, SHA-1, SHA-256 və ya hər hansı sürətli hash ilə, salt-lı olsa belə.',
            'Hər parol üçün təzə random salt (crypto.randomBytes-dan 16 byte), hash ilə birlikdə saxlanır; heç vaxt bütün tətbiq üçün bir salt.',
            'Parametrləri hash ilə saxla (N, r, p və ya kitabxananın encode etdiyi string) ki, sonra onları artırıb növbəti login-də yenidən hash edə biləsən.',
            'Törədilmiş key-ləri uzunluqların uyğun olduğunu yoxladıqdan sonra crypto.timingSafeEqual ilə müqayisə et; fərqli uzunluqda xəta atır.',
            'Parolu heç vaxt açıq mətnlə log-a yazma, email-lə göndərmə və saxlama, parolları heç vaxt şifrələmə: deşifrə oluna bilən hər şey deşifrə olunmuş halda sıza bilər.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Tətbiq boyu bir salt salt deyil">
            Hər hash-ə qatılan bir sabit başqa saytlar üçün qurulmuş cədvəlləri dayandırır, amma eyni parollar yenə uyğun
            gəlir və bir dictionary keçidi hamını sındırır. Birinci quiz bunu göstərir.
          </Trap>
          <Trap title="scryptSync event loop-u bloklayır">
            Hər çağırış thread-i on millisaniyələrlə tutur. Server-də callback versiyasını işlət (
            <Code>crypto.scrypt</Code>, libuv-un threadpool-unda işləyir) və login cəhdlərinə rate limit qoy.
          </Trap>
          <Trap title="bcrypt 72 byte-da dayanır">
            bcrypt parolun 72-ci byte-ından sonrakı hər şeyə məhəl qoymur. Yeni kod üçün argon2id və ya scrypt seç, ya da
            qəbul etdiyin uzunluğu məhdudlaşdır.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə Node 20-də yalnız <Code>node:crypto</Code> ilə işləyir. Salt-lar və key-lər hər işə salmada random-dur
            və çap olunmur; scrypt vaxtı qruplaşdırılmış göstərilir (10 ms-dən çox; noutbukda təxminən 30–60 ms).
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bunu approve edərdinmi? Parollar önə tətbiq salt-ı qoyularaq hash olunur."
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Salt hamı üçün eynidir, ona görə eyni parollar yenə eyni hash verir və SHA-256 yenə sürətlidir: salt önə qoyulmuş bir dictionary keçidi hər istifadəçini sındırır. Hər istifadəçiyə random salt ilə scrypt (və ya argon2id, bcrypt) işlət."
          />
          <Quiz
            filename="predict.js"
            question="Eyni salt ilə iki dəfə, sonra iki fərqli salt ilə scrypt. Nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="scrypt deterministikdir: eyni parol, salt və parametrlər həmişə eyni key verir, verify də belə işləyir. Fərqli salt fərqli key verir, buna görə salt onunla birlikdə saxlanmalıdır."
          />
          <Quiz
            filename="predict.js"
            question="Eyni string-lərdə, sonra fərqli uzunluqlu string-lərdə timingSafeEqual. Nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="O yalnız eyni uzunluqlu buffer-ləri müqayisə edir, əks halda ERR_CRYPTO_TIMING_SAFE_EQUAL_LENGTH atır. Törədilmiş key-lər həmişə eyni uzunluqdadır; başqa secret-lər üçün əvvəlcə hər iki tərəfi hash et və ya uzunluğu yoxla və uyğunsuzluğu bərabər deyil say."
          />
        </div>
      </Section>
    </Article>
  )
}
