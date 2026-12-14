import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "RAG and chunking". Technical terms (RAG, retrieval, generation, chunk, chunking, top-k,
 * embedding, overlap, prompt, context, heading, FAQ, recall…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Bir sənəd, üç bölmə',
    caption:
      'Qısa qaytarma siyasəti: sualı təkrarlayan FAQ heading-i, əksər mallar üçün qayda (30 gün) və laptop-lar üçün qayda (14 gün). Sual belədir: "How many days do I have to return a laptop?"',
  },
  {
    title: 'Hər 13 sözdən kəs',
    caption:
      'Retrieval chunk-larla işləyir, ona görə sənəd əvvəlcə kəsilir. Hər 13 söz sadə və kordur: chunk 1 "Laptops can be returned within" ilə bitir, chunk 2 isə sadəcə "14 days."-dir.',
  },
  {
    title: 'Hər chunk-a bal ver',
    caption:
      'Hər chunk sualla müqayisə olunub bal alır. Burada ortaq sözlər sayılır; production-da isə əvvəlki dərsdəki kimi embedding-lər arasındakı cosine. Chunk 2 yalnız "14 days" deyir, ona görə 1 bal alır.',
  },
  {
    title: 'Ən yaxşı ikisini saxla',
    caption:
      'Prompt-a yalnız ən yaxşı k chunk düşür. k = 2 olanda bu chunk 0 və chunk 1-dir. 14 rəqəmi isə heç vaxt tapılmayan chunk 2-dədir.',
  },
  {
    title: 'Rahat və səhv',
    caption:
      'Model ona veriləni oxuyur. Gün sayı olan yeganə sətir "Most items can be returned within 30 days"-dir, ona görə 30 days cavabını verir. Pipeline-da heç nə səs-küylə fail olmadı.',
  },
  {
    title: 'Əvəzində heading-lərdən kəs',
    caption:
      'Hər "# " heading-ində bölmək hər qaydanı bütöv saxlayır, heading-i də onunla birlikdə: "# Laptops / Laptops can be returned within 14 days." Sənəd hissələrinin harada olduğunu artıq özü deyirdi.',
  },
  {
    title: 'k = 1 azdır',
    caption:
      'FAQ heading-i sualın öz sözlərini təkrarlayır, ona görə laptop qaydasının 3 balına qarşı 4 bal alır və yeganə yeri tutur. Onda rəqəmli sətir yoxdur: model "I don\'t know" deyir.',
  },
  {
    title: 'k = 2: düzgün chunk gəlir',
    caption:
      'İki yer olanda laptop qaydası bütöv halda ikinci gəlir. Model "Laptops can be returned within 14 days." oxuyur və 14 days cavabını verir.',
  },
  {
    title: 'Chunk-a istinad et',
    caption:
      'Cavab öz chunk-ını göstərir. Mənbəni istifadəçiyə göstərə bilərsən, cavab səhv olanda isə dərhal görürsən: retrieval səhv mətn gətirib, yoxsa model düzgün mətni səhv oxuyub.',
  },
  {
    title: 'Retrieval-ı ayrıca test et',
    caption:
      'Modeli günahlandırmazdan əvvəl retrieval-ı yoxla: hər test sualı üçün cavabı saxlayan chunk top k-dadırmı? Bu yoxlama model çağırışı tələb etmir, hər dəyişiklikdə ucuz işləyir və hər iki fail-i tutardı.',
  },
]

export const legend = [
  'diqqətdəki chunk və ya sual',
  'sakit duran chunk-lar və context',
  'tapılıb və uyğundur / düzgün cavab',
  'parçalanıb / səhv cavab',
  'tapılmayıb',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Retrieval-augmented generation</Term> (RAG) sualı sənin sənədlərindən iki ayrı mərhələdə cavablayır.
          Əvvəl <Term>retrieval</Term>: sənədlər əvvəlcədən <Term>chunk</Term>-lara kəsilib, hər chunk embed olunub, sual
          isə oxşarlığa görə <Term>top k</Term> chunk-ı çəkib gətirir (bax:{' '}
          <LessonLink course="llm" slug="embeddings">Embedding-lər və oxşarlıq</LessonLink>). Sonra{' '}
          <Term>generation</Term>: bu chunk-lar, yalnız bunlar, prompt-a düşür və model onlardan cavab verir. Model sənədi
          heç vaxt görmür. O, sənədin k parçasını görür, parçaları isə harada kəsməyin müəyyən edir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Səhv yerdən kəsmək">
            Hər 13 sözdən böl, “Laptops can be returned within” bir chunk-ı bitirir, “14 days.” isə ayrıca chunk olur.
            Rəqəm mövzusunu itirib, aşağı bal alır və heç vaxt tapılmır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Struktura görə kəsmək">
            Heading-lərdən böl, hər qayda bütöv qalır, heading-i də üstündə. Suala cavab verən chunk həm də suala uyğun
            gələn chunk olur.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Modelin nə oxuduğunu k həll edir">
            Sualı təkrarlayan chunk (FAQ heading-i, mündəricat) cavabı geridə qoya bilər. k = 1 olanda o yeganə yeri tutdu;
            k = 2 olanda cavab ikinci gəldi.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Context-dən başqa heç nəyi yoxdur">
            Model retrieval-ın ona verdiyindən cavab verir. Ona səhv chunk ver, rahat və səhv cavab verəcək (30 days), ya
            da bilmədiyini deyəcək.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Tapılmayıb">
            Top k-dan kənarda qalan hər şey bu sual üçün sanki yoxdur.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Sənədin strukturuna görə chunk-la: heading-lər, bölmələr, abzaslar. Ölçü limitinə yalnız çox uzun bölmənin içində keç.',
            'Ölçüyə görə kəsməli olsan, chunk-ları bir cümlə qədər overlap et ki, kəsimin üstünə düşən fakt heç olmasa birində bütöv qalsın.',
            'Heading-i (və sənədin adını) hər chunk-la birlikdə saxla. “Within 14 days” “Laptops” olmadan heç nə demir.',
            'Birdən çox chunk götür. Təxminən 3–5-dən başla və ölç; uzun context cavabı itirməklə müqayisədə ucuzdur.',
            'Modeldən cavab verdiyi chunk-a istinad etməsini istə və chunk-lar demirsə “I don’t know” deməyə icazə ver.',
            'Retrieval-ı generation-dan ayrıca qiymətləndir: test sualları üçün düzgün chunk top k-dadırmı? Bunun üçün model çağırışı lazım deyil.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Heading-lər səs-küy kimi görünür">
            Token qənaəti üçün heading-ləri silmək ikisi də “Returns: within N days.” deyən iki chunk qoyur. Retrieval artıq
            telefonu laptop-dan ayıra bilmir (quiz 2). Heading-lər ucuzdur və mövzunu daşıyır.
          </Trap>
          <Trap title="Prompt-u düzəltmək retrieval-ı düzəltmir">
            Düzgün chunk context-də deyilsə, prompt-dakı heç bir təlimat onu geri gətirmir. Cavab səhv olanda prompt-a
            toxunmazdan əvvəl nəyin tapıldığına bax.
          </Trap>
          <Trap title="Cədvəllər və siyahılar ən pis bölünür">
            Cədvəlin ortasından ölçüyə görə kəsmək sətirləri başlıqdan ayırır, nömrəli siyahının ortasından kəsmək isə 4-cü
            addımı aid olduğu şeydən ayırır. Onları bir vahid kimi saxla və ya başlığı hər chunk-da təkrarla.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunədəki model simulyasiyadır: o, tapılan sətirlərdən suala ən çox uyğun gələn və gün sayı olanı oxuyur, ona
            görə output hər dəfə eynidir. Nümunə qısa qalsın deyə retrieval embedding-ləri müqayisə etmək əvəzinə ortaq
            sözləri sayır; chunking fail-ləri hər iki halda eynidir. Real tətbiq tapılan chunk-ları prompt-a qoyur və
            modeli <Code>@anthropic-ai/sdk</Code> ilə çağırır:{' '}
            <Code>client.messages.create(&#123; model: 'claude-opus-5-5', max_tokens: 1024, messages &#125;)</Code>; burada
            user mesajında chunk-lar (hər biri öz id-si ilə) və sual olur.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Eyni qayda 5 sözlük chunk-lara kəsilir, əvvəl overlap olmadan, sonra 2 overlap ilə. Chunk-lar hansılardır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Overlap olmadan kəsim “within”-dən sonra düşür, ona görə 14 days mövzusu olmayan chunk-dadır. 2 overlap ilə hər chunk əvvəlkindən 3 söz sonra başlayır, ona görə “returned within 14 days” ikinci chunk-da bütövdür. Overlap bir neçə təkrar sözə başa gəlir və kəsimin üstünə düşən faktları xilas edir."
          />
          <Quiz
            filename="predict.js"
            question="Bu pull request-i approve edərdinmi? O, token qənaəti üçün retrieval-dan əvvəl chunk-lardan heading sətirlərini silir. Chunk-lar hansı balı alır və model laptop haqqında nə cavab verir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Xeyr. “# Laptops” olmadan hər iki chunk sualla yalnız “returns” və “days” sözlərini bölüşür, ona görə hər ikisi 2 alır. Bərabərlikdə birinci chunk, yəni telefon qaydası qalib gəlir və model laptop üçün 30 days cavabını verir. Heading-ləri chunk-ları ilə birlikdə saxla."
          />
          <Quiz
            filename="predict.js"
            question="Retrieval eval-ı: üç test sualı, hər cavabı saxlayan chunk və retrieval-ın qaytardığı. k = 1, 2 və 3 üçün recall nədir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="k = 1 olanda yalnız refund sualı öz chunk-ını tapır. k = 2 olanda laptop sualı da tapır. Telefon sualı heç vaxt tapmır: chunk 4 onun top 3-ündə yoxdur, ona görə heç bir k və heç bir prompt bunu düzəltmir. Bu chunking və ya embedding problemidir və bir dənə də model çağırışı olmadan tapıldı."
          />
        </div>
      </Section>
    </Article>
  )
}
