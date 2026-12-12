import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Sessions and JWTs". Technical terms (JWT, token, session id, header, payload, signature,
 * claim, HMAC, base64url, key, refresh token, cookie…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Üç hissə',
    caption:
      'sign() header-i və claim-ləri base64url ilə encode edir, sonra ikisinin də yalnız server-də olan key ilə HMAC-ını əlavə edir. Client bütün string-i saxlayır və geri göndərir.',
  },
  {
    title: 'Hər kəs onu oxuya bilər',
    caption:
      'Orta hissə base64url-dir, şifrələmə yox, encoding. Token-i tutan hər kəs claim-ləri oxuyur: ora heç vaxt secret və ya şəxsi data qoyma.',
  },
  {
    title: 'Payload-u dəyiş',
    caption:
      'Claim-ləri dəyişmək üçün key lazım deyil: role admin ilə yeni orta hissə encode et, köhnə header və signature-u saxla. Token yenə token kimi görünür.',
  },
  {
    title: 'Decode buna inanır',
    caption:
      'decode() payload-u oxuyur və signature-a heç baxmır. Ona güvənən kod base64 yaza bilən hər kəsə admin verir. Decode etmək verify etmək deyil.',
  },
  {
    title: 'Signature-u yenidən hesabla',
    caption:
      'verify() aldığı header və payload-un HMAC-ını öz key-i ilə hesablayır və signature ilə sabit vaxtda müqayisə edir.',
  },
  {
    title: 'Yanlış signature',
    caption:
      'Payload dəyişdi, deməli gözlənilən HMAC da dəyişdi və köhnə signature artıq uyğun gəlmir. Key olmadan hücumçu uyğun gələni düzəldə bilməz.',
  },
  {
    title: 'Əsl token keçir',
    caption:
      'Toxunulmamış token-in signature-u uyğundur və onun 1900 exp-i saxta saatın 1000-indən sonradır, ona görə claim-lər qaytarılır: ana, role user.',
  },
  {
    title: 'Vaxtı bitənə qədər',
    caption:
      '1901-də eyni token rədd olunur. exp JWT-nin işləməyi dayandırmasının yeganə daxili yoludur, ona görə verify onu yoxlamalıdır və qərarı server-in saatı verir.',
  },
  {
    title: 'Onu geri almaq olmur',
    caption:
      'Server-də token haqqında heç nə qeyd olunmur, ona görə logout onu ləğv edə bilmir: oğurlanmış JWT exp-ə qədər işləyir. Onu dəqiqələrlə məhdudlaşdır və server-in yoxladığı refresh token işlət, ya da session id.',
  },
]

export const legend = [
  'göndərildiyi kimi claim-lər',
  'header, key, server-in yoxlaması',
  'signature / verify olunub / düzgün rədd olunub',
  'saxta / yoxlanmadan güvənilib',
  'vaxtı bitib',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Login-dən sonra server istifadəçini hər request-də tanımalıdır. <Term>Session id</Term> server-in saxladığı
          record-a işarə edən random string-dir: kimisə logout etmək üçün record-u sil. <Term>JWT</Term> isə claim-ləri
          özündə daşıyır (kim, hansı role, nə vaxta qədər) və üstəlik signature, beləcə server-ə record lazım deyil,
          yalnız key. Bu signature-u hər şey edir: JWT-ni hər kəs oxuya bilər və client-in onu dəyişməsinə mane olan yeganə
          şey server-in hər request-də signature-u, algoritmi və vaxtı yoxlamasıdır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="header.payload.signature">
            iki base64url ilə encode olunmuş JSON obyekti və MAC (HS256: ortaq key ilə HMAC-SHA256) və ya signature
            (RS256, ES256: private key imzalayır, public key yoxlayır). Encode olunub, şifrələnməyib.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Əvvəl verify, sonra güvən">
            signature-u sənin seçdiyin algoritmlə yoxla, sonra <Code>exp</Code>-i (bir neçə servis üçün token verirsənsə{' '}
            <Code>iss</Code>, <Code>aud</Code>-u da). Yalnız bundan sonra claim-ləri oxu.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Ləğv yoxdur">
            server sonradan nə öyrənsə də, JWT vaxtı bitənə qədər etibarlı qalır. Qısa exp və server-də saxlanan refresh
            token, ya da sadə session id kimisə kəsməyə imkan verir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Saxlanılan kitabxana (jose, jsonwebtoken) işlət və qəbul etdiyin algoritmləri açıq ötür; heç vaxt token-in header-inə seçim etdirmə.',
            'verify nəzərdə tutduğun yerdə heç vaxt decode funksiyası çağırma. Diff-də girişə icazə verən hər şeyin yanında decode( axtar.',
            'Hər request-də exp-i yoxla və access token-ləri qısa ömürlü saxla (dəqiqələr); server-in ləğv edə bildiyi token ilə yenilə.',
            'Payload-a yalnız identifier-lər və role-lar qoy: token-i görən hər kəs, o cümlədən log-lar və brauzer extension-ları onu oxuya bilər.',
            'Bir backend-i olan bir veb tətbiq üçün HttpOnly, Secure, SameSite cookie-də random session id daha sadədir və ləğv oluna bilir.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="alg: none">
            JWT spec-i imzasız token müəyyən edir. Algoritmi header-dən oxuyan verifier onu qəbul edir; birinci quiz
            nəticəni göstərir. Algoritmi server tərəfdə sabitlə.
          </Trap>
          <Trap title="RS256 key qarışıqlığı">
            Verifier eyni key dəyişəni ilə həm RS256, həm HS256 qəbul edirsə, hücumçu sənin public key-ini HMAC secret-i
            kimi işlədib HS256 token-ləri imzalaya bilər. Hər key-ə bir algoritm.
          </Trap>
          <Trap title="localStorage-da token-lər">
            Səhifədəki istənilən script localStorage-ı oxuya bilər, ona görə bir XSS deşiyi token-i təhvil verir. HttpOnly
            cookie onu JavaScript-in əli çatmayan yerdə saxlayır (o zaman CSRF-ə diqqət et).
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə üç hissəni göstərmək üçün HS256 token-lərini <Code>node:crypto</Code> ilə əllə qurur; saat saxta
            saniyə sayıdır ki, exp sabit olsun. Key saxta yer tutucudur.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu verifier-i approve edərdinmi? O, token-in istədiyi hər algoritmi dəstəkləyir."
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Header alg none deyir, ona görə HS256 budağı atlanır və payload yoxlanmadan qaytarılır: hər kəs admin olur. Algoritmi server həll etməlidir və qalan hər şeyi rədd etməlidir."
          />
          <Quiz
            filename="predict.js"
            question="Token request log-undan kopyalanıb. Onun orta hissəsini decode etmək nə çap edir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Key olmadan, açıq JSON-da claim-ləri. Log-lar, proxy-lər və token-i görən hər kəs email ünvanını oxuya bilər. Şəxsi datanı payload-dan, token-ləri isə log-lardan kənarda saxla."
          />
          <Quiz
            filename="predict.js"
            question="İstifadəçi logout edir və server session-u unudur. İki yoxlama nə çap edir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Signature yenə verify olunur: token-də heç nə dəyişməyib, ona görə state-siz yoxlama yenə ana deyir. Logout-dan yalnız server tərəfdəki record xəbərdardır. Ləğv state istəyir: session store, denylist və ya qısa exp."
          />
        </div>
      </Section>
    </Article>
  )
}
