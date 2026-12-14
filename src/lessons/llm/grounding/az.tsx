import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Confident and wrong". Technical terms (hallucination, grounding, prompt, system prompt, template,
 * token, retrieval, eval, structured output, stop_reason, API…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Heç görmədiyi sual',
    caption:
      'Geri qaytarma siyasəti daxilidir: modelin öyrənmə mətnində heç vaxt olmayıb. İlk çağırış yalnız sualı göndərir: "Can I return opened items?"',
  },
  {
    title: 'Yenə də cavab verir',
    caption:
      'Nə sənəd var, nə qayda, ona görə model geri qaytarma cavablarının adətən necə göründüyünü doldurur: "Yes, in full within 30 days." Rahat, konkret və mənbəsiz. Real model bunu öyrəndiyi pattern-lərdən edir.',
  },
  {
    title: '“Əmin deyiləm” işarəsi yoxdur',
    caption:
      'Cavabda nə confidence xalı var, nə xəbərdarlıq; təxmin fakt kimi oxunur. Onu yalnız kod tuta bilər: yoxlama cavabda 30 tapır, heç bir mənbədə isə yox.',
  },
  {
    title: 'Mənbəni göndər',
    caption:
      'İkinci çağırış siyasəti <doc> tag-ları arasında prompt-a qoyur. İndi modelin işləmək üçün real mətni var, bu çağırışda, sualla birlikdə.',
  },
  {
    title: 'Grounded: sənəddən',
    caption:
      'Açılmış mallar haqqında cümlə elə oradadır, ona görə cavab ondan gəlir: yalnız store credit. İçindəki hər rəqəm (heç biri yoxdur) mənbədədir, yoxlama keçir.',
  },
  {
    title: 'Sənəddə boşluq',
    caption:
      'Növbəti sual: "Is shipping refunded?" Sənəd çatdırılma haqqında heç nə demir. Mənbənin olması modeli dayandırmır; o, boşluğu eyni inandırıcı template ilə doldurur.',
  },
  {
    title: 'Yoxlama rəqəmi tutur',
    caption:
      'Grounding yoxlaması sənəddəki (14) və cavabdakı (30) rəqəmləri toplayır. 30 mənbədə yoxdur, ona görə cavab müştəriyə göstərilmək əvəzinə işarələnir.',
  },
  {
    title: 'Ona çıxış yolu ver',
    caption:
      'Son çağırış qayda əlavə edir: sənəd demirsə, dəqiq "I don\'t know" cavab ver. Dəqiq ifadəni kodun yoxlaya və insana yönləndirə bilər.',
  },
  {
    title: 'Yoxlama dardır',
    caption:
      'Rəqəmlər faktın yalnız bir növüdür. "Shipping is free" cümləsində rəqəm yoxdur və keçərdi. Sitatları və id-ləri də mənbə ilə yoxla, istifadə etdiyi cümləni istə və eval-larla ölç.',
  },
]

export const legend = ['diqqətdəki hissə', 'prompt və mənbə', 'grounded, yoxlanmış, düzəliş', 'mənbəsiz / işarələnmiş', 'bu çağırışda istifadə olunmayıb']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Model heç nəyi axtarıb tapmır. O, prompt-un ən inandırıcı davamını token-token yazır, “inandırıcı” isə “öyrəndiyi
          mətnə oxşar” deməkdir. Daxili geri qaytarma siyasətin, heç görmədiyi kitabxanadakı funksiya və ya keçən həftəki
          release haqqında soruş, o, belə cavabın adətən necə göründüyünü yazacaq, faktlar üçün işlətdiyi eyni inamlı
          səslə. Bu <Term>hallucination</Term>-dır və cavabda bunu deyən heç bir sahə yoxdur. <Term>Grounding</Term> üç
          hissəli düzəlişdir: mənbəni prompt-a qoy, modelə mənbənin bunu əhatə etmədiyini demək üçün dəqiq yol ver və
          cavabı kodda mənbə ilə yoxla.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Rahat danışmaq default-dur">
            Əlində heç nə olmasa da model cavab verir, konkret detallar (30 gün, metod adı, versiya nömrəsi) isə təxmini
            daha az yox, daha çox inandırıcı göstərir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Mənbə bu çağırışda olmalıdır">
            Model sənin siyasətini yalnız siyasətin mətni request-də olanda bilir. Onu ayır (
            <Code>&lt;doc&gt;…&lt;/doc&gt;</Code>) və cavabın ondan gəlməli olduğunu de.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Mənbədəki boşluq doldurulur, bildirilmir">
            Sənəd göndərmək mənbəsiz cavabları dayandırmır. Sənədin əhatə etmədiyi sual, prompt əvəzində nə etməli olduğunu
            demirsə, eyni inandırıcı template-i alır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Çıxış yolu və yoxlama">
            <Code>I don't know</Code> kimi dəqiq ifadə (və ya structured sahə) koda yoxlamağa nəsə verir. Cavabdakı
            rəqəmlərin, sitatların və id-lərin mənbədə olduğunu yoxlamaq sızanı tutur.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Daxili “əmin deyiləm” yoxdur">
            API confidence xalı yox, mətn və <Code>stop_reason</Code> qaytarır. Cavabdakı ehtiyatlı sözlər də etibarlı
            işarə deyil (quiz 2).
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Mənbə mətnini aydın ayrılmış şəkildə prompt-a qoy və modelə yalnız ondan cavab verməsini de.',
            'Ona dəqiq çıxış yolu ver (“dəqiq cavab ver: I don’t know”) və ya daha yaxşısı { "answered": false } kimi structured sahə, sonra onu insana yönləndir.',
            'Retrieval heç nə tapmayıbsa, modeli boş sənədlə çağırma: “I don’t know”-u kodda cavab ver.',
            'Bacardığını kodda yoxla: cavabdakı hər rəqəm, sitat, id, URL və ya funksiya adı mənbədə olmalıdır.',
            'İstifadə etdiyi cümləni istə və o cümlənin hərfi-hərfinə mövcud olduğunu yoxla. Mənbənin cavab verə bilmədiyi sualları eval-larında saxla.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Mövcud olmayan funksiyalar">
            Kitabxana ilə nəyisə necə etməyi soruşanda model tam düz səslənən, amma olmayan metod və ya option adı çəkə
            bilər, ya da heç kimin publish etmədiyi paket adı (və ya kiminsə qəsdən etdiyi). Kodu işlət, type-check et və
            paketi install etməzdən əvvəl yoxla.
          </Trap>
          <Trap title="“Əmin deyiləm” axtarmaq">
            Cavaba etibar edib-etməməyi həll etmək üçün orada ehtiyatlı sözlər axtaran kod modelin göndərmədiyi işarəni
            gözləyir. İnamlı ton düz və səhv cavablar üçün eyni dərəcədə default-dur.
          </Trap>
          <Trap title="“Dəqiq” yaxındır, dəqiq deyil">
            Dəqiq <Code>I don't know</Code> cavab verməsi deyilən model sona nöqtə əlavə edə, əyri apostrof işlədə və ya
            başqa sözlə deyə bilər (quiz 3). Müqayisədən əvvəl normallaşdır, ya da boolean sahə istə və{' '}
            <LessonLink course="llm" slug="sampling">
              dəyişkənliyə görə dizayn et
            </LessonLink>
            .
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunədəki model təqliddir (bir neçə qayda: uyğun cümləni sitat gətir, qaydaya əməl et, yoxsa template-i
            doldur), ona görə output hər run-da eynidir. Prompt-un qurulması və grounding yoxlaması realdır.{' '}
            <Code>@anthropic-ai/sdk</Code> ilə real çağırış qaydanı və ayrılmış mənbəni system prompt-a qoyur:{' '}
            <Code>
              client.messages.create(&#123; model: 'claude-opus-5-5', max_tokens: 1024, system: RULE + docBlock,
              messages &#125;)
            </Code>
            , sual isə <Code>messages</Code>-ə gedir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Grounding yoxlaması Pro plan haqqında suala verilmiş dörd cavab üzərində işləyir. Hər biri üçün nə bildirir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="O, yalnız rəqəmləri müqayisə edir. 20 və 3 mənbədədir; 25 və 30 yoxdur və işarələnir. Sonuncu cavab pulsuz telefon dəstəyi uydurur, amma rəqəmi yoxdur, ona görə keçir: yoxlama mənbəsiz cavabın bir növünü tutur, hamısını yox."
          />
          <Quiz
            filename="predict.js"
            question="Bu pull request-i approve edərdinmi? O, dəstək suallarına sənədlərdən cavab verir və model əmin olmayanda insana ötürür. Hər sual nə alır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Xeyr. Refund sənədi yoxdur, ona görə model boş <doc> alır və yenə cavab verir, eyni inamlı tonla, mənbəsiz 5 günlə. O heç vaxt “unsure” demir, ona görə ötürmə heç vaxt baş vermir. Retrieval heç nə tapmayanda kodda ötür; aldığı sənədlərdəki boşluqlar üçün isə modelə dəqiq çıxış yolu ver."
          />
          <Quiz
            filename="predict.js"
            question="Prompt dəqiq “I don’t know” istəyib. Bunlar production-da görülmüş dörd cavabdır. Sərt və təmizlənmiş müqayisə nə çap edir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Yalnız birinci cavab bayt-bayt eynidir. Təmizləmə (düz apostrof, sonda nöqtəsiz) növbəti ikisini xilas edir. Sonuncu eyni mənanı verir və hər ikisindən keçmir, ona görə { answered: false } kimi structured sahə sehrli ifadədən daha etibarlıdır."
          />
        </div>
      </Section>
    </Article>
  )
}
