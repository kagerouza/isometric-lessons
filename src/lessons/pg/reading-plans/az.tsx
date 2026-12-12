import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Reading EXPLAIN ANALYZE". Technical terms (plan, node, scan, index, estimate, statistics,
 * join, loop, filter, planner…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'İki cədvəl, bir əyrilik',
    caption:
      'Hər onuncu user Bakıda yaşayır və məhz həmin user-lərin country-si AZ-dır. İki sütun həmişə uyğun gəlir, amma Postgres bunu hələ bilmir.',
  },
  {
    title: 'Plan ağacdır',
    caption:
      'EXPLAIN ANALYZE sorğunu işlədir və istifadə etdiyi plan-ı yazır. Adla başlayan hər sətir bir node-dur; "->" child-ı göstərir. Data yuxarı axır: child-lar əvvəl işləyir.',
  },
  {
    title: 'Ən dərin node-dan başla',
    caption:
      "Bitmap Index Scan users_city_idx-də city = 'Baku' axtarır. Planner 1000 row gözləyirdi və 1000 aldı: birinci rəqəm estimate-dir, actual rows isə həqiqətdir.",
  },
  {
    title: 'Sonra onun parent-i',
    caption:
      'Bitmap Heap Scan həmin row-ları gətirir və country üzrə Filter tətbiq edir. 100 row gözləyirdi, 1000 aldı: on dəfə çox. Onun üstündə qurulan join səhv rəqəm üçün plan qurardı.',
  },
  {
    title: 'Niyə 100 təxmin etdi',
    caption:
      'Postgres hər sütun üçün statistics saxlayır: city row-ların 10%-ində Baku, country 10%-ində AZ-dır. O, sütunların asılı olmadığını fərz edib vurur: 10 000-in 1%-i 100-dür.',
  },
  {
    title: 'Sütunların asılı olduğunu de',
    caption:
      'CREATE STATISTICS … (dependencies) ANALYZE-ə bir sütunun digərini nə qədər təyin etdiyini ölçdürür. Burada city country-ni tam müəyyən edir.',
  },
  {
    title: 'Estimate indi düzdür',
    caption:
      'Eyni sorğu, eyni plan, amma estimate 1000-dir və uyğun gəlir. Bir cədvəldə plan dəyişmədi; join-də isə 10× xəta milyonlarla row üzərində nested loop seçdirən şeydir.',
  },
  {
    title: 'Join-in iki input-u var',
    caption:
      'Nested Loop birinci child-ını bir dəfə işlədir: users_pkey üzərində Index Only Scan 3 user tapır. Cədvələ getməyə ehtiyac yoxdur, çünki index id-ni saxlayır.',
  },
  {
    title: 'actual rows bir loop üçündür',
    caption:
      'İkinci child hər xarici row üçün bir dəfə işləyir: loops=3. Onun actual rows=3.00-ı bir loop üzrə ortalamadır, yəni cəmi 3 × 3 = 9 row verib. Həmişə loops-a vur.',
  },
  {
    title: 'Estimate və actual-ı aşağıdan yuxarı müqayisə et',
    caption:
      'Nested Loop 9 gözləyirdi və 9 aldı. Hər plan-ı belə oxu: ən dərin node-dan yuxarı, estimate-i actual-dan çox uzaq olan ilk node-u tap. Plan-ın səhv getdiyi yer odur.',
  },
]

export const legend = [
  'bu addımda oxunan node',
  'boşda olan plan node-u / cədvəl',
  'estimate actual ilə uyğundur',
  'estimate çox uzaqdır',
  'təxmini → real row-lar',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Plan</Term> node-lardan ibarət ağacdır. Yarpaqlar data oxuyur (<Term>Seq Scan</Term> hər page-i oxuyur,{' '}
          <Term>Index Scan</Term> index-i izləyir); daxili node-lar onu birləşdirir (join-lər, sort-lar, aggregate-lər).
          Row-lar yarpaqlardan root-a doğru yuxarı axır. Planner həmin ağacı <Term>estimate</Term>-lərə görə seçir: hər
          node-un neçə row verəcəyini <Code>ANALYZE</Code>-in topladığı statistics-dən hesablayır. EXPLAIN estimate-i
          göstərir; EXPLAIN ANALYZE isə sorğunu işlədir və həqiqətən nə baş verdiyini də göstərir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="rows=N (estimate) və actual rows=N">
            istənilən plan-da ən faydalı cüt. Yaxındırlarsa, planner datanı başa düşüb. Biri on və daha çox dəfə uzaqdırsa,
            onun üstündəki hər seçim (join növü, join sırası, yaddaş) səhv həcmdə data üçün edilib.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="loops">
            node-un neçə dəfə işlədiyi. Nested Loop içində daxili tərəf hər xarici row üçün bir dəfə işləyir,{' '}
            <Code>actual rows</Code> isə bir loop üzrə ortalamadır: cəmi üçün loops-a vur.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Rows Removed by Filter">
            node-un oxuyub atdığı row-lar. Seq Scan altında böyük rəqəm sorğunun qaytardığından qat-qat çox oxuduğunu
            göstərir: olmayan və ya istifadə oluna bilməyən index-in adi əlaməti.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Plan-ı ən dərin node-dan yuxarı oxu: child-lar əvvəl işləyir və parent-lərini qidalandırır.',
            'Aşağıdan yuxarı estimate-i actual-dan çox uzaq olan ilk node-u tap. Hər şeydən əvvəl həmin estimate-i düzəlt.',
            'Node-un ümumi işi üçün actual rows-u loops-a vur.',
            'Pis estimate-lər köhnə statistics-dən (ANALYZE işlət), əlaqəli sütunlardan (CREATE STATISTICS) və ya planner-in içini görə bilmədiyi ifadələrdən gəlir.',
            'EXPLAIN ANALYZE statement-i həqiqətən işlədir: UPDATE və ya DELETE-i BEGIN … ROLLBACK içinə al.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Adi EXPLAIN yalnız təxmin edir">
            ANALYZE olmadan yalnız estimate-ləri görürsən, actual rows-u heç vaxt. Yaxşı görünən plan yenə də yavaş olan
            ola bilər; səbəbi uyğunsuzluq göstərir.
          </Trap>
          <Trap title="Əlaqəli sütunlar">
            Planner hər şərtin selectivity-sini vurur, sanki sütunlar asılı deyil. city və country, model və brand, zip və
            city bunu pozur. <Code>CREATE STATISTICS</Code> bunu hər cüt üçün düzəldir.
          </Trap>
          <Trap title="Plan-lar data ilə dəyişir">
            Eyni sorğu dəyər tez-tez rast gəlinən olanda index-dən Seq Scan-a keçə bilər. Plan-ları boş dev cədvəlində yox,
            production ölçüsündə və formasında datada yoxla.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə plan-ı dar saxlamaq üçün <Code>cost=…</Code> və <Code>width=…</Code> sahələrini və PostgreSQL 18-in{' '}
            <Code>Index Searches</Code> və <Code>Heap Blocks</Code> sətirlərini silir. Hər iki cədvəl kifayət qədər
            kiçikdir ki, ANALYZE hər row-u oxusun, ona görə estimate-lər hər işlədəndə eynidir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.sql"
            question="a və b həmişə eyni dəyəri saxlayır, hər biri 100 row. Planner nə təxmin edir və nə alır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Hər şərt ayrılıqda row-ların 1%-inə uyğun gəlir. Asılı olmadığını fərz edən planner vurur: 10 000-in 1% × 1%-i 1 row edir. Real cavab 100-dür, yüz dəfə çox. (a, b) üzərində CREATE STATISTICS (dependencies) estimate-i düzəldərdi."
          />
          <Quiz
            filename="predict.sql"
            question="Hesabat üçün bu index-i təsdiqləyərdinmi? Sorğu hansı scan-ı işlədir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="total > 0 cədvəlin 90%-inə uyğun gəlir, ona görə onu sıra ilə oxumaq demək olar hər row üçün index üzrə tullanmaqdan ucuzdur. Planner yeni index-i görməzdən gəlir, o isə hər insert-də vaxt aparır. Təsdiqləmə: index sorğu cədvəlin kiçik hissəsini qaytaranda özünü doğruldur."
          />
          <Quiz
            filename="predict.sql"
            question="Daxili Index Only Scan actual rows=4.00 deyir. Join cəmi neçə orders row-u oxudu?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Daxili tərəf 5 user-in hər biri üçün bir dəfə işlədi (loops=5) və hər dəfə 4 row qaytardı, cəmi 20, bu da Nested Loop-un 20 row-una uyğundur. actual rows həmişə bir loop üçündür."
          />
        </div>
      </Section>
    </Article>
  )
}
