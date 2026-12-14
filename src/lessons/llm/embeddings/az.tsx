import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Embeddings and similarity". Technical terms (embedding, vector, cosine similarity, dot product,
 * query, keyword search, vector database, model, NaN…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Mətn rəqəmə çevrilir',
    caption:
      'Embedding modeli mətni oxuyur və rəqəmlər siyahısı qaytarır. Real model təxminən min rəqəm qaytarır; bu saxta model isə dörd: pul, çatdırılma, login və vaxt haqqında neçə söz tanıdığını.',
  },
  {
    title: 'Məqalələri bir dəfə embed et',
    caption:
      'Hər kömək məqaləsi əvvəlcədən, bir dəfə embed olunur və vector-lar saxlanılır, adətən vector database-də. Axtarış zamanı yalnız query embed olunur.',
  },
  {
    title: 'Keyword search heç nə tapmır',
    caption:
      'Müştəri yazır: "Charged twice, where is my cash?". Heç bir məqalədə charged, twice, where, is, my və ya cash yoxdur, ona görə keyword search boş siyahı qaytarır, halbuki cavab refunds məqaləsidir.',
  },
  {
    title: 'Query-ni embed et',
    caption:
      'Axtarış query-ni eyni modellə embed edir. "charged" və "cash" ikisi də pul oxuna düşür: [2, 0, 0, 0]. Heç bir məqalə ilə ortaq söz yoxdur, amma ikisi ilə ortaq istiqamət var.',
  },
  {
    title: 'Sözləri yox, istiqamətləri müqayisə et',
    caption:
      'Cosine similarity dot product-un hər iki uzunluğa bölünməsidir: 1 eyni istiqamət, 0 heç bir ortaqlıq deməkdir. Uzunluğa bölmək uzun məqalənin sadəcə çox sözü olduğu üçün qalib gəlməsinin qarşısını alır.',
  },
  {
    title: 'Məna qalib gəlir',
    caption:
      'refunds 0.89 alır və birinci olur; lost parcels 0.45, çünki o da refund-dan danışır. Məqalə ilə heç bir ortaq sözü olmayan sual yenə onu tapdı. Embedding-lər məhz bunun üçündür.',
  },
  {
    title: 'Demək olar bərabər',
    caption:
      '"Late parcel delivery, money?" üçün lost 0.91, tracking 0.90 alır. Bu qədər kiçik fərq hökm yox, təsadüfdür. Modelə yalnız birincini yox, ilk bir neçəsini ver ki, özü oxusun.',
  },
  {
    title: 'Query üçün yeni model',
    caption:
      'Kimsə query-lər üçün modeli yeniləyir, saxlanmış vector-ları isə saxlayır. v2 də dörd rəqəm qaytarır, ona görə heç nə xəta atmır. Sadəcə mövqelər başqa şey bildirir: pul indi üçüncü rəqəmdir.',
  },
  {
    title: 'İnamlı, amma mənasız',
    caption:
      'Ödəniş sualı indi password məqaləsinə mükəmməl 1.00 ilə uyğun gəlir. İki modelin, ya da bir modelin iki versiyasının vector-ları fərqli fəzalarda yaşayır: onları müqayisə etmək məna yox, rəqəm verir.',
  },
  {
    title: 'Modeli vector-larla birlikdə saxla',
    caption:
      'Düzəliş sadə qeyd aparmaqdır. Hər vector-un yanında modelin adını saxla, fərqli modellər arasında müqayisədən imtina et və model dəyişəndə bütün məqalələri yenidən embed et. Hər iki tərəfdə eyni model, 40-cı sətirdəki kimi.',
  },
]

export const legend = [
  'diqqətdəki mətn, model və ya addım',
  'sakit duran mətn və vector-lar',
  'tapılıb və uyğundur',
  'uyğunluq yoxdur / səhv model / səhv cavab',
  'tapılmayıb',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Embedding modeli</Term> mətn parçasını sabit uzunluqlu rəqəmlər siyahısına, yəni <Term>vector</Term>-a
          çevirir. O elə öyrədilib ki, mənaca yaxın mətnlərin vector-ları, hansı sözləri işlətməsindən asılı olmayaraq,
          demək olar eyni istiqamətə baxsın. Axtarış beləcə həndəsəyə çevrilir: hər sənədi bir dəfə embed et, query-ni
          embed et və sənədləri <Term>cosine similarity</Term> ilə, yəni iki vector arasındakı bucağın kosinusu ilə sırala (1
          eyni istiqamət, 0 əlaqəsiz deməkdir).
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Yazılış yox, məna">
            “Charged twice, where is my cash?” ilə “Refunds go to your card in 5 days” arasında ortaq söz yoxdur, amma
            ikisi də pul oxu boyunca baxır, ona görə refunds məqaləsi birinci olur. Keyword search heç nə tapmadı.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Vector-lar saxlanılır">
            Sənədlər bir dəfə embed olunur və saxlanılır, adətən vector database-də və ya <Code>vector</Code> sütununda.
            Hər request-də yalnız query embed olunur.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Xal nisbidir">
            0.91-ə qarşı 0.90 bərabərlikdir. Xal namizədləri sıralayır, “düzdür” demir. İlk bir neçəsini modelə ver ki,
            oxusun.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Hər fəzaya bir model">
            Vector yalnız eyni modelin və versiyanın vector-ları yanında məna daşıyır. Qarışdırsan, rəqəmlər yenə çıxır,
            heç bir xəta olmadan, və mənasız nəticəni birinci sıralayır.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Tapılmayıb">
            Kəsimdən aşağı qalan heç vaxt modelə çatmır. Cavab orada olsa belə, model ondan istifadə edə bilməz.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Sənədləri və query-ləri eyni model və versiya ilə embed et. Hər vector-un yanında modelin adını saxla və fərqli modellər arasında müqayisədən imtina et.',
            'Embedding modelini dəyişəndə hər şeyi yenidən embed et. Yarımçıq yeniləmə yoxdur.',
            'Cosine similarity işlət, və ya dot product-u yalnız uzunluğu 1-ə normalize etdiyin vector-larda işlət (çox provider onları normalize olunmuş qaytarır: güman etmə, yoxla).',
            'Birincini yox, ilk bir neçəsini götür. Demək olar bərabər nəticələr tez-tez olur və onların arasındakı sıra təsadüfidir.',
            'Keyword search-ü də saxla. Dəqiq id-lər, xəta kodları və məhsul adları embedding-lərin ən zəif yeridir; çox sistem iki xalı birləşdirir (hybrid search).',
            'Boş query-lərdən qorun: tam sıfır vector NaN verir, NaN isə sort-u sındırır.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Dot product uzunluğu mükafatlandırır">
            Uzunluqlara bölmədən, hər şeydən danışan uzun sənəd mövzuya dəqiq uyğun gələn qısa sənədi udur (quiz 1). Cosine
            bunu aradan qaldırır. Vector-lar artıq normalize olunubsa, dot product və cosine eyni rəqəmdir və dot product
            daha ucuzdur.
          </Trap>
          <Trap title="Qarışıq versiyalar səssiz fail olur">
            Vector uzunluğu eyni olan iki embedding modeli type xətası olmadan müqayisə olunan array-lər verir. Sıralama
            sadəcə səhv olur və istifadəçilər şikayət edənə qədər heç kim fərq etmir. Modelin adını şərh yox,
            index-in bir hissəsi et.
          </Trap>
          <Trap title="Oxşar olmaq cavab vermək demək deyil">
            “How do I cancel?” və “How do I not cancel?” embedding modeli üçün mənaca yaxındır. Retrieval namizədləri
            tapır; qərarı onları oxuyan model və ya kodundakı yoxlama verir.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunədəki embedding modeli təqliddir: o, əl ilə seçilmiş dörd konsepsiya oxunda tanıdığı sözləri sayır,
            ona görə output hər dəfə eynidir. Real modellər adı olmayan təxminən min ox öyrənir. Cosine similarity və
            sıralama real koddur. Anthropic-in embedding endpoint-i yoxdur, ona görə Claude işlədən tətbiq vector-lar üçün
            ayrı embedding provider-ini çağırır, sonra tapılan mətni <Code>@anthropic-ai/sdk</Code> ilə Claude-a göndərir:{' '}
            <Code>client.messages.create(&#123; model: 'claude-opus-5-5', max_tokens: 1024, messages &#125;)</Code>.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Refund haqqında query, qısa refund siyasəti və hər şeydən danışan uzun FAQ. Xam dot product və cosine hər biri üçün nə verir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Dot product uzunluqla artır, ona görə FAQ siyasətin 3-nə qarşı 6 alır və qalib gəlir. Cosine hər iki uzunluğa bölür: siyasət query ilə tam eyni istiqamətə baxır (1.00), FAQ isə qismən (0.71). Cosine ilə sırala və ya əvvəlcə normalize et."
          />
          <Quiz
            filename="predict.js"
            question="Bu pull request-i approve edərdinmi? O, query-lər və yeni məqalələr üçün yeni embedding modelinə keçir, pul qənaət etmək üçün köhnə vector-ları saxlayır. Axtarış nə qaytarır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Xeyr. Cash sualı refunds məqaləsinə qarşı 0.00 alır, çünki məqalənin vector-u v1-dən, query-ninki isə oxları başqa sırada olan v2-dən gəlir. Parcel sualı hər iki məqaləyə 1.00 ilə uyğun gəlir. Heç nə xəta atmır. Model dəyişəndə hər məqaləni yenidən embed et və hər vector-la birlikdə modelin adını saxla."
          />
          <Quiz
            filename="predict.js"
            question="Hər cüt üçün, o cümlədən modelin tanıdığı heç bir söz olmayan query üçün cosine similarity nə çap edir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="[2, 4] ikiqat [1, 2]-dir: eyni istiqamət, 1.00. Perpendikulyar vector-lar 0.00, əks olanlar -1.00 verir. Tam sıfır vector-un uzunluğu 0-dır, ona görə bölmə 0 / 0, yəni NaN olur, NaN xalları müqayisə edən sort isə nəticələri təsadüfi sıraya qoyur. Sıralamadan əvvəl bunu yoxla."
          />
        </div>
      </Section>
    </Article>
  )
}
