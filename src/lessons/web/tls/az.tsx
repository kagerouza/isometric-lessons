import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "TLS". Technical terms (handshake, certificate, private key, session key, cipher suite, trust
 * store, CA, ClientHello, ServerHello, ALPN, round trip…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Certificate və onun private key-i',
    caption:
      'openssl bir key pair və certificate yaradır: public key, localhost adı və imza. Self-signed o deməkdir ki, certificate özü-özünə zəmanət verir; heç bir CA onu imzalamayıb.',
  },
  {
    title: 'Server hər ikisini saxlayır',
    caption:
      'tls.createServer key-i və certificate-i alır. Certificate açıqdır və hər client-ə gedir. Key isə server-dən heç vaxt çıxmır: o, certificate-in server-ə aid olduğunu sübut edir.',
  },
  {
    title: 'ClientHello',
    caption:
      'Client bir mesajla başlayır: dəstəklədiyi TLS versiyaları və cipher-lər, TLS 1.3-də isə artıq key share, yəni server-in seçəcəyi key exchange-ə bir təxmin.',
  },
  {
    title: 'Geriyə bir flight',
    caption:
      'Server öz key share-i (ServerHello), certificate-i, private key ilə qoyduğu imza və Finished ilə cavab verir. İndi hər iki tərəf eyni session key-ləri hesablaya bilir; heç kim onları göndərmədi.',
  },
  {
    title: 'Bu certificate-i kim imzalayıb?',
    caption:
      'Client certificate-in issuer-ini etibar etdiklərinin içində axtarır. Issuer certificate-in özüdür və siyahıda yoxdur, ona görə client DEPTH_ZERO_SELF_SIGNED_CERT ilə dayandırır.',
  },
  {
    title: 'Bu certificate-ə açıq şəkildə etibar et',
    caption:
      'ca ötürmək bu connection üçün etibar siyahısını əvəz edir: o, indi tam olaraq bu bir certificate-ə etibar edir, başqa heç nəyə. Local development CA da eyni cür işləyir, sadəcə bütün maşın üçün.',
  },
  {
    title: 'Eyni handshake indi keçir',
    caption:
      'Eyni ClientHello, geriyə eyni flight. Bu dəfə issuer client-in siyahısındadır və imza düz çıxır, ona görə s.authorized true-dur.',
  },
  {
    title: 'TLS 1.3: bir round trip',
    caption:
      'Key share ilk mesajda getdiyi üçün TLS 1.3-ə şifrəli data axmazdan əvvəl bir round trip lazımdır. TLS 1.2-yə iki lazım idi.',
  },
  {
    title: 'Cipher suite',
    caption:
      'TLS_AES_256_GCM_SHA384: data GCM rejimində AES-256 ilə şifrələnir və təsdiqlənir, SHA-384 isə key-ləri çıxarır. TLS 1.3-də key exchange həmişə ephemeral Diffie-Hellman-dır.',
  },
  {
    title: 'Ad uyğun gəlməlidir',
    caption:
      'İmzalayana etibar etmək kifayət deyil: certificate soruşduğun host-u da adlandırmalıdır. Onun subjectAltName-i localhost deyir, option-lardakı host da.',
  },
  {
    title: 'Şifrəli data axır',
    caption:
      'Server hello over TLSv1.3 yazır. Şəbəkədə bu, session key-lərlə möhürlənmiş ciphertext-dir; client-in data event-i isə açıq mətni geri alır.',
  },
  {
    title: 'TLS-in sənə verdiyi üç şey',
    caption:
      'Məxfilik (heç kimin göndərmədiyi session key-lər), bütövlük (GCM istənilən dəyişikliyi tutur) və kimlik (soruşduğun ad üçün, etibar etdiyin birinə qədər certificate chain).',
  },
]

export const legend = [
  'fokusdakı mesaj və ya certificate',
  'connection üzərində yolda',
  'etibarlı, təsdiqlənmiş, session key-lər',
  'rədd edilmiş certificate',
  'alınmış və ya sakit',
  'handshake-in dayandığı yer',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>TLS</Term> hər hansı HTTP göndərilməzdən əvvəl TCP connection-u bürüyür. Bir round trip-də iki tərəf versiya
          və <Term>cipher suite</Term> üzərində razılaşır, hər ikisinin eyni <Term>session key</Term>-ləri hesabladığı{' '}
          <Term>key share</Term>-ləri dəyişir, server isə kim olduğunu <Term>certificate</Term> və yalnız onun private
          key-inin qoya biləcəyi imza ilə sübut edir. Sonra client iki şeyi yoxlayır: certificate-in etibar etdiyi bir CA-ya
          qədər zəncirləndiyini və soruşduğu host-u adlandırdığını. Yalnız bundan sonra data şifrəli axır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="certificate">
            public key, adlar (subjectAltName) və issuer-in imzası. Self-signed o deməkdir ki, issuer və subject eynidir,
            ona görə kənardan heç kim ona zəmanət vermir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="trust store">
            client-in qəbul etdiyi CA-lar. Node Mozilla-nın siyahısını özü ilə gətirir; <Code>ca</Code> option-u onu bir
            connection üçün əvəz edir, <Code>NODE_EXTRA_CA_CERTS</Code> isə bütün process üçün ona əlavə edir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="session key-lər">
            hər iki tərəfdə ephemeral Diffie-Hellman exchange-dən çıxarılır. Onlar heç vaxt göndərilmir və sonradan
            oğurlanmış private key yazılmış trafiki aça bilmir (forward secrecy).
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'TLS 1.3-ə şifrəli data-dan əvvəl bir round trip lazımdır; TLS 1.2-yə iki lazım idi. Bərpa olunan session-lar data-nı ilk flight-da göndərə bilər (0-RTT).',
            'authorized yalnız chain etibarlı CA-ya çatanda true olur. Host adı yoxlaması (subjectAltName) ayrıdır və ERR_TLS_CERT_ALTNAME_INVALID ilə uğursuz olur.',
            'IP ünvanı ilə qoşulmaq certificate-i DNS adı üçün yox, həmin IP üçün yoxlayır. localhost və 127.0.0.1 fərqli adlardır.',
            'ALPN application protocol-u handshake-in içində seçir: server öz siyahısından client-in də təklif etdiyi ilk elementi götürür. HTTP/2 belə razılaşdırılır.',
            'Certificate açıqdır. Yalnız private key gizli qalmalıdır; onu kim saxlayırsa, o server ola bilər.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="rejectUnauthorized: false kimliyi söndürür">
            Connection yenə şifrəlidir, amma istənilən kəslə: ortadakı maşın öz certificate-ini göstərib hər şeyi oxuya
            bilər. Bunun əvəzinə, hətta development-də də, konkret certificate-ə <Code>ca</Code> ilə etibar et.
          </Trap>
          <Trap title="ca əvəz edir, əlavə etmir">
            <Code>ca</Code> ötürmək yalnız həmin certificate-lərə etibar etmək deməkdir, ona görə eyni client artıq açıq
            saytlara çata bilmir. Bütün process üçün şirkət root-u əlavə etmək üçün <Code>NODE_EXTRA_CA_CERTS</Code>-dən
            istifadə et.
          </Trap>
          <Trap title="Nümunə openssl-i çağırır">
            Node key pair yarada bilir (<Code>crypto.generateKeyPairSync</Code>), amma X.509 certificate yazan API-si
            yoxdur, ona görə nümunə Git for Windows, macOS və Linux ilə gələn openssl-i çağırır. Hər işə salınma yeni
            certificate yaradır; çap olunan heç nə onun byte-larından asılı deyil.
          </Trap>
          <Trap title="Cipher adları build-dən asılıdır">
            TLS_AES_256_GCM_SHA384 bu Node və OpenSSL-in öz aralarında seçdiyidir. Başqa build cütü
            TLS_CHACHA20_POLY1305_SHA256 və ya TLS_AES_128_GCM_SHA256 üzərində razılaşa bilər; üçü də TLS 1.3 suite-idir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Client certificate-ə etibar edir, amma localhost əvəzinə 127.0.0.1-ə qoşulur. Nə çap olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="İmza düz çıxır, çünki ca bu certificate-ə etibar edir. Amma certificate yalnız DNS:localhost adını daşıyır, client isə 127.0.0.1 IP ünvanını soruşub. Etibar və ad iki ayrı yoxlamadır və ad yoxlaması uğursuz olur."
          />
          <Quiz
            filename="predict.js"
            question="Client rejectUnauthorized-i söndürür və əlavə heç nəyə etibar etmir. Nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Handshake tamamlanır və data çatır, amma authorized false-dur və authorizationError səbəbini deyir. rejectUnauthorized: false ilə yoxlama yenə işləyir; sadəcə kodun onu oxumasa, nəticəsinə məhəl qoyulmur."
          />
          <Quiz
            filename="predict.js"
            question="Client versiyanı TLS 1.2 ilə məhdudlaşdırır və http/1.1-i h2-dən əvvəl yazır. Server h2-ni birinci yazır. Nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="maxVersion client-in TLS 1.3 təklif etməsinin qarşısını alır, ona görə hər iki tərəf TLS 1.2-də razılaşır. ALPN-də isə server qərar verir: öz siyahısını gəzir və client-in də təklif etdiyi ilk protocol-u götürür, bu da h2-dir."
          />
        </div>
      </Section>
    </Article>
  )
}
