import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "OAuth and PKCE". Technical terms (authorization code, token, PKCE, code verifier, code
 * challenge, state, redirect URI, callback, endpoint, client secret…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'ana üçün code',
    caption:
      'ana authorization server-də login edir, o da URL-də birdəfəlik code ilə tətbiqə geri redirect edir. Tətbiq həmin code-u token-ə dəyişəcək.',
  },
  {
    title: 'Code sızır',
    caption:
      'URL təhlükəsiz yer deyil: proxy və server log-ları, Referer header-i, brauzer tarixçəsi və ya telefonda eyni redirect-i qeydiyyatdan keçirmiş başqa tətbiq onu oxuya bilər.',
  },
  {
    title: 'Hücumçu onu dəyişir',
    caption:
      'PKCE olmadan token endpoint-i code-dan başqa heç nə istəmir (mobil və ya brauzer tətbiqi client secret saxlaya bilmir). Kim birinci gəlsə, ana üçün token alır.',
  },
  {
    title: 'Tətbiq gecikir',
    caption:
      'Code-lar bir dəfə işləyir, ona görə əsl tətbiqin dəyişməsi alınmır. ana xəta görür və yenidən login edir; hücumçuda isə işləyən token qalır.',
  },
  {
    title: 'PKCE: secret verifier',
    caption:
      'Login başlamazdan əvvəl tətbiq 32 random byte, yəni code verifier düzəldir və onu yaddaşda saxlayır. O heç vaxt URL-də görünmür.',
  },
  {
    title: 'Yalnız onun hash-i çıxır',
    caption:
      'Login request-i s256(verifier), yəni code challenge daşıyır. Server onu code ilə birlikdə saxlayır. Hash-i yoxlamaq olur, geri çevirmək olmur.',
  },
  {
    title: 'Təkcə oğurlanmış code alınmır',
    caption:
      'Hücumçuda yenə code var, amma redeem() indi onunla göndərilən verifier-i hash edir və challenge ilə müqayisə edir. Heç nə göndərilməyib, ona görə heç nə uyğun gəlmir.',
  },
  {
    title: 'Təxmin kömək etmir',
    caption:
      'Uydurulmuş istənilən verifier başqa şeyə hash olunur. Verifier 256 random bit-dir və hücumçu yalnız onun hash-ini görüb, ona görə təxmin etmək üçün heç nə yoxdur.',
  },
  {
    title: 'Tətbiq login-i özünün başladığını sübut edir',
    caption:
      'Əsl tətbiq code-u verifier-i ilə göndərir. Onun hash-i challenge-ə uyğundur, beləcə bu login-i yalnız onu başladan tətbiq bitirə bilər.',
  },
  {
    title: 'Həmişə PKCE və state',
    caption:
      'Hər client üçün PKCE (S256) ilə authorization code flow işlət və callback-də state-i yoxla ki, heç kim öz login-ini istifadəçinin session-una soxa bilməsin.',
  },
]

export const legend = [
  'yoldakı code və ya təxmin',
  'server-də və ya tətbiqdə saxlanılır',
  'token düzgün verilib / düzgün rədd olunub',
  'səhv tərəfə token / xəta',
  'işlənib bitib',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Authorization code flow</Term>-da istifadəçi başqasının server-ində (Google, GitHub, identity provider-in)
          login edir, o da brauzeri URL-də qısa ömürlü code ilə tətbiqinə qaytarır. Tətbiqin həmin code-u token-lərə
          dəyişir. Zəif nöqtə code-dur: o URL-lərdən keçir, ona görə görünə biləcəyini fərz et. <Term>PKCE</Term> (Proof
          Key for Code Exchange) code-u login-i başladan tətbiq nüsxəsinə bağlayır. Tətbiq random verifier saxlayır,
          əvvəldə yalnız onun hash-ini göndərir, sonda isə verifier-in özünü göstərməlidir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="code_verifier">
            32 random byte, base64url ilə encode olunub, tətbiqdə saxlanır (yaddaşda və ya istifadəçinin session-unda).
            O, token request-inə qədər heç yerə getmir, token request-i isə brauzerin ünvan sətrindən yox, birbaşa
            server-ə gedir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="code_challenge">
            <Code>base64url(sha256(verifier))</Code>, <Code>code_challenge_method=S256</Code> ilə login request-i ilə
            göndərilir. Onu görmək verifier-i açmır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="state">
            redirect-dən əvvəl istifadəçinin session-unda saxlanan və callback-də müqayisə olunan random value. O,
            hücumçunun öz login-ini qurbanın brauzerində tamamlamasına mane olur.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Hər client üçün, server tərəfli tətbiqlər də daxil, PKCE (S256) ilə authorization code flow işlət; heç vaxt implicit flow.',
            'Verifier, state və nonce-u crypto.randomBytes ilə yarat, hər login cəhdinə bir dəst, callback-dən sonra at.',
            'Callback-də code ilə nəsə etməzdən əvvəl state-i session-dakı value ilə müqayisə et.',
            'Provider-də dəqiq redirect URI-lər qeydiyyatdan keçir; heç vaxt wildcard və ya prefix uyğunluğu.',
            'Əllə qurulmuş request-lər yerinə saxlanılan client kitabxanası (openid-client) seç; onun qaytardığı token-in issuer və audience-ini yoxla.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="method plain">
            <Code>code_challenge_method=plain</Code> verifier-in özünü challenge kimi göndərir, ona görə login URL-ini
            görən hər kəs onu əldə edir. Həmişə S256.
          </Trap>
          <Trap title="Login CSRF">
            State yoxlaması olmadan hücumçu qurbana hücumçunun öz code-unu daşıyan callback linki göndərə bilər. Qurban
            hücumçu kimi login olur və qurbanın sonra saxladığı hər şey, məsələn kart, hücumçunun hesabına düşür. Birinci
            quiz bunu göstərir.
          </Trap>
          <Trap title="Front end-də token-lər">
            Refresh token saxlayan single-page app onları itirməkdən bir XSS uzaqdadır. Token-ləri server tərəfdə saxlayıb
            brauzerə session cookie verən backend-for-frontend daha təhlükəsiz formadır.
          </Trap>
          <Trap title="Console nə göstərir">
            Bir proses daxilində simulyasiya: <Code>authorize()</Code> və <Code>redeem()</Code> provider-in /authorize
            və /token endpoint-lərini, oğurlanmış code isə log-dan və ya başqa tətbiqdən oxunanı əvəz edir. Code-lar və
            verifier-lər hər işə salmada random-dur və çap olunmur.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu callback-i approve edərdinmi? State optional olduğu üçün atlanır. Nə çap olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Callback istənilən code-u qəbul edir, ona görə Mallory-nin linki Ana-nın brauzerini Mallory-nin hesabına login edir. Ana-nın sonra saxladığı hər şey Mallory-yə gedir. Code-u dəyişməzdən əvvəl query.state-i session.state ilə müqayisə et və uyğunsuzluğu rədd et."
          />
          <Quiz
            filename="predict.js"
            question="Authorization server redirect_uri-ni startsWith ilə yoxlayır. Nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="İkisi də keçir: https://app.io.evil.net https://app.io ilə başlayır. Ora göndərilən code hücumçunun server-inə düşür. Redirect URI-lər simvolbəsimvol dəqiq uyğun gəlməlidir."
          />
          <Quiz
            filename="predict.js"
            question="Eyni code iki dəfə dəyişdirilir. Nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Code birdəfəlikdir: birinci dəyişmə onu silir, ikincisi heç nə tapmır. Buna görə oğurlanmış code yarışdır və buna görə PKCE vacibdir: onsuz hücumçu ilə token arasında yalnız bu yarış dayanır."
          />
        </div>
      </Section>
    </Article>
  )
}
