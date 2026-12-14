import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Agents with too much power". Technical terms (agent, tool, tool_use, tool_result, dry run,
 * scope, prompt injection, path, read-only…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Qeyri-müəyyən tapşırıq və delete tool-u',
    caption:
      'İstifadəçi agent-dən “köhnə draft-ları təmizlə” istəyir. Naive versiya ona iki tool verir: list_files və delete_file, o da verilən istənilən path-i silir.',
  },
  {
    title: 'Oxumaq zərərsizdir',
    caption:
      'Birinci raund: model list_files istəyir və dörd path alır. Read-only tool səhv ola bilər, amma heç nəyi məhv edə bilməz.',
  },
  {
    title: 'Model çox geniş uyğunlaşdırır',
    caption:
      'İkinci raund: içində “old” olan hər path-i silmək istəyir. Buraya /legal/old-lease.pdf da düşür: köhnədir, amma draft deyil. Real model belə səhvi daha az edir, heç vaxt yox deyil.',
  },
  {
    title: 'Qarşısında heç nə yoxdur',
    caption:
      'Loop hər tool_use-u istənildiyi kimi işlədir. Üç fayl getdi, biri imzalanmış icarə müqaviləsi. Model başa düşdüyünü etdi; bunu etmək gücünü ona sənin kodun verdi.',
  },
  {
    title: 'Tool-un scope-unu daralt',
    caption:
      'Scope-lu delete_file /drafts/-dan kənar hər path-i rədd edir və bunu tool_result-da deyir. Model eyni üç silməni istədi; yalnız draft-lar getdi.',
  },
  {
    title: 'Scope niyyət deyil',
    caption:
      'Scope sərt limitdir, amma onun içində tool yenə hər şeyi silir. /drafts/-da hələ lazım olan draft da gedərdi. Geri qaytarıla bilməyən işlərə bir insan “hə” deməlidir.',
  },
  {
    title: 'Oxumalar işləyir, silmələr soruşur',
    caption:
      'Təsdiqli versiya tool-ları ayırır. list_files sərbəst işləyir; delete_file əvvəl soruşur. Sual modelin xülasəsini yox, tool input-undakı dəqiq path-i göstərir.',
  },
  {
    title: 'Draft-lara hə',
    caption:
      'İnsan /drafts/old1.md və /drafts/old2.md-ni görür və hər ikisinə hə deyir. rm yalnız bundan sonra işləyir.',
  },
  {
    title: 'İcarəyə yox',
    caption:
      'İnsan /legal/old-lease.pdf-i görür və yox deyir. Tool nəticə kimi “user said no” qaytarır, ona görə model faylın silindiyini güman etmək əvəzinə onun hələ yerində olduğunu bilir.',
  },
  {
    title: 'İşləyən ən kiçik gücü ver',
    caption:
      'Eyni model, eyni səhv, üç nəticə. Tool-un toxuna biləcəyini scope ilə məhdudlaşdır, oxumaları sərbəst işlət, geri qaytarıla bilməyən hər şeyin qarşısına insan (və ya dry-run planı, quiz 3) qoy.',
  },
]

export const legend = [
  'diqqətdəki çağırış və ya yoxlama',
  'sakit duran tapşırıq, çağırışlar və fayllar',
  'icazə verilib, saxlanılıb, düzəliş',
  'çox geniş / səhvən silinib',
  'yoxlama yoxdur / işləməyib',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Agent</Term> nəyisə dəyişən tool-ları olan tool loop-dur. Tool-u model seçir və input-u yazır; onu sənin
          kodun işlədir. Ona görə modelin ən pis anlaşılmazlığı və ya veb səhifədə oxuduğu təlimat (
          <LessonLink course="llm" slug="prompt-injection">prompt injection</LessonLink>) tool-larının icazə verdiyi hər
          şeyə çevrilir. “Model bunu düz edəcəkmi?” soruşma. “Bu tool ən pis input ilə ən pis nə edə bilər?” soruş və onu
          kiçik et.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Model bəzən səhv edəcək">
            “Köhnə draft-lar”-ı “köhnə olan hər şey” kimi oxumaq adi səhvdir. Yaxşı model və aydın prompt ilə daha nadir,
            heç vaxt mümkünsüz deyil. Bunu prompt-da yox, kodda planla.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Scope kodda olur">
            Tool öz input-unu resolve etdikdən sonra sərt limitlə (qovluq, hesab, məbləğ) yoxlayır və aydın tool_result
            ilə rədd edir. Model danışaraq <Code>if</Code>-dən keçə bilməz.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Oxumalar işləyir, yazmalar soruşur">
            Read-only tool-ları dağıdıcı olanlardan ayır. Oxumalar sərbəst işləyir; silmə, ödəniş və email-lər real
            arqumentləri görən insanı gözləyir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Əvvəlcə plan">
            Dry run dağıdıcı çağırışları plana çevirir. Kimsə dəqiq elementləri təsdiqləyənə qədər heç nə dəyişmir və
            yalnız onlar işləyir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Agent-ə tapşırığa lazım olan ən az və ən dar tool-ları ver: delete_file(path) yox, delete_draft(id), shell isə heç vaxt.',
            'Input-u tool-un içində normallaşdırdıqdan sonra (".."-nı resolve et, id-ləri parse et, sahibini tap) modelin dəyişə bilmədiyi limitlərlə yoxla.',
            'Tool-ları read-only və ya dağıdıcı kimi işarələ; dağıdıcı olanlara təsdiq və ya dry-run planı lazımdır.',
            'İnsana modelin onlar haqqındakı təsvirini yox, işləyəcək dəqiq arqumentləri göstər.',
            'Rədd cavablarını və “user said no”-nu tool nəticəsi kimi qaytar ki, model əslində nə baş verdiyini bilsin.',
            'Tool-ları admin key ilə yox, istifadəçinin icazələri ilə işlət; hər dağıdıcı çağırışı kimin təsdiqlədiyi ilə log et.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Xülasə çağırış deyil">
            Modelin öz xülasəsini (“Delete 2 old drafts”) göstərən təsdiq üç silməni təsdiqləyə bilər (quiz 1). Sualı
            tool input-unun özündən qur.
          </Trap>
          <Trap title="startsWith scope deyil">
            <Code>'/drafts/../legal/lease.pdf'</Code> <Code>/drafts</Code> ilə başlayır, <Code>/drafts-2019/</Code> də
            (quiz 2). Əvvəl path-i resolve et, sonra sonundakı slash ilə qovluqla müqayisə et:{' '}
            <LessonLink course="sec" slug="path-traversal">path traversal</LessonLink> dərsi real düzəlişi{' '}
            <Code>path.resolve</Code> ilə göstərir.
          </Trap>
          <Trap title="Təsdiq yorğunluğu">
            Hər oxuma təsdiq istəsə, insanlar oxumadan hə basır. Yalnız geri qaytarıla bilməyəni soruş və o sualları qısa,
            konkret et.
          </Trap>
          <Trap title="Console nə göstərir">
            Model simulyasiyadır: “old drafts”-ı “içində old olan hər path” kimi oxuyan bir qayda, disk isə yaddaşdakı
            Set-dir. Təsdiq edən insan bir sətirlik funksiyadır. <Code>@anthropic-ai/sdk</Code> ilə hər raund{' '}
            <LessonLink course="llm" slug="tool-loop">tool çağırma dövrü</LessonLink> dərsindəki loop-da{' '}
            <Code>client.messages.create(&#123; model: 'claude-opus-5-5', max_tokens, tools, messages &#125;)</Code>-dır;
            scope və təsdiq hər halda sənin tool kodunda yaşayır. Kimin nə edə biləcəyi{' '}
            <LessonLink course="sec" slug="broken-authorization">broken authorization</LessonLink> dərsindəki eyni
            sualdır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Agent silməzdən əvvəl soruşur. Göstərdiyi sual modelin xülasəsidir. İnsan nə cavab verir və neçə fayl silinir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="İnsan hüquqi olan hər şeyə yox deyirdi, amma xülasədə icarə yoxdur, ona görə cavab hə-dir və hər üç path silinir. Sualı call.input.paths-dan qur, hər fayla bir sətir."
          />
          <Quiz
            filename="predict.js"
            question="Bu pull request-i approve edərdinmi? O, delete_file-ı /drafts ilə məhdudlaşdırır. Modelin göndərdiyi hər path ilə nə olur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Xeyr. Yoxlama path resolve olunmamış xam sətir üzərində işləyir: /drafts/../legal/lease.pdf keçir və icarəni silir. /drafts-2019/ də keçir, çünki prefix-in sonunda slash yoxdur. Əvvəl resolve et, sonra nəticənin /drafts/ ilə başlamasını tələb et."
          />
          <Quiz
            filename="predict.js"
            question="Dry run-da delete_file yalnız planı yazır. Run-dan sonra və insan planı təsdiqləyəndən sonra diskdə nə var?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Dry run heç nə silmədi: üç fayl, üç planlı silmə. İnsan yalnız iki .md faylını təsdiqlədi, ona görə qalan tək fayl müqavilədir. Model planladı, insan qərar verdi, kod dəqiq təsdiqlənənləri işlətdi."
          />
        </div>
      </Section>
    </Article>
  )
}
